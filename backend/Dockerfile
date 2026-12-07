FROM python:3.11-slim
WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1
COPY requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 8000
CMD ["sh", "-c", "flask --app manage db upgrade && exec gunicorn --workers ${WEB_CONCURRENCY:-1} --threads 2 --timeout 120 --bind 0.0.0.0:${PORT:-8000} manage:app"]
