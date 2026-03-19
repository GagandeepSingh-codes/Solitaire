import requests
import random
import time
from datetime import datetime

while True:
    data = {
        "helmet_id": "H001",
        "heart_rate": random.randint(60, 130),
        "spo2": random.randint(90, 100),
        "methane": round(random.uniform(0, 10), 2),
        "co": round(random.uniform(0, 20), 2),
        "fall_detected": random.choice([True, False]),
        "location": "Sector A",
        "timestamp": str(datetime.now())
    }

    requests.post("http://127.0.0.1:8000/receive-data", json=data)
    time.sleep(2)
