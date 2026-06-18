import pandas as pd
import numpy as np
import string
import joblib
import nltk
from nltk.corpus import stopwords
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
import os

# Download stopwords if not present
nltk.download('stopwords')
stop_words = set(stopwords.words('english'))

def preprocess_text(text):
    if not isinstance(text, str):
        return ""
    # Convert to lowercase
    text = text.lower()
    # Remove punctuation
    text = text.translate(str.maketrans('', '', string.punctuation))
    # Remove stopwords
    words = text.split()
    words = [word for word in words if word not in stop_words]
    return " ".join(words)

def train_model():
    print("Loading datasets...")
    fake_df = pd.read_csv('dataset/Fake.csv')
    true_df = pd.read_csv('dataset/True.csv')

    print(f"Loaded {len(fake_df)} fake news and {len(true_df)} true news.")

    # Assign labels: Fake -> 0, True -> 1
    fake_df['label'] = 0
    true_df['label'] = 1

    print("Cleaning publisher artifacts from True news...")
    import re
    def clean_reuters(text):
        if not isinstance(text, str):
            return ""
        if '(Reuters)' in text:
            return re.sub(r'^.*?\(Reuters\)\s*-\s*', '', text)
        return text

    true_df['text'] = true_df['text'].apply(clean_reuters)

    # Merge datasets
    df = pd.concat([fake_df, true_df], ignore_index=True)

    # We will use only 'text' since users usually paste just the article content
    df['content'] = df['text']

    print("Preprocessing text... (This may take a few minutes)")
    # Sample the dataframe to speed up training if needed. But for full accuracy, we process all.
    df['content'] = df['content'].apply(preprocess_text)

    # Shuffle dataset
    df = df.sample(frac=1, random_state=42).reset_index(drop=True)

    X = df['content']
    y = df['label']

    print("Splitting dataset...")
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    print("Vectorizing text with TF-IDF...")
    # Limit max_features to 5000 to keep memory and training time reasonable
    vectorizer = TfidfVectorizer(max_features=5000)
    X_train_vec = vectorizer.fit_transform(X_train)
    X_test_vec = vectorizer.transform(X_test)

    print("Training Random Forest Classifier... (This may take a few minutes)")
    # Using n_estimators=100 and max_depth=None is standard, might be slow. We'll stick to standard.
    rf_classifier = RandomForestClassifier(n_estimators=100, random_state=42, n_jobs=-1)
    rf_classifier.fit(X_train_vec, y_train)

    print("Evaluating model...")
    y_pred = rf_classifier.predict(X_test_vec)
    acc = accuracy_score(y_test, y_pred)
    print(f"Accuracy: {acc:.4f}")
    print("\nClassification Report:\n", classification_report(y_test, y_pred))
    print("\nConfusion Matrix:\n", confusion_matrix(y_test, y_pred))

    print("Saving model and vectorizer...")
    joblib.dump(rf_classifier, 'model.pkl')
    joblib.dump(vectorizer, 'vectorizer.pkl')
    print("Training complete! Saved model.pkl and vectorizer.pkl")

if __name__ == '__main__':
    train_model()
