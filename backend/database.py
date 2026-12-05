"""Connection lifecycle and indexes for the existing Launchpad database."""

import os
from contextlib import asynccontextmanager

from pymongo import ASCENDING, DESCENDING, AsyncMongoClient
from pymongo.errors import PyMongoError


# Keep one MongoDB client open for the lifetime of the API.
@asynccontextmanager
async def connect_database():
    uri = os.getenv("MONGODB_URI", "").strip()
    database_name = os.getenv("MONGODB_DATABASE", "launchpad").strip()
    if not uri:
        raise RuntimeError("Set MONGODB_URI in backend/.env before starting the API.")
    if database_name != "launchpad":
        raise RuntimeError("This backend must use the launchpad database.")

    client = None
    try:
        try:
            client = AsyncMongoClient(
                uri,
                serverSelectionTimeoutMS=10000,
                connectTimeoutMS=10000,
                timeoutMS=15000,
                tz_aware=True,
            )
            database = client[database_name]
            await database.command("ping")
            collections = await database.list_collection_names()
            if not {"users", "applications"}.issubset(collections):
                raise RuntimeError(
                    "The existing launchpad users and applications collections must be present."
                )
            # Enforce uniqueness for the normalized emails saved at signup.
            await database.users.create_index(
                [("email", ASCENDING)], unique=True, name="unique_user_email"
            )
            await database.applications.create_index(
                [("user_id", ASCENDING), ("created_at", DESCENDING)],
                name="user_applications_recently_added",
            )
        except (PyMongoError, ValueError):
            # Driver errors can contain connection details. Keep startup output private.
            raise RuntimeError(
                "MongoDB startup failed. Check Atlas access, credentials, and index compatibility."
            ) from None

        yield database
    finally:
        if client is not None:
            await client.close()
