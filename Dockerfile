FROM python:3.11-slim

RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY requirements-speak.txt .
RUN pip install --no-cache-dir -r requirements-speak.txt

COPY speak_server.py .

ENV SPEAK_HOST=0.0.0.0
ENV SPEAK_PORT=8767
ENV ASR_MODEL=small.en
ENV ASR_DEVICE=auto
ENV ASR_COMPUTE=auto

EXPOSE 8767
CMD ["python3", "speak_server.py"]
