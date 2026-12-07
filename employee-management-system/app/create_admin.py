from getpass import getpass

from sqlalchemy import select

from app.database import Base, SessionLocal, engine
from app.models import User
from app.security import hash_password


def main() -> None:
    Base.metadata.create_all(bind=engine)
    username = input("Admin username: ").strip()
    if not username:
        raise SystemExit("Username cannot be empty.")

    password = getpass("Admin password (12+ characters): ")
    confirmation = getpass("Confirm password: ")
    if len(password) < 12:
        raise SystemExit("Password must be at least 12 characters.")
    if password != confirmation:
        raise SystemExit("Passwords did not match.")

    with SessionLocal() as db:
        if db.scalar(select(User.id).where(User.username == username)):
            raise SystemExit("That username already exists.")
        db.add(User(username=username, password_hash=hash_password(password), role="admin"))
        db.commit()
    print(f"Administrator {username!r} created.")


if __name__ == "__main__":
    main()
