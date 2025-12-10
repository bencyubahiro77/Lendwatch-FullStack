from pydantic_settings import BaseSettings
from dotenv import load_dotenv
import os 

load_dotenv()

class Settings(BaseSettings):
    gemini_key: str = os.getenv("GEMINI_API_KEY")


settings = Settings()