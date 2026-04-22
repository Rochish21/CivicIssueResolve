import pickle
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB

# Training data
training_sentences = [
    # === civic score enquiry ===
    "How is my civic score calculated",
    "On what basis do you give civic points",
    "What factors affect my civic score",
    "How do you decide my points",
    "Explain the formula for civic score",
    "Why is my score low, how do you calculate it",
    "How do you compute civic score",
    "What contributes to increasing civic score",
    "What reduces my points in the civic score",
    "Tell me how civic score works in detail",

    # === regarding priority ===
    "What is the priority of my complaint",
    "Is my issue marked as high priority",
    "How urgent is my complaint",
    "Is this a high priority case",
    "What priority level is my report",
    "Is my complaint considered low priority",
    "Tell me the priority of this issue",
    "Is my complaint critical or normal priority",
    "How important is my case in the system",
    "Is the priority of my report high or low",

    # === regarding address ===
    "What address did I give for this complaint",
    "Show me the location of my issue",
    "Which place is registered for this report",
    "What is the complaint address",
    "Where exactly is this issue recorded",
    "Tell me the location details of my complaint",
    "Which area did I mention in the report",
    "What address is stored for this ID",
    "Show the address linked with my complaint",
    "Which ward or area is this complaint for",

    # === status ===
    "What is the current status of my complaint",
    "Has my issue been resolved",
    "Is my complaint still pending",
    "Is my complaint in progress now",
    "Tell me the status of this issue",
    "Is there any update on my complaint",
    "Has any action been taken on my issue",
    "What stage is my complaint in",
    "Is my problem closed or still open",
    "Can you give me the latest status",

    # === assignment ===
    "Who is handling my complaint",
    "Which officer is assigned to this issue",
    "Who is in charge of my case",
    "Who is responsible for resolving this complaint",
    "Tell me the assigned authority for this issue",
    "Which department is working on my complaint",
    "Who has been assigned to fix this",
    "Is any officer assigned to my complaint",
    "Show me the person handling this report",
    "Which team is assigned to my issue",

    # === resolve_time ===
    "In how many days will it be resolved",
    "How long will it take to fix my complaint",
    "When will this issue be solved",
    "By when can I expect resolution",
    "What is the expected resolution time",
    "How much time does it usually take to resolve this",
    "When will my complaint be closed",
    "What is the ETA for resolving this issue",
    "Roughly how many days will it take to get fixed",
    "How long do such complaints normally take",

    # === regarding_login ===
    "I am not able to log in",
    "I am facing login issues",
    "I forgot my password, what should I do",
    "Why can't I access my account",
    "It says invalid credentials when I login",
    "I signed up but I can't login",
    "My login keeps failing",
    "Help me with the login problem",
    "I am stuck on the login page",
    "How do I reset my password",

    # === regarding profile editing ===
    "How can I edit my profile details",
    "Where can I update my personal information",
    "I want to change my phone number in profile",
    "How do I update my email in my account",
    "Can I edit my name in profile",
    "Where is the edit profile option",
    "I need to update my address in my profile",
    "How do I modify my profile information",
    "Can I change my contact details in profile",
    "Explain how to edit my profile page",

]


training_labels = [
    *["regarding_civic_score_enquiry"] * 10,
    *["regarding_priority"] * 10,
    *["regarding_address"] * 10,         
    *["status"] * 10,
    *["assignment"] * 10,
    *["resolve_time"] * 10,
    *["regarding_login"] * 10,
    *["regarding_profile_editing"] * 10,
]




vectorizer = CountVectorizer()
X_train = vectorizer.fit_transform(training_sentences)
clf = MultinomialNB()
clf.fit(X_train, training_labels)


with open("chatbot_model2.pkl", "wb") as f:
    pickle.dump(clf, f)

with open("vectorizer2.pkl", "wb") as f:
    pickle.dump(vectorizer, f)

print("Model and vectorizer saved!")
