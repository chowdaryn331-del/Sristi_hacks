# Use official Python slim image
FROM python:3.10-slim

# Set working directory
WORKDIR /app

# Copy requirements and install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application source
COPY . .

# Generate the initial model if it doesn't exist.
# In a true production environment, model.pkl would ideally be pre-trained 
# and copied over, but this ensures it runs seamlessly out of the box.
RUN python train.py

# Expose FastAPI port
EXPOSE 5000

# Start the FastAPI server via uvicorn
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "5000"]
