"""
Rail Madad AI Engine
- TF-IDF Vectorizer + Multinomial Naive Bayes
- Classifies complaint category and priority
- Routes to correct department
"""
import os
import pickle
import logging
from typing import Tuple

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline

logger = logging.getLogger(__name__)

# ─── Department Routing Map ───────────────────────────────────────────────────
DEPARTMENT_MAP = {
    "Cleaning": "Housekeeping Staff",
    "Electrical": "Electrician",
    "Security": "RPF (Railway Protection Force)",
    "Staff Behavior": "HR & Vigilance",
    "Amenities": "Station Manager",
    "Other": "Customer Service",
}

# ─── Training Data ────────────────────────────────────────────────────────────
TRAINING_DATA = {
    "texts": [
        # Cleaning
        "The toilet in coach is very dirty and smells bad",
        "Garbage and waste lying on floor of compartment",
        "Coach B4 is filthy with food waste everywhere",
        "Washroom is not clean at all, pathetic hygiene",
        "Dustbins are overflowing in the compartment",
        "Platform is very dirty with litter everywhere",
        "No cleaning done in the coach since morning",
        "Urinals in bathroom are clogged and smelling",
        "The train floor has not been swept for hours",
        "Dirty bedsheets provided in AC compartment",

        # Electrical
        "AC is not working properly in our coach",
        "Fan in compartment S3 is not functioning",
        "Lights are not working in the bathroom",
        "Electric socket not working in berth area",
        "Air conditioning completely broken, very hot",
        "Charging point at seat number 34 is dead",
        "Emergency lights are not working in train",
        "Flickering lights causing inconvenience at night",
        "Power supply disrupted in entire coach B2",
        "No electricity in upper berth area, very hot",

        # Security
        "Suspicious person roaming in train without ticket",
        "Theft happened in my compartment, mobile stolen",
        "Feeling unsafe in the coach, nobody to help",
        "Chain snatching attempt at platform number 3",
        "Drunk person harassing passengers in S4",
        "No RPF personnel visible on train, feeling insecure",
        "Trespasser entered reserved coach without authorization",
        "Women feeling unsafe due to rowdy passengers",
        "Unauthorized vendors inside train compartment",
        "Fight broke out between passengers, no security",

        # Staff Behavior
        "TTE was very rude and used abusive language",
        "Ticket checker misbehaved with old lady passenger",
        "Station staff refused to help senior citizen",
        "Railway employee was sleeping on duty",
        "Catering staff gave wrong change and was rude",
        "Guard behaved improperly and demanded bribe",
        "Pantry car staff gave stale food with attitude",
        "TTE threatened passengers for no reason",
        "Staff at helpdesk was unhelpful and dismissive",
        "Railway employee was using phone while on duty",

        # Amenities
        "No water in the washroom for past 3 hours",
        "Blanket and pillow not provided in AC coach",
        "Pantry car is closed and no food available",
        "Wi-Fi not working on Rajdhani express",
        "No dustbin available in the coach",
        "Seat number 54 is broken and uncomfortable",
        "Window glass is broken in coach A2",
        "No newspaper service even after payment",
        "Bedroll not given despite booking premium class",
        "Drinking water dispenser empty for hours",

        # Other
        "Train is running 3 hours late with no announcement",
        "Wrong information given at inquiry counter",
        "Refund not processed after cancellation",
        "Online ticket booking website is not working",
        "PNR status not updating after ticket booking",
        "Luggage lost at station, nobody helping",
        "Delay in train departure with no reason given",
        "Overcrowding in general compartment",
        "No wheelchair available for disabled passenger",
        "Medical emergency on train, need assistance",
    ],
    "categories": (
        ["Cleaning"] * 10 +
        ["Electrical"] * 10 +
        ["Security"] * 10 +
        ["Staff Behavior"] * 10 +
        ["Amenities"] * 10 +
        ["Other"] * 10
    ),
}

PRIORITY_KEYWORDS = {
    "High": [
        "urgent", "emergency", "theft", "stolen", "fight", "assault", "unsafe",
        "harassment", "chain snatching", "suspicious", "drunk", "rowdy",
        "medical", "fire", "danger", "violence", "attack", "help", "threatened"
    ],
    "Medium": [
        "not working", "broken", "dirty", "rude", "misbehave", "delay", "no water",
        "ac not", "fan not", "lights not", "abusive", "refund", "problem", "issue"
    ],
}


class ComplaintAIEngine:
    def __init__(self, model_path: str = "app/ml/model.pkl"):
        self.model_path = model_path
        self.pipeline: Pipeline | None = None
        self._load_or_train()

    def _train(self) -> Pipeline:
        logger.info("Training AI classification model...")
        pipeline = Pipeline([
            ("tfidf", TfidfVectorizer(
                ngram_range=(1, 2),
                max_features=5000,
                stop_words="english",
                min_df=1,
            )),
            ("clf", MultinomialNB(alpha=0.5)),
        ])
        pipeline.fit(TRAINING_DATA["texts"], TRAINING_DATA["categories"])
        os.makedirs(os.path.dirname(self.model_path), exist_ok=True)
        with open(self.model_path, "wb") as f:
            pickle.dump(pipeline, f)
        logger.info(f"Model trained and saved to {self.model_path}")
        return pipeline

    def _load_or_train(self):
        if os.path.exists(self.model_path):
            try:
                with open(self.model_path, "rb") as f:
                    self.pipeline = pickle.load(f)
                logger.info("Model loaded from disk.")
                return
            except Exception as e:
                logger.warning(f"Failed to load model: {e}. Retraining...")
        self.pipeline = self._train()

    def classify(self, text: str) -> Tuple[str, str, str]:
        """
        Returns: (category, priority, department)
        """
        if not self.pipeline:
            raise RuntimeError("Model not loaded")

        # Predict category
        category = self.pipeline.predict([text])[0]

        # Predict priority using keyword heuristic
        text_lower = text.lower()
        priority = "Low"
        for p, keywords in PRIORITY_KEYWORDS.items():
            if any(kw in text_lower for kw in keywords):
                priority = p
                break

        # Boost priority for security issues
        if category == "Security":
            priority = "High"

        department = DEPARTMENT_MAP.get(category, "Customer Service")
        return category, priority, department

    def get_category_probabilities(self, text: str) -> dict:
        """Returns probability distribution across categories."""
        if not self.pipeline:
            raise RuntimeError("Model not loaded")
        probs = self.pipeline.predict_proba([text])[0]
        classes = self.pipeline.classes_
        return {cls: round(float(prob), 3) for cls, prob in zip(classes, probs)}


# Singleton instance
_engine_instance: ComplaintAIEngine | None = None


def get_ai_engine() -> ComplaintAIEngine:
    global _engine_instance
    if _engine_instance is None:
        _engine_instance = ComplaintAIEngine()
    return _engine_instance
