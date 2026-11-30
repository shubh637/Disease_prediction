#!/bin/bash
# Start the FastAPI backend
cd "$(dirname "$0")"
pip install fastapi uvicorn python-multipart -q
uvicorn backend:app --reload --port 8000
