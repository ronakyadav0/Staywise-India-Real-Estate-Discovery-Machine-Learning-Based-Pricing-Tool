FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 5050

# Train when container starts (expects DATA_CSV mounted in docker-compose), then serve.
CMD ["sh", "-c", "python train_model.py && exec gunicorn --bind 0.0.0.0:5050 app:app"]
