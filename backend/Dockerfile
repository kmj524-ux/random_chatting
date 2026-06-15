FROM python:3.11-slim

WORKDIR /app

# Node.js (Prisma CLI용)
RUN apt-get update && apt-get install -y curl && \
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && \
    apt-get install -y nodejs && \
    apt-get clean && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY prisma ./prisma
RUN prisma generate

COPY app ./app

ENV PYTHONPATH=/app
EXPOSE 8000

CMD ["sh", "-c", "prisma db push --skip-generate && uvicorn app.main:app --host 0.0.0.0 --port 8000"]
