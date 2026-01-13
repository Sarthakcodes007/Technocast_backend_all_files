import os
from dotenv import load_dotenv

# Load from the specific .env file requested by user
ENV_PATH = r"C:\Users\Omen\Desktop\Research_Paper_Agents\New market analysis agent\.env"
load_dotenv(ENV_PATH)

def get_env(key: str, default: str = "") -> str:
    return os.environ.get(key, default)
