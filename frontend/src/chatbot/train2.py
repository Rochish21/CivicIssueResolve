import pickle
from flask import Flask, request, jsonify, session
from flask_cors import CORS
import re
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression

app = Flask(__name__)
app.secret_key = "supersecretkey"
CORS(app, supports_credentials=True)

training_sentences = [
    # ==== GREETING ====
    "hi", "hello", "hey", "good morning", "good evening",
    "hi there", "is anyone there", "yo", "hola", "hey bot",
    "what’s up", "sup", "how are you", "greetings", "good day",
    "long time no see", "hi assistant", "hello there",
    "hey how’s it going", "good afternoon", "howdy", "what’s going on",
    "hello friend", "hey assistant",

    # ==== REPORT ISSUE ====
    "I want to report a pothole",
    "There is garbage on my street",
    "How do I file a complaint",
    "Where can I submit an issue",
    "I need to report something",
    "Raise a complaint", "File an issue",
    "Report water leakage",
    "Complain about streetlight",
    "Submit garbage complaint",
    "How do I add a new complaint",
    "Where do I report civic problems",
    "I found a broken road",
    "Register a complaint about drainage",
    "How can I notify the authority",
    "File sanitation problem",
    "Send complaint report",
    "I need to raise an issue",
    "Start complaint registration",
    "Report damaged road",
    "Garbage collection not done",
    "There is sewage overflow",
    "Street light not working",
    "Potholes near my house",
    "How can I raise a civic complaint",
    "I want to report a civic issue",

    # ==== TRACK STATUS ====
    "Check complaint status",
    "Track my complaint",
    "Where is my issue update",
    "How do I check if my issue is fixed",
    "Track status of my complaint",
    "Complaint progress",
    "What is the update on my complaint",
    "Is my complaint resolved",
    "Check the current status",
    "Any update on my issue",
    "Track issue progress",
    "Show me my complaint details",
    "Where can I see the complaint report",
    "Status of my problem report",
    "Look up complaint ID",
    "Follow up complaint",
    "Check the resolution status",
    "Show complaint ISS-123",
    "Track issue number 45",
    "I want to see my report progress",
    "Update on complaint please",
    "Track complaint",

    # ==== ABOUT ====
    "What is this project about",
    "Tell me about this system",
    "Who built this website",
    "Give me project details",
    "What is the purpose of this app",
    "Explain the project",
    "What is this platform for",
    "Tell me why this site was made",
    "Who developed this app",
    "What’s the idea behind this project",
    "What does this system do",
    "Give me background info",
    "Tell me about your project synopsis",
    "Describe this project",
    "Who created this application",
    "Give a summary of this project",
    "Tell me the main objective of this system",

    # ==== PROFILE ====
    "Show my profile",
    "How can I update my details",
    "Where is my account information",
    "Change my profile details",
    "Edit my profile",
    "See my profile page",
    "Update my contact info",
    "Modify my personal details",
    "View my account",
    "Profile settings",
    "Check my profile information",
    "Show my personal info",
    "I want to change my email address",
    "How do I view my profile",

    # ==== SIGNUP / LOGIN ====
    "I want to create an account",
    "How do I sign up",
    "Login not working",
    "How can I log in",
    "Sign in problem",
    "Register new account",
    "How do I make an account",
    "Create new profile",
    "Having trouble signing in",
    "Forgot my password",
    "Cannot log into my account",
    "Signup page not loading",
    "Show me login page",
    "Help me with registration",
    "I need to sign in",
    "Sign up for new user",
    "I lost my login credentials",
    "Where can I register",

    # ==== CIVIC SCORE ====
    "What is my civic score",
    "Show me my points",
    "How many points do I have",
    "Tell me my civic score",
    "What’s my current score",
    "Do I have any rewards",
    "How many points have I earned",
    "Show my citizen points",
    "Civic score details",
    "Tell me my points balance",
    "Do I get points for complaints",
    "How much score do I have",
    "Am I a top reporter",
    "What is civic score",
    "Explain how civic score works",
    "How do I improve my civic score",
    "What happens if I report fake complaints",
    "Tell me about points system",
    "How is score calculated",
    "Do I get rewards for reporting",
    "What is the benefit of civic score",
    "Why is my score low",
    "How can I increase my score",
    "What reduces civic score",
    "Show me my civic score",
    "Explain citizen points",
    "How does ranking system work",
    "Where can I see my points history",

    # ==== HELP ====
    "Help me",
    "I need assistance",
    "What can you do",
    "Show me options",
    "How does this chatbot work",
    "Guide me",
    "Give me some instructions",
    "I don’t know what to do",
    "Explain available features",
    "What are the commands",
    "List things I can ask",
    "Tell me how to use this site",
    "How does this system work",
    "What are your capabilities",
    "Help section",
]

training_labels = [
    *["greeting"] * 24,
    *["report_issue"] * 26,
    *["track_status"] * 22,
    *["about"] * 17,
    *["profile"] * 14,
    *["signup_login"] * 18,
    *["civic_score"] * 28,
    *["help"] * 15
]


vectorizer = TfidfVectorizer(ngram_range=(1, 2), stop_words='english')
X = vectorizer.fit_transform(training_sentences)
clf = LogisticRegression(max_iter=1000)
clf.fit(X, training_labels)

pickle.dump(clf, open("chatbot_model.pkl", "wb"))
pickle.dump(vectorizer, open("vectorizer.pkl", "wb"))

