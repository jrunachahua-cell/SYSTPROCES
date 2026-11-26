from urllib.parse import quote_plus
from sqlalchemy import create_engine

from app.config.settings import settings

username = quote_plus(settings.DB_USERNAME)
password = quote_plus(settings.DB_PASSWORD)
driver = quote_plus(settings.DB_DRIVER)

DATABASE_URL = (
    f"mssql+pyodbc://{username}:{password}"
    f"@{settings.DB_SERVER}/{settings.DB_DATABASE}"
    f"?driver={driver}"
    "&TrustServerCertificate=yes"
)

engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True
)
