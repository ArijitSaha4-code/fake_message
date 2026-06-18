import time
import datetime
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy.orm import Session
from database import get_db, PredictionHistory
from predict import predict_ml
from groq_service import analyze_article_with_groq

app = FastAPI(title="TruthLens AI Backend", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class PredictRequest(BaseModel):
    text: str

@app.get("/health")
def health_check():
    return {"status": "ok", "message": "TruthLens API is running"}

@app.post("/predict")
def predict_article(request: PredictRequest, db: Session = Depends(get_db)):
    if not request.text or not request.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty.")
        
    start_time = time.time()
    
    # 1. Run Machine Learning (Random Forest)
    ml_result = predict_ml(request.text)
    if not ml_result:
        raise HTTPException(status_code=503, detail="ML Model not initialized. Train the model first.")

    # 2. Run Groq LLM Analysis
    groq_result = analyze_article_with_groq(request.text)
    
    end_time = time.time()
    processing_time = round(end_time - start_time, 2)

    # 3. Hybrid Decision Engine
    if groq_result:
        ml_conf = ml_result["confidence"]
        groq_conf = groq_result.get("groq_confidence", 80)
        
        # Simple weighted average: 60% ML, 40% LLM
        # If predictions mismatch, lower confidence significantly
        ml_pred = ml_result["prediction"]
        llm_pred = groq_result.get("prediction", ml_pred).upper()
        
        if ml_pred == llm_pred:
            final_prediction = ml_pred
            final_confidence = (ml_conf * 0.6) + (groq_conf * 0.4)
        else:
            # Conflict! Trust LLM more if ML confidence is low, otherwise fallback
            if ml_conf > 85:
                final_prediction = ml_pred
                final_confidence = ml_conf - 20  # Penalize confidence
            else:
                final_prediction = llm_pred
                final_confidence = groq_conf - 10

        response_data = {
            "prediction": final_prediction,
            "confidence": round(final_confidence, 2),
            "ml_confidence": ml_conf,
            "llm_confidence": groq_conf,
            "processing_time": f"{processing_time} sec",
            "total_words": ml_result["total_words"],
            "tfidf_features": ml_result["tfidf_features"],
            "groq_analysis": groq_result
        }
    else:
        # Fallback to ML only if Groq fails
        response_data = {
            "prediction": ml_result["prediction"],
            "confidence": ml_result["confidence"],
            "processing_time": f"{processing_time} sec",
            "total_words": ml_result["total_words"],
            "tfidf_features": ml_result["tfidf_features"],
            "groq_analysis": None
        }

    # Save to Database
    db_record = PredictionHistory(
        timestamp=datetime.datetime.now().isoformat(),
        article_text=request.text,
        prediction=response_data["prediction"],
        confidence=response_data["confidence"],
        risk_level=response_data.get("groq_analysis", {}).get("sensationalism", "UNKNOWN") if response_data.get("groq_analysis") else "UNKNOWN",
        summary=response_data.get("groq_analysis", {}).get("summary", "") if response_data.get("groq_analysis") else "",
        explanation=response_data.get("groq_analysis", {}).get("explanation", "") if response_data.get("groq_analysis") else ""
    )
    db.add(db_record)
    db.commit()
    db.refresh(db_record)

    response_data["id"] = db_record.id
    return response_data

@app.get("/history")
def get_history(db: Session = Depends(get_db)):
    records = db.query(PredictionHistory).order_by(PredictionHistory.id.desc()).limit(50).all()
    return records
