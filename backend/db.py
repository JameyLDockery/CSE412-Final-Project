import os

import psycopg
from dotenv import load_dotenv
from psycopg.rows import dict_row

# Reads settings from backend/.env (see .env.example)
load_dotenv()

DATABASE_URL = os.environ["DATABASE_URL"]
SECRET_KEY = os.environ["SECRET_KEY"]


def connect():
    # Rows come back as dicts, e.g. {"movie_id": 1, "name": "Interstellar", ...}
    return psycopg.connect(DATABASE_URL, row_factory=dict_row)


def get_db():
    """FastAPI dependency: one connection per request.

    The `with` block commits when the request succeeds and rolls back on errors.
    """
    with connect() as conn:
        yield conn
