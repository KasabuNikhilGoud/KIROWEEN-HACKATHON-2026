from __future__ import annotations

from fastapi import APIRouter, BackgroundTasks, Depends, File, Form, HTTPException, UploadFile

from app.db.queries import insert_message, insert_source
from app.dependencies import get_db_client, get_llm_provider
from app.jobs.process_source import process_source
from app.models.schemas import IngestExportResponse, IngestItemResponse
from app.parser.whatsapp import ParseError, parse_export

router = APIRouter(prefix="/ingest", tags=["ingest"])


@router.post("/export", response_model=IngestExportResponse)
async def ingest_export(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    user_id: str = Form(...),
    db=Depends(get_db_client),
    provider=Depends(get_llm_provider),
) -> IngestExportResponse:
    """Parse a WhatsApp .txt export and store messages; enqueue background processing."""
    raw_bytes = await file.read()
    text = raw_bytes.decode("utf-8", errors="replace")

    try:
        parsed_messages = parse_export(text)
    except ParseError as exc:
        raise HTTPException(status_code=422, detail=exc.detail)

    if not parsed_messages:
        raise HTTPException(status_code=422, detail="No messages found in export")

    source = insert_source(db, user_id, "whatsapp_export", file.filename, text)
    source_id: str = source["id"]

    inserted = 0
    skipped = 0
    for msg in parsed_messages:
        if msg.is_system:
            skipped += 1
            continue
        try:
            insert_message(
                db,
                source_id,
                msg.sender,
                msg.timestamp.isoformat() if msg.timestamp else None,
                msg.content,
                msg.is_media,
                msg.media_type,
            )
            inserted += 1
        except Exception:
            skipped += 1

    background_tasks.add_task(process_source, source_id, user_id, db, provider)

    return IngestExportResponse(
        source_id=source["id"],
        message_count=inserted,
        skipped_count=skipped,
    )


@router.post("/item", response_model=IngestItemResponse)
async def ingest_item(
    background_tasks: BackgroundTasks,
    user_id: str = Form(...),
    item_type: str = Form(...),
    content: str = Form(default=""),
    file: UploadFile = File(default=None),
    db=Depends(get_db_client),
    provider=Depends(get_llm_provider),
) -> IngestItemResponse:
    """Ingest a single item (text, link, PDF, or image)."""
    raw: str = ""
    origin: str | None = None

    if item_type in ("pdf", "image") and file is not None:
        file_bytes = await file.read()
        if item_type == "image":
            raw = f"[File: {file.filename}]"
        else:
            # Known MVP limitation: PDF bytes are decoded as UTF-8, which
            # produces mostly replacement characters for binary PDFs. Full PDF
            # text extraction (e.g. via pypdf) is a post-MVP enhancement.
            raw = file_bytes.decode("utf-8", errors="replace")
        origin = file.filename
    else:
        raw = content
        origin = None

    if not raw:
        raise HTTPException(status_code=422, detail="content or file is required")

    source = insert_source(db, user_id, item_type, origin, raw)

    background_tasks.add_task(process_source, source["id"], user_id, db, provider)

    return IngestItemResponse(item_id=source["id"])
