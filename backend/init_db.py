"""Creates the tables and loads the test data into the database in DATABASE_URL.

Usage: python init_db.py            (schema + test data)
       python init_db.py --no-seed  (schema only)

WARNING: this drops and recreates all tables, so any existing data is lost.
"""

import sys
from pathlib import Path

from db import connect

DATABASE_DIR = Path(__file__).parent.parent / "database"

files = ["schema.sql"] if "--no-seed" in sys.argv else ["schema.sql", "seed.sql"]

with connect() as conn:
    for name in files:
        print(f"Running {name}...")
        conn.execute((DATABASE_DIR / name).read_text())

print("Done.")
