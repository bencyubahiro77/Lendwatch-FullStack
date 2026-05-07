import os
from email.message import EmailMessage
import aiosmtplib
from dotenv import load_dotenv
from app.utils.templates.renderer import render_template
import logging

load_dotenv()

logger = logging.getLogger(__name__)


async def _send_email(recipient: str, subject: str, html_content: str, raise_on_error: bool = True):
    host = os.getenv("EMAIL_HOST")
    port = int(os.getenv("EMAIL_PORT", 587))
    sender_email = os.getenv("EMAIL_USER")
    password = os.getenv("EMAIL_PASSWORD")

    if not all([host, port, sender_email, password]):
        error_msg = "Email configuration is incomplete."
        logger.error(error_msg)
        if raise_on_error:
            raise ValueError(error_msg)
        return

    message = EmailMessage()
    message["From"] = sender_email
    message["To"] = recipient
    message["Subject"] = subject
    message.set_content(html_content, subtype="html")

    try:
        await aiosmtplib.send(
            message,
            hostname=host,
            port=port,
            start_tls=True,
            username=sender_email,
            password=password,
        )
        logger.info(f"Email sent successfully to {recipient}")
    except Exception as e:
        logger.error(f"Failed to send email to {recipient}: {e}")
        if raise_on_error:
            raise


async def send_otp_email(recipient: str, otp: str):
    html_content = render_template("otp.html", otp=otp)
    await _send_email(recipient, "OTP Code", html_content, raise_on_error=True)


async def send_welcome_email(recipient: str, full_name: str):
    html_content = render_template("welcome.html", full_name=full_name)
    await _send_email(recipient, "Welcome to Credora!", html_content, raise_on_error=False)


async def send_due_reminder_email(recipient: str, full_name: str, due_loans: list[dict]):
    html_content = render_template("due_reminder.html", full_name=full_name, due_loans=due_loans)
    loan_count = len(due_loans)
    subject = (
        f"Reminder: {loan_count} loan{'s' if loan_count > 1 else ''} due in 2 days"
    )
    await _send_email(recipient, subject, html_content, raise_on_error=False)


async def send_password_reset_confirmation_email(recipient: str, full_name: str):
    html_content = render_template("password_reset_confirmation.html", full_name=full_name)
    await _send_email(recipient, "Your Credora password has been updated", html_content, raise_on_error=False)