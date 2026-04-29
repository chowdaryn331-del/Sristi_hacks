from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
import pickle
import logging
import os

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Caregiver Support AI - ML Service")

# Load model globally to ensure fast response times
MODEL_PATH = os.path.join(os.path.dirname(__file__), "model.pkl")
try:
    with open(MODEL_PATH, "rb") as f:
        model = pickle.load(f)
    logger.info("Model loaded successfully.")
except Exception as e:
    logger.warning(f"Failed to load model: {e}. Ensure train.py has been run first.")
    model = None

# Input validation model
class BehaviorData(BaseModel):
    typingSpeed: float = Field(..., description="Typing speed of the user")
    pauseFrequency: float = Field(..., description="Frequency of pauses while typing")
    appUsageTime: float = Field(..., description="Total time spent on the app in minutes")

class PredictionResponse(BaseModel):
    stressLevel: str

@app.post("/predict", response_model=PredictionResponse)
async def predict_stress(data: BehaviorData):
    if model is None:
        raise HTTPException(status_code=500, detail="ML Model is not loaded. Please run train.py to generate model.pkl")
    
    try:
        # Features must match the order during training: typingSpeed, pauseFrequency, appUsageTime
        features = [[data.typingSpeed, data.pauseFrequency, data.appUsageTime]]
        prediction = model.predict(features)
        
        return PredictionResponse(stressLevel=prediction[0])
    except Exception as e:
        logger.error(f"Prediction error: {e}")
        raise HTTPException(status_code=400, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    # Running on port 5000 as requested
    uvicorn.run("app:app", host="0.0.0.0", port=5000, reload=True)
