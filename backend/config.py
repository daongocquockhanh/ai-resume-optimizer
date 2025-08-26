from pydantic_settings import BaseSettings
from typing import Optional
import os

class Settings(BaseSettings):
    """Application settings"""
    
    # OpenAI Configuration
    openai_api_key: str = ""
    openai_model: str = "gpt-4"
    openai_max_tokens: int = 2000
    openai_temperature: float = 0.7
    
    # Database Configuration
    database_url: str = "sqlite:///./resume_optimizer.db"
    
    # Security
    secret_key: str = "your-secret-key-change-in-production"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    
    # File Upload Configuration
    max_file_size: int = 10 * 1024 * 1024  # 10MB
    upload_folder: str = "./uploads"
    allowed_extensions: set = {".pdf", ".docx", ".txt"}
    
    # AI Analysis Configuration
    max_resume_length: int = 5000  # characters
    analysis_timeout: int = 60  # seconds
    
    # Export Configuration
    export_folder: str = "./exports"
    
    class Config:
        env_file = ".env"
        case_sensitive = False

# Create settings instance
settings = Settings()

# Ensure required directories exist
os.makedirs(settings.upload_folder, exist_ok=True)
os.makedirs(settings.export_folder, exist_ok=True)
