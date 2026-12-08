"""Tests for the Gemini assistant in app/services/gemini_service.py.

The Gemini client and the HTTP calls the tools make are both mocked,
so these tests never call real APIs.
"""

import asyncio
from unittest.mock import MagicMock

import httpx
import pytest
from google.genai.types import (
    Candidate,
    Content,
    FunctionCall,
    GenerateContentResponse,
    Part,
)

from app.db.models.roles import UserRole
from app.services import gemini_service

TOKEN = "Bearer test-token"

BORROWERS = {"data": [{"id": 1, "name": "Test Borrower", "phone": "0700000000"}]}
LOANS = {
    "data": [
        {"id": 10, "borrower_name": "Test Borrower", "amount": 5000, "status": "pending"}
    ]
}
USERS = {"data": [{"id": 1, "full_name": "Test Admin", "role": "Admin"}]}

# Fake Credora API responses, keyed by path
API_RESPONSES = {
    "/borrower/get-borrowers": BORROWERS,
    "/loan/get-my-loans": LOANS,
    "/user/get-users": USERS,
}


# ============= Helpers =============


def model_reply(*parts):
    """Build a Gemini response (or stream chunk) with the given parts."""
    return GenerateContentResponse(
        candidates=[Candidate(content=Content(role="model", parts=list(parts)))]
    )


def tool_call(name):
    return Part(function_call=FunctionCall(name=name, args={}))


def text(value):
    return Part(text=value)


def tool_names(config):
    return [
        declaration.name
        for tool in config["tools"]
        for declaration in tool.function_declarations
    ]


def ask(message="How much does Test Borrower owe me?", role=UserRole.USER):
    """Run the assistant and return the full answer as one string."""

    async def collect():
        return [
            chunk
            async for chunk in gemini_service.get_gemini_response(
                message, token=TOKEN, user_role=role
            )
        ]

    return "".join(asyncio.run(collect()))


# ============= Fixtures =============


@pytest.fixture
def gemini(monkeypatch):
    """Replace the Gemini client with a mock and return its `models` API."""
    mock_client = MagicMock()
    monkeypatch.setattr(gemini_service, "client", mock_client)
    return mock_client.models


@pytest.fixture
def api_requests(monkeypatch):
    """Send the tools' HTTP calls to fake data and record every request."""
    requests = []

    def handler(request):
        requests.append(request)
        return httpx.Response(200, json=API_RESPONSES[request.url.path])

    real_async_client = httpx.AsyncClient
    monkeypatch.setattr(
        httpx,
        "AsyncClient",
        lambda *args, **kwargs: real_async_client(
            transport=httpx.MockTransport(handler)
        ),
    )
    return requests


# ============= System instruction =============


def test_system_instruction_is_passed_to_both_calls(gemini, api_requests):
    gemini.generate_content.return_value = model_reply(tool_call("get_loans"))
    gemini.generate_content_stream.return_value = [
        model_reply(text("Test Borrower owes you 5000."))
    ]

    answer = ask()

    assert answer == "Test Borrower owes you 5000."
    expected = gemini_service.SYSTEM_INSTRUCTION_TEMPLATE.format(role="user")
    first_config = gemini.generate_content.call_args.kwargs["config"]
    stream_config = gemini.generate_content_stream.call_args.kwargs["config"]
    assert first_config["system_instruction"] == expected
    assert stream_config["system_instruction"] == expected
    assert '"Currently owes"' in stream_config["system_instruction"]


def test_direct_answer_skips_tools_and_streaming(gemini, api_requests):
    gemini.generate_content.return_value = model_reply(text("Hi! How can I help?"))

    answer = ask("Hello")

    assert answer == "Hi! How can I help?"
    gemini.generate_content_stream.assert_not_called()
    assert api_requests == []


# ============= Tool loop =============


def test_runs_every_function_call_in_one_turn(gemini, api_requests):
    gemini.generate_content.return_value = model_reply(
        tool_call("get_borrowers"), tool_call("get_loans")
    )
    gemini.generate_content_stream.return_value = [
        model_reply(text("Test Borrower ")),
        model_reply(text("owes you 5000.")),
    ]

    answer = ask()

    # The answer is streamed chunk by chunk
    assert answer == "Test Borrower owes you 5000."

    # Both tools hit the Credora API with the user's own token
    assert sorted(request.url.path for request in api_requests) == [
        "/borrower/get-borrowers",
        "/loan/get-my-loans",
    ]
    assert all(request.headers["Authorization"] == TOKEN for request in api_requests)

    # The model's calls and both results are added to the history
    history = gemini.generate_content_stream.call_args.kwargs["contents"]
    model_turn, tool_results = history[-2], history[-1]
    assert [part.function_call.name for part in model_turn.parts] == [
        "get_borrowers",
        "get_loans",
    ]
    assert tool_results.role == "user"
    assert [part.function_response.name for part in tool_results.parts] == [
        "get_borrowers",
        "get_loans",
    ]
    assert tool_results.parts[0].function_response.response == {"result": BORROWERS}
    assert tool_results.parts[1].function_response.response == {"result": LOANS}


def test_keeps_calling_the_model_until_it_answers(gemini, api_requests):
    gemini.generate_content.return_value = model_reply(tool_call("get_borrowers"))
    gemini.generate_content_stream.side_effect = [
        [model_reply(tool_call("get_loans"))],
        [model_reply(text("Test Borrower owes you 5000."))],
    ]

    answer = ask()

    assert answer == "Test Borrower owes you 5000."
    assert [request.url.path for request in api_requests] == [
        "/borrower/get-borrowers",
        "/loan/get-my-loans",
    ]
    assert gemini.generate_content_stream.call_count == 2


def test_stops_after_max_tool_rounds(gemini, api_requests):
    gemini.generate_content.return_value = model_reply(tool_call("get_loans"))
    gemini.generate_content_stream.side_effect = lambda **kwargs: [
        model_reply(tool_call("get_loans"))
    ]

    answer = ask()

    assert answer == gemini_service.TOO_MANY_ROUNDS_MESSAGE
    assert len(api_requests) == gemini_service.MAX_TOOL_ROUNDS
    assert gemini.generate_content_stream.call_count == gemini_service.MAX_TOOL_ROUNDS


# ============= Role check =============


@pytest.mark.parametrize("role", [UserRole.USER, None])
def test_non_admin_cannot_run_get_users(gemini, api_requests, role):
    # The model asks for get_users even though it wasn't offered
    gemini.generate_content.return_value = model_reply(tool_call("get_users"))
    gemini.generate_content_stream.return_value = [
        model_reply(text(gemini_service.NO_ACCESS_MESSAGE))
    ]

    ask("How many users are there?", role=role)

    config = gemini.generate_content.call_args.kwargs["config"]
    assert "get_users" not in tool_names(config)
    assert "The current user's role is: user" in config["system_instruction"]

    # The users endpoint is never called; the model gets an error instead
    assert api_requests == []
    history = gemini.generate_content_stream.call_args.kwargs["contents"]
    result = history[-1].parts[0].function_response
    assert result.name == "get_users"
    assert result.response == {"result": {"error": gemini_service.NO_ACCESS_MESSAGE}}


@pytest.mark.parametrize("role", [UserRole.ADMIN, "admin"])
def test_admin_can_run_get_users(gemini, api_requests, role):
    gemini.generate_content.return_value = model_reply(tool_call("get_users"))
    gemini.generate_content_stream.return_value = [
        model_reply(text("There is 1 user."))
    ]

    answer = ask("How many users are there?", role=role)

    assert answer == "There is 1 user."
    config = gemini.generate_content.call_args.kwargs["config"]
    assert "get_users" in tool_names(config)
    assert "The current user's role is: admin" in config["system_instruction"]
    assert [request.url.path for request in api_requests] == ["/user/get-users"]
