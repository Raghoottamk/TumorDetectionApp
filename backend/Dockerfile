# Use an official Python runtime as a parent image
FROM python:3.10-slim

# Set the working directory in the container
WORKDIR /app

# Copy the requirements file into the container
COPY requirements.txt .

# Install all packages from requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of the backend application code into the container
COPY . .

# Make port 5000 available to the world outside this container
EXPOSE 5000

# --- THIS IS THE FIX ---
# We run 'python3 -u' (unbuffered) so that our 'print()'
# statements from utils.py are not hidden by gunicorn.
CMD ["python3", "-u", "-m", "gunicorn", "--bind", "0.0.0.0:5000", "app:app"]