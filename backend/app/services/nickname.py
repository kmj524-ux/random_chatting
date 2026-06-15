"""익명 닉네임 자동 생성 서비스."""

import random

# 한울타리 테마에 맞는 형용사 + 명사 조합
ADJECTIVES = [
    "행복한", "용감한", "조용한", "반짝이는", "따뜻한", "신비로운",
    "활기찬", "차분한", "유쾌한", "멋진", "든든한", "상냥한",
]

NOUNS = [
    "개발자", "디자이너", "탐험가", "별빛", "코딩요정", "한울솔",
    "우주인", "기요미", "풀스택", "프론트", "백엔드", "오픈소스",
]


def generate_nickname() -> str:
    """랜덤 익명 닉네임 생성 (예: '행복한개발자42')."""
    adj = random.choice(ADJECTIVES)
    noun = random.choice(NOUNS)
    suffix = random.randint(10, 99)
    return f"{adj}{noun}{suffix}"


def generate_avatar_seed() -> int:
    """아바타 색상/패턴용 시드."""
    return random.randint(0, 9999)
