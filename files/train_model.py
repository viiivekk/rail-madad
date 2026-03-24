#!/usr/bin/env python3
"""
Rail Madad AI — Model Training Script
Run: python train_model.py

Trains TF-IDF + Multinomial Naive Bayes pipeline and saves to model.pkl
"""
import os
import pickle
import json
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline
from sklearn.model_selection import cross_val_score
from sklearn.metrics import classification_report
import numpy as np

TRAINING_DATA = {
    "texts": [
        # Cleaning (20 samples)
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
        "Coach smells terrible due to lack of cleaning",
        "Food waste on seat not cleaned by staff",
        "Foul smell from toilet compartment",
        "Dirty windows and walls inside coach",
        "No cleaning staff visible in entire train",
        "Vomit on the floor not cleaned since hours",
        "Pantry area is unhygienic and dirty",
        "Cockroaches seen in coach due to dirt",
        "Cleaning trolley not passing through coach",
        "Toilet seat broken and unhygienic",

        # Electrical (20 samples)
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
        "AC making loud noise but no cooling",
        "Short circuit smell from electrical panel",
        "USB charging port not working near window seat",
        "Reading light broken in sleeper class",
        "Overhead light flickering continuously",
        "AC temperature not adjustable in first class",
        "Fan blades making dangerous noise",
        "Electric heater not working in winter",
        "Corridor lights completely off creating darkness",
        "Plug point giving electric shock, dangerous",

        # Security (20 samples)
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
        "Pickpocket stole wallet in crowded station",
        "Group of boys intimidating solo traveler",
        "Passenger found with suspicious bag",
        "Sexual harassment reported in ladies coach",
        "Intoxicated persons creating disturbance",
        "Luggage forcibly taken by unknown person",
        "Threatening calls received about bomb on train",
        "Ticket-less passengers refusing to leave coach",
        "Assaulted by co-passenger, need police help",
        "Robbery attempt on night train, no security",

        # Staff Behavior (20 samples)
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
        "Station master ignored my complaint completely",
        "Ticket inspector asked for bribe for no reason",
        "Coolie demanded excessive charges and argued",
        "Staff member was disrespectful to woman passenger",
        "Food vendor gave expired food and misbehaved",
        "RPF staff was rude and unprofessional",
        "Conductor refused to allot reserved seat",
        "Staff smoking in restricted area near passengers",
        "TTE allotted berth to someone else despite booking",
        "Staff denied helping disabled passenger board train",

        # Amenities (20 samples)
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
        "No RO water available in entire train",
        "Berth ladder broken, cannot climb to upper berth",
        "Curtain missing from window berth",
        "No vegetarian food available in pantry car",
        "Charging point insufficient for all passengers",
        "No soap or hand wash in bathroom",
        "Broken seat armrest in executive class",
        "No catering service despite booking meal",
        "Insufficient seating in waiting area",
        "CCTV camera not working at platform",

        # Other (20 samples)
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
        "Train diverted without prior notification",
        "Wrong coach attached to train",
        "Platform number changed without announcement",
        "Ticket machine at station not working",
        "Lost and found desk not responding",
        "Senior citizen quota not honored",
        "Train cancelled without SMS notification",
        "Unreserved coach is dangerously overcrowded",
        "Baby food not available on long journey train",
        "No announcement about connection train delays",
    ],
    "categories": (
        ["Cleaning"] * 20 +
        ["Electrical"] * 20 +
        ["Security"] * 20 +
        ["Staff Behavior"] * 20 +
        ["Amenities"] * 20 +
        ["Other"] * 20
    ),
}


def train_and_evaluate():
    print("=" * 60)
    print("🚆 Rail Madad AI — Model Training")
    print("=" * 60)

    texts = TRAINING_DATA["texts"]
    labels = TRAINING_DATA["categories"]

    print(f"\n📊 Dataset: {len(texts)} samples, {len(set(labels))} categories")
    for cat in sorted(set(labels)):
        count = labels.count(cat)
        print(f"   {cat}: {count} samples")

    # Build pipeline
    pipeline = Pipeline([
        ("tfidf", TfidfVectorizer(
            ngram_range=(1, 2),
            max_features=5000,
            stop_words="english",
            min_df=1,
        )),
        ("clf", MultinomialNB(alpha=0.5)),
    ])

    # Cross-validation
    print("\n🔄 Running 5-fold cross-validation...")
    cv_scores = cross_val_score(pipeline, texts, labels, cv=5, scoring="accuracy")
    print(f"   CV Accuracy: {cv_scores.mean():.3f} ± {cv_scores.std():.3f}")
    print(f"   Individual folds: {[f'{s:.3f}' for s in cv_scores]}")

    # Train on full dataset
    print("\n🏋️  Training on full dataset...")
    pipeline.fit(texts, labels)

    # Classification report on training data
    predictions = pipeline.predict(texts)
    print("\n📈 Training Classification Report:")
    print(classification_report(labels, predictions))

    # Test with sample complaints
    print("🧪 Sample Predictions:")
    test_cases = [
        "The coach toilet is extremely dirty with no cleaning done",
        "AC not working, fan also broken, very hot",
        "Someone stole my luggage, feeling unsafe",
        "TTE was rude and demanded extra money",
        "No drinking water available for 4 hours",
        "Train delayed by 2 hours with no announcement",
    ]
    for text in test_cases:
        cat = pipeline.predict([text])[0]
        proba = pipeline.predict_proba([text])[0]
        confidence = max(proba)
        print(f"   [{cat}] ({confidence:.1%}) → {text[:55]}...")

    # Save model
    os.makedirs("app/ml", exist_ok=True)
    model_path = "app/ml/model.pkl"
    with open(model_path, "wb") as f:
        pickle.dump(pipeline, f)
    print(f"\n✅ Model saved to: {model_path}")

    # Save metadata
    metadata = {
        "model_type": "TF-IDF + Multinomial Naive Bayes",
        "categories": list(set(labels)),
        "training_samples": len(texts),
        "cv_accuracy_mean": float(cv_scores.mean()),
        "cv_accuracy_std": float(cv_scores.std()),
    }
    with open("app/ml/model_metadata.json", "w") as f:
        json.dump(metadata, f, indent=2)
    print(f"📄 Metadata saved to: app/ml/model_metadata.json")

    print("\n" + "=" * 60)
    print("✨ Training complete! Run the FastAPI server to use the model.")
    print("=" * 60)


if __name__ == "__main__":
    train_and_evaluate()
