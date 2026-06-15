"""욕설 및 비속어 필터링 서vice."""

import re

# 한국어 욕설/비속어 패턴 (부분 일치)
PROFANITY_PATTERNS = [
    r"시\s*발", r"씨\s*발", r"ㅅ\s*ㅂ", r"ㅆ\s*ㅂ",
    r"개\s*새\s*끼", r"병\s*신", r"ㅂ\s*ㅅ", r"지\s*랄",
    r"닥\s*쳐", r"꺼\s*져", r"죽\s*어", r"미\s*친",
    r"fuck", r"shit", r"bitch", r"asshole",
]

# 컴파일된 정규식 (대소문자 무시)
_COMPILED = [re.compile(p, re.IGNORECASE) for p in PROFANITY_PATTERNS]

# 마스킹 문자
MASK = "*"


def contains_profanity(text: str) -> bool:
    """욕설 포함 여부 검사."""
    normalized = text.lower().replace(" ", "")
    for pattern in _COMPILED:
        if pattern.search(normalized) or pattern.search(text):
            return True
    return False


def filter_profanity(text: str) -> str:
    """욕설을 마스킹 처리한 텍스트 반환."""
    result = text
    for pattern in _COMPILED:
        result = pattern.sub(lambda m: MASK * len(m.group()), result)
    return result
