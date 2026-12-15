
import re
import sqlite3
from pathlib import Path


# Project and database locations
PROJECT_DIR = Path(__file__).resolve().parents[2]

DATABASE_PATH = (
    PROJECT_DIR / "database" / "dermasense_progress.db"
)


def generate_username(email, user_id, used_usernames):
    """Generate a unique username from an existing email address."""

    email_prefix = email.split("@")[0].lower()

    candidate = re.sub(
        r"[^a-z0-9_]",
        "_",
        email_prefix
    ).strip("_")

    if len(candidate) < 3:
        candidate = f"user{user_id}"

    candidate = candidate[:30]

    username = candidate
    counter = 1

    while username.lower() in used_usernames:
        suffix = str(counter)
        username = candidate[:30 - len(suffix)] + suffix
        counter += 1

    return username


def migrate():
    if not DATABASE_PATH.exists():
        raise FileNotFoundError(
            f"Database not found: {DATABASE_PATH}"
        )

    connection = sqlite3.connect(DATABASE_PATH)

    try:
        connection.execute("BEGIN IMMEDIATE")

        columns = connection.execute(
            "PRAGMA table_info(users)"
        ).fetchall()

        if not columns:
            raise RuntimeError(
                "The users table does not exist."
            )

        column_names = {
            column[1] for column in columns
        }

        # Add the username column if it does not exist.
        if "username" not in column_names:
            connection.execute(
                "ALTER TABLE users ADD COLUMN username VARCHAR(30)"
            )

            print("Added username column.")

        users = connection.execute(
            "SELECT id, email, username FROM users ORDER BY id"
        ).fetchall()

        used_usernames = {
            row[2].lower()
            for row in users
            if row[2]
        }

        assigned = []

        for user_id, email, current_username in users:

            if current_username:
                continue

            username = generate_username(
                email,
                user_id,
                used_usernames
            )

            connection.execute(
                "UPDATE users SET username = ? WHERE id = ?",
                (username, user_id)
            )

            used_usernames.add(username.lower())

            assigned.append(
                (user_id, username)
            )

        # Enforce case-insensitive username uniqueness.
        connection.execute(
            """
            CREATE UNIQUE INDEX IF NOT EXISTS ix_users_username
            ON users(username COLLATE NOCASE)
            """
        )

        connection.commit()

        print("\nUSERNAME MIGRATION SUCCESSFUL")

        if assigned:
            print("\nInitial usernames assigned:")

            for user_id, username in assigned:
                print(f"User ID {user_id}: {username}")
        else:
            print("No new usernames needed.")

        print("\nExisting user records preserved.")

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()


if __name__ == "__main__":
    migrate()
