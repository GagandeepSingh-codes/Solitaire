from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime
import random

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5500"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/get-data")
def get_data():
    return {
        "H001": {
            "helmet_id": "H001",
            "heart_rate": random.randint(70, 100),
            "spo2": random.randint(90, 100),
            "methane": round(random.uniform(1, 5), 2),
            "co": round(random.uniform(0.5, 2), 2),
            "fall_detected": random.choice([True, False]),
            "location": "Sector A",
            "timestamp": str(datetime.now())
        }
    }


