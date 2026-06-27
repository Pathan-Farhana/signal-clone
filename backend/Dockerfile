FROM python:3.11-slim
WORKDIR /app

# Install runtime dependencies
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application
COPY backend/ .

ENV PYTHONUNBUFFERED=1

# Expose default FastAPI port
EXPOSE 8000

CMD ["uvicorn", "backend.app.main:app", "--host", "0.0.0.0", "--port", "8000"]
