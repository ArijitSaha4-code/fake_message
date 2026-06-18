import os
import joblib
import string
import nltk
from nltk.corpus import stopwords

MODEL_PATH = 'model.pkl'
VECTORIZER_PATH = 'vectorizer.pkl'

rf_classifier = None
vectorizer = None

def load_models():
    global rf_classifier, vectorizer
    if os.path.exists(MODEL_PATH) and os.path.exists(VECTORIZER_PATH):
        rf_classifier = joblib.load(MODEL_PATH)
        vectorizer = joblib.load(VECTORIZER_PATH)
        return True
    return False

# Ensure stopwords are available
nltk.download('stopwords', quiet=True)
try:
    stop_words = set(stopwords.words('english'))
except:
    stop_words = set()

def preprocess_text(text: str) -> str:
    text = text.lower()
    text = text.translate(str.maketrans('', '', string.punctuation))
    words = text.split()
    words = [word for word in words if word not in stop_words]
    return " ".join(words)

def predict_ml(text: str):
    if rf_classifier is None or vectorizer is None:
        if not load_models():
            return None

    processed_text = preprocess_text(text)
    vec_text = vectorizer.transform([processed_text])
    
    prediction = rf_classifier.predict(vec_text)[0]
    probabilities = rf_classifier.predict_proba(vec_text)[0]
    confidence = max(probabilities) * 100
    
    result = "REAL" if prediction == 1 else "FAKE"
    
    return {
        "prediction": result,
        "confidence": round(confidence, 2),
        "total_words": len(text.split()),
        "tfidf_features": vec_text.nnz
    }
