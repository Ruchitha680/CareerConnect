from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, File, Form, Request, Response, UploadFile

from app.api.deps import require_seeker_identity
from app.core.errors import ApiError, bad_request, not_found, payload_too_large
from app.core.security import Identity
from app.core.settings import Settings
from app.schemas.models import ResumeAnalysisModel, validate_optional_uuid
from app.services.extraction import analyse_resume_text, extract_pdf_text
from app.services.storage import LocalPdfStore, safe_file_name

router = APIRouter(prefix="/api/resumes", tags=["resumes"])


def settings_for(request: Request) -> Settings:
    return request.app.state.settings


@router.post("/analyse", response_model=ResumeAnalysisModel)
async def analyse_resume(
    request: Request,
    file: UploadFile = File(...),
    identity: Identity = Depends(require_seeker_identity),
    targetJobId: str | None = Form(default=None),
    targetDescription: str | None = Form(default=None),
) -> ResumeAnalysisModel:
    settings = settings_for(request)
    validate_optional_uuid(targetJobId, "targetJobId")
    if targetDescription and len(targetDescription) > settings.max_target_description_chars:
        raise bad_request("The target job description is too long")
    if file.content_type != "application/pdf":
        raise bad_request("Only PDF files are accepted")

    data = await file.read(settings.max_upload_bytes + 1)
    await file.close()
    if len(data) > settings.max_upload_bytes:
        raise payload_too_large("The resume file is too large")

    text = extract_pdf_text(data, settings.max_extracted_chars)
    facts = analyse_resume_text(text)
    target_skills = request.app.state.provider.target_skills(targetDescription)

    store: LocalPdfStore = request.app.state.store
    object_key = store.save(identity.user_id, data)
    try:
        result = request.app.state.provider.score(facts, target_skills)
        document = {
            "userId": identity.user_id,
            "fileName": safe_file_name(file.filename),
            "objectKey": object_key,
            "targetJobId": targetJobId or None,
            "extractedSkills": list(facts.skills),
            "experienceSummary": facts.experience_summary,
            "score": result.score,
            "scoreBreakdown": [part.__dict__ for part in result.breakdown],
            "missingSkills": list(result.missing_skills),
            "suggestions": list(result.suggestions),
            "provider": settings.ai_provider,
            "createdAt": datetime.now(timezone.utc),
        }
        saved = await request.app.state.history.create_analysis(document)
    except ApiError:
        store.delete(object_key)
        raise
    except Exception:
        store.delete(object_key)
        raise
    return ResumeAnalysisModel(**saved)


@router.get("", response_model=list[ResumeAnalysisModel])
async def list_analyses(
    request: Request,
    identity: Identity = Depends(require_seeker_identity),
) -> list[ResumeAnalysisModel]:
    documents = await request.app.state.history.list_analyses(identity.user_id)
    return [ResumeAnalysisModel(**document) for document in documents]


@router.get("/{analysis_id}", response_model=ResumeAnalysisModel)
async def get_analysis(
    analysis_id: str,
    request: Request,
    identity: Identity = Depends(require_seeker_identity),
) -> ResumeAnalysisModel:
    document = await request.app.state.history.get_analysis(identity.user_id, analysis_id)
    if document is None:
        raise not_found("Resume analysis not found")
    return ResumeAnalysisModel(**document)


@router.get("/{analysis_id}/file")
async def get_analysis_file(
    analysis_id: str,
    request: Request,
    identity: Identity = Depends(require_seeker_identity),
) -> Response:
    document = await request.app.state.history.get_analysis(identity.user_id, analysis_id)
    if document is None:
        raise not_found("Resume analysis not found")
    store: LocalPdfStore = request.app.state.store
    try:
        data = store.read(identity.user_id, document["objectKey"])
    except ApiError:
        raise
    filename = safe_file_name(document["fileName"]).replace('"', "")
    return Response(
        content=data,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'inline; filename="{filename}"',
            "Cache-Control": "no-store",
        },
    )
