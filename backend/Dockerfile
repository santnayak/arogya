FROM python:3.13-slim
WORKDIR /app
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/ .
COPY tests/ /app/tests/
COPY pyproject.toml /app/pyproject.toml
RUN useradd --uid 10001 --create-home app
USER app
CMD ["python", "-m", "arogya.start"]
