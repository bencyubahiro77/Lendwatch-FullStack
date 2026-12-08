import os

# Use fake settings in tests so nothing picks up real keys from backend/.env.
# These are set before the app is imported, and load_dotenv() doesn't
# override variables that are already set.
os.environ["GEMINI_API_KEY"] = "test-gemini-key"
os.environ["API_BASE_URL"] = "http://credora.test"
