/** 세션 ID 관리 — localStorage 기반 익명 인증 */

const SESSION_KEY = 'hanultari_session_id';

/** UUID v4 생성 */
function generateSessionId(): string {
  return crypto.randomUUID();
}

/** 현재 세션 ID 조회 (없으면 생성) */
export function getSessionId(): string {
  let id = localStorage.getItem(SESSION_KEY);
  if (!id) {
    id = generateSessionId();
    localStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

/** 새 세션 생성 (로그아웃) */
export function resetSession(): string {
  const id = generateSessionId();
  localStorage.setItem(SESSION_KEY, id);
  return id;
}
