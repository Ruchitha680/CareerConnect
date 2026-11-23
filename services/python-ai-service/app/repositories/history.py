from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Any, Protocol
from uuid import uuid4

from pymongo import MongoClient, ReturnDocument
from pymongo.errors import DuplicateKeyError, PyMongoError
from starlette.concurrency import run_in_threadpool

from app.core.errors import conflict, not_found, unavailable
from app.core.settings import Settings


def public_document(document: dict[str, Any]) -> dict[str, Any]:
    result: dict[str, Any] = {}
    for key, value in document.items():
        if key == "_id":
            result["id"] = str(value)
        elif isinstance(value, datetime):
            result[key] = value.isoformat().replace("+00:00", "Z")
        else:
            result[key] = value
    return result


class HistoryRepository(Protocol):
    async def create_analysis(self, document: dict[str, Any]) -> dict[str, Any]: ...

    async def list_analyses(self, user_id: str) -> list[dict[str, Any]]: ...

    async def get_analysis(self, user_id: str, analysis_id: str) -> dict[str, Any] | None: ...

    async def create_session(self, document: dict[str, Any]) -> dict[str, Any]: ...

    async def list_sessions(self, user_id: str) -> list[dict[str, Any]]: ...

    async def get_session(self, user_id: str, session_id: str) -> dict[str, Any] | None: ...

    async def add_answer(
        self, user_id: str, session_id: str, question_id: str, answer: dict[str, Any]
    ) -> dict[str, Any] | None: ...

    async def update_session(
        self, user_id: str, session_id: str, changes: dict[str, Any]
    ) -> dict[str, Any] | None: ...


class MongoHistoryRepository:
    def __init__(self, settings: Settings) -> None:
        self._uri = settings.mongodb_uri
        self._database = settings.mongodb_db
        self._timeout = settings.mongo_timeout_ms
        self._client: MongoClient | None = None

    @property
    def client(self) -> MongoClient:
        if self._client is None:
            self._client = MongoClient(
                self._uri, serverSelectionTimeoutMS=self._timeout, appname="careerconnect-ai"
            )
        return self._client

    async def create_analysis(self, document: dict[str, Any]) -> dict[str, Any]:
        created = await run_in_threadpool(self._insert_with_retry, "resume_analyses", document)
        return public_document(created)

    async def list_analyses(self, user_id: str) -> list[dict[str, Any]]:
        documents = await run_in_threadpool(self._list, "resume_analyses", user_id)
        return [public_document(document) for document in documents]

    async def get_analysis(self, user_id: str, analysis_id: str) -> dict[str, Any] | None:
        document = await run_in_threadpool(self._get, "resume_analyses", user_id, analysis_id)
        return public_document(document) if document else None

    async def create_session(self, document: dict[str, Any]) -> dict[str, Any]:
        created = await run_in_threadpool(self._insert_with_retry, "interview_sessions", document)
        return public_document(created)

    async def list_sessions(self, user_id: str) -> list[dict[str, Any]]:
        documents = await run_in_threadpool(self._list, "interview_sessions", user_id)
        return [public_document(document) for document in documents]

    async def get_session(self, user_id: str, session_id: str) -> dict[str, Any] | None:
        document = await run_in_threadpool(self._get, "interview_sessions", user_id, session_id)
        return public_document(document) if document else None

    async def add_answer(
        self, user_id: str, session_id: str, question_id: str, answer: dict[str, Any]
    ) -> dict[str, Any] | None:
        try:
            document = await run_in_threadpool(
                self._add_answer, user_id, session_id, question_id, answer
            )
        except PyMongoError as error:
            raise unavailable("Interview history is unavailable", "HISTORY_UNAVAILABLE") from error
        return public_document(document) if document else None

    async def update_session(
        self, user_id: str, session_id: str, changes: dict[str, Any]
    ) -> dict[str, Any] | None:
        try:
            document = await run_in_threadpool(self._update, user_id, session_id, changes)
        except PyMongoError as error:
            raise unavailable("Interview history is unavailable", "HISTORY_UNAVAILABLE") from error
        return public_document(document) if document else None

    def _collection(self, name: str):
        return self.client[self._database][name]

    def _insert_with_retry(self, collection_name: str, document: dict[str, Any]) -> dict[str, Any]:
        base_time = document.get("createdAt")
        if not isinstance(base_time, datetime):
            base_time = datetime.now(timezone.utc)
        for attempt in range(5):
            candidate = dict(document)
            candidate["createdAt"] = base_time + timedelta(milliseconds=attempt)
            try:
                result = self._collection(collection_name).insert_one(candidate)
            except DuplicateKeyError:
                continue
            except PyMongoError as error:
                raise unavailable("History storage is unavailable", "HISTORY_UNAVAILABLE") from error
            candidate["_id"] = result.inserted_id
            return candidate
        raise conflict("A history entry with these details already exists")

    def _list(self, collection_name: str, user_id: str) -> list[dict[str, Any]]:
        try:
            return list(
                self._collection(collection_name)
                .find({"userId": user_id})
                .sort("createdAt", -1)
                .limit(50)
            )
        except PyMongoError as error:
            raise unavailable("History storage is unavailable", "HISTORY_UNAVAILABLE") from error

    def _get(self, collection_name: str, user_id: str, item_id: str) -> dict[str, Any] | None:
        from bson import ObjectId
        from bson.errors import InvalidId

        try:
            object_id = ObjectId(item_id)
        except InvalidId:
            return None
        try:
            return self._collection(collection_name).find_one({"_id": object_id, "userId": user_id})
        except PyMongoError as error:
            raise unavailable("History storage is unavailable", "HISTORY_UNAVAILABLE") from error

    def _add_answer(
        self, user_id: str, session_id: str, question_id: str, answer: dict[str, Any]
    ) -> dict[str, Any] | None:
        from bson import ObjectId
        from bson.errors import InvalidId

        try:
            object_id = ObjectId(session_id)
        except InvalidId:
            return None
        query = {
            "_id": object_id,
            "userId": user_id,
            "status": "IN_PROGRESS",
            "answers": {"$not": {"$elemMatch": {"questionId": question_id}}},
        }
        return self._collection("interview_sessions").find_one_and_update(
            query,
            {"$push": {"answers": answer}},
            return_document=ReturnDocument.AFTER,
        )

    def _update(self, user_id: str, session_id: str, changes: dict[str, Any]) -> dict[str, Any] | None:
        from bson import ObjectId
        from bson.errors import InvalidId

        try:
            object_id = ObjectId(session_id)
        except InvalidId:
            return None
        return self._collection("interview_sessions").find_one_and_update(
            {"_id": object_id, "userId": user_id},
            {"$set": changes},
            return_document=ReturnDocument.AFTER,
        )


def new_id() -> str:
    return str(uuid4())
