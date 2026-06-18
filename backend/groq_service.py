import os
import json
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

client = Groq(
    api_key=os.environ.get("GROQ_API_KEY"),
)

MODEL = "llama-3.3-70b-versatile"

def analyze_article_with_groq(text: str):
    prompt = f"""
    You are an expert fact-checker and media analyst. Analyze the following news article.
    You must respond ONLY with a valid JSON object. Do not include markdown formatting or extra text.

    Article text:
    {text[:4000]}

    Provide a JSON response with the following exact keys:
    "explanation": A 2-3 sentence explanation of why this appears credible or fake.
    "summary": A concise 2-paragraph summary.
    "manipulative": boolean (true/false if it uses emotional manipulation)
    "clickbait": boolean (true/false)
    "unsupported_claims": boolean (true/false)
    "political_bias": string ("LOW", "MEDIUM", "HIGH")
    "sensationalism": string ("LOW", "MEDIUM", "HIGH")
    "propaganda": string ("LOW", "MEDIUM", "HIGH")
    "clickbait_probability": integer (0-100)
    "tone": object with keys "Neutral", "Fear", "Anger", "Excitement", "Sadness", "Manipulation" containing integers 0-100.
    "suspicious_sentences": list of strings (up to 3 most suspicious/extraordinary claims, or empty list if none)
    "sources": list of strings (names of 3 trusted sources to verify this topic, e.g., "Reuters", "BBC")
    "groq_confidence": integer (0-100 representing how confident you are in your analysis)
    "prediction": string ("REAL" or "FAKE" based on your logical analysis)
    """

    try:
        chat_completion = client.chat.completions.create(
            messages=[
                {
                    "role": "user",
                    "content": prompt,
                }
            ],
            model=MODEL,
            temperature=0.2,
            response_format={"type": "json_object"}
        )
        
        response_text = chat_completion.choices[0].message.content
        return json.loads(response_text)
    except Exception as e:
        print(f"Groq API Error: {e}")
        return None
