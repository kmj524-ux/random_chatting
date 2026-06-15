"""신고 REST API."""

from fastapi import APIRouter, Header, HTTPException

from app.database import db
from app.schemas.models import ReportRequest

router = APIRouter(prefix="/api/reports", tags=["reports"])


@router.post("")
async def create_report(
    body: ReportRequest,
    x_session_id: str = Header(..., alias="X-Session-Id"),
):
    """사용자 신고."""
    reporter = await db.user.find_unique(where={"sessionId": x_session_id})
    if not reporter:
        raise HTTPException(status_code=401, detail="로그인이 필요합니다.")

    if reporter.id == body.reportedId:
        raise HTTPException(status_code=400, detail="자기 자신을 신고할 수 없습니다.")

    reported = await db.user.find_unique(where={"id": body.reportedId})
    if not reported:
        raise HTTPException(status_code=404, detail="신고 대상을 찾을 수 없습니다.")

    report = await db.report.create(
        data={
            "reporterId": reporter.id,
            "reportedId": body.reportedId,
            "roomId": body.roomId,
            "reason": body.reason,
        }
    )

    return {"id": report.id, "message": "신고가 접수되었습니다."}
