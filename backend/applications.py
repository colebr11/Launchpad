"""Authenticated CRUD routes for job application management."""

from fastapi import APIRouter, Depends, HTTPException, Request
from pymongo import ReturnDocument
from pymongo.errors import PyMongoError
from datetime import datetime, timezone
from bson import ObjectId


from .auth import get_current_user
from .models import ApplicationRequest, ApplicationResponse

router = APIRouter(prefix="/applications", tags=["Applications"])


# Convert a MongoDB document into an application response.
def application_response(document: dict) -> ApplicationResponse:
    return ApplicationResponse(
        id=str(document["_id"]),
        company=document["company"],
        position=document["position"],
        application_date=document["application_date"],
        status_date=document["status_date"],
        created_at=document["created_at"],
        status=document["status"],
        notes=document.get("notes", ""),
        logo_url=document.get("logo_url", ""),
    )


# List only the signed-in user's applications, newest first.
@router.get("", response_model=list[ApplicationResponse])
async def get_applications(
    request: Request,
    user: dict = Depends(get_current_user),
):
    try:
        cursor = request.app.state.database.applications.find(
            {"user_id": user["_id"]}
        ).sort("created_at", -1)

        return [
            application_response(document)
            async for document in cursor
        ]

    except PyMongoError:
        raise HTTPException(
            status_code=503,
            detail="Unable to retrieve applications.",
        ) from None


@router.post("", response_model=ApplicationResponse, status_code=201)
async def create_application(
    application: ApplicationRequest,
    request: Request,
    user: dict = Depends(get_current_user),
):
    now = datetime.now(timezone.utc)

    document = application.model_dump(mode="json")

    # Take ownership from the signed-in account, never from the request body.
    document["user_id"] = user["_id"]
    document["created_at"] = now
    document["status_date"] = now.date().isoformat()

    database = request.app.state.database

    async def insert_application(session):
        # Write the owner in this transaction so account deletion serializes with creation.
        owner = await database.users.update_one(
            {"_id": user["_id"]}, {"$inc": {"application_write_version": 1}}, session=session
        )
        if not owner.matched_count:
            raise HTTPException(status_code=401, detail="Account no longer exists.", headers={"WWW-Authenticate": "Bearer"})
        return await database.applications.insert_one(document, session=session)

    try:
        async with database.client.start_session() as session:
            result = await session.with_transaction(insert_application)

        document["_id"] = result.inserted_id

        return application_response(document)

    except PyMongoError:
        raise HTTPException(
            status_code=503,
            detail="Unable to create application.",
        ) from None


@router.get("/{id}", response_model=ApplicationResponse)
async def get_application(
    id: str,
    request: Request,
    user: dict = Depends(get_current_user),
):
    if not ObjectId.is_valid(id):
        raise HTTPException(
            status_code=400,
            detail="Invalid application ID.",
        )

    try:
        document = await request.app.state.database.applications.find_one(
            {
                "_id": ObjectId(id),
                "user_id": user["_id"],
            }
        )

        if document is None:
            raise HTTPException(
                status_code=404,
                detail="Application not found.",
            )

        return application_response(document)

    except PyMongoError:
        raise HTTPException(
            status_code=503,
            detail="Unable to retrieve application.",
        ) from None


@router.put("/{id}", response_model=ApplicationResponse)
async def update_application(
    id: str,
    application: ApplicationRequest,
    request: Request,
    user: dict = Depends(get_current_user),
):
    if not ObjectId.is_valid(id):
        raise HTTPException(
            status_code=400,
            detail="Invalid application ID.",
        )

    query = {
        "_id": ObjectId(id),
        "user_id": user["_id"],
    }

    try:
        collection = request.app.state.database.applications

        updates = {
            field: {"$literal": value}
            for field, value in application.model_dump(mode="json").items()
        }
        # Compare with the stored status in the same operation that updates it.
        updates["status_date"] = {
            "$cond": [
                {"$ne": ["$status", updates["status"]]},
                datetime.now(timezone.utc).date().isoformat(),
                "$status_date",
            ]
        }

        document = await collection.find_one_and_update(
            query,
            [{"$set": updates}],
            return_document=ReturnDocument.AFTER,
        )

        if document is None:
            raise HTTPException(
                status_code=404,
                detail="Application not found.",
            )

        return application_response(document)

    except PyMongoError:
        raise HTTPException(
            status_code=503,
            detail="Unable to update application.",
        ) from None


@router.delete("/{id}")
async def delete_application(
    id: str,
    request: Request,
    user: dict = Depends(get_current_user),
):
    if not ObjectId.is_valid(id):
        raise HTTPException(
            status_code=400,
            detail="Invalid application ID.",
        )

    try:
        result = await request.app.state.database.applications.delete_one(
            {
                "_id": ObjectId(id),
                "user_id": user["_id"],
            }
        )

        if result.deleted_count == 0:
            raise HTTPException(
                status_code=404,
                detail="Application not found.",
            )

        return {"message": "Application deleted successfully."}

    except PyMongoError:
        raise HTTPException(
            status_code=503,
            detail="Unable to delete application.",
        ) from None