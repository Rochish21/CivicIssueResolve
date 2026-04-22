import pickle
from flask import Flask, request, jsonify, session
from flask_cors import CORS
import re
import numpy as np
import requests


ALLOWED_ORIGINS = [
    "http://localhost:8080",
    "http://127.0.0.1:8080",
    "http://localhost:5173",
    "http://127.0.0.1:5173"
]

app = Flask(__name__)
app.secret_key = "supersecretkey" 
CORS(app, supports_credentials=True, resources={r"/chatbot": {"origins": ALLOWED_ORIGINS}})

try:
    clf = pickle.load(open("chatbot_model.pkl", "rb"))
    vectorizer = pickle.load(open("vectorizer.pkl", "rb"))
except Exception as e:
    print("Failed to load chatbot model/vectorizer:", e)
    clf = None
    vectorizer = None

@app.route("/chatbot", methods=["POST"])
def chatbot():
    if request.method=="OPTIONS":
         return jsonify({}),200
    data = request.json
    print(f"data recives:{data}")
    msg = data.get("message", "").strip()
    TRACK_ID_REGEX = r"ISS[- ]?(\d+)"
    session["user"]=data.get("user")
    session["awaiting_tracking_id"]=False
    session["last_tracking_id"]=None
    session["last_intent"]=None
    redirect=None
    reply=None
    if not msg:
        return jsonify({"reply": "Please type something."})
    
    X_test = vectorizer.transform([msg])
    intent = clf.predict(X_test)[0]
    prob = np.max(clf.predict_proba(X_test))
    session["last_intent"]=data.get("last_intent",None)
    session["last_tracking_id"]=data.get("last_tracking_id",None)
    print(prob)
    if "last_intent" in session:
        if ( prob < 0.3 or intent == session["last_intent"]):
            intent2_clf = pickle.load(open("chatbot_model2.pkl", "rb"))
            intent2_vectorizer = pickle.load(open("vectorizer2.pkl", "rb"))
            X2 = intent2_vectorizer.transform([msg])
            intent2 = intent2_clf.predict(X2)[0]
            probs2 = intent2_clf.predict_proba(X2)[0]
            conf_intent2 = probs2.max()
            print(conf_intent2)
            if conf_intent2>0.5:
                if session["last_intent"]=="civic_score":
                    if intent2=="regarding_civic_score_enquiry":
                        reply="Civic score is calculated using formula \n score = 10 * Total Issues Reported + 20 * Total Resolved Issues From Reported Ones + 5 * Recently Repoerted Issues - 40 * Flagged Issues/Issues That are Taken Down.(recent within 30 days).\n There are no discrepancies in your civic score. If any issue appears, please be patient — it’ll be reviewed and fixed soon!"
                if session["last_intent"]=="track_status":
                    session["last_tracking_id"]=data.get("last_tracking_id",None)
                    if session["last_tracking_id"]:
                            tracking_id=session["last_tracking_id"]
                            res = requests.get(
                                f"http://localhost:5000/api/track/issues/{session['last_tracking_id']}",
                                timeout=5
                            )

                            if res.status_code == 200:
                                issue = res.json() 
                                if intent2 == "regarding_priority":
                                    priority = issue.get("priority", "not specified")
                                    reply = f"The priority of complaint {tracking_id} is: {priority}.\nThe priority level is assigned considering the location of the issue, its severity, and the department managing its resolution."

                                elif intent2 == "regarding_address":
                                    address = issue.get("address") or issue.get("location", "not specified")
                                    reply = f"The address/location for complaint {tracking_id} is: {address}."

                                elif intent2 == "status":
                                    status = issue.get("status", "unknown")
                                    status=str(status).lower()
                                    reply = f"The current status of complaint {tracking_id} is: {status}.\n"
                                    if(status=="open"):
                                        reply+="The report hasn’t reached the authority yet, but we’ll do our best to speed up the process!"
                                    elif(status=="pending review"):
                                        reply+="The report is currently under review by the concerned authority. Resolution work will commence shortly."
                                    elif(status=="in progress"):
                                        reply+=" Please hang tight — the authorities are working on it, and the issue will be resolved shortly."
                                    elif(status=="resolved"):
                                        reply+="We are pleased to inform you that your issue has been successfully resolved."
                                    elif(status=="flagged"):
                                        reply+="Oops! It looks like your report has been flagged for review. The head authority will check it and make a decision soon."
                                    
                                    

                                elif intent2 == "assignment":
                                    assigned_to = issue.get("assigned_to") or issue.get("assigned_officer", "not assigned yet")
                                    reply = f"Complaint {tracking_id} is currently assigned to: {assigned_to}."

                                elif intent2 == "resolve_time":
                                        status = issue.get("status", "unknown")
                                        status=str(status).lower()
                                        if(status=="resolved"):
                                            reply=f"We are pleased to inform you that your issue with id {tracking_id} has been successfully resolved."
                                        if(status=="flagged"):
                                            reply=f"Issue with id {tracking_id} is flagged it might take little time than expected:("
                                        else:
                                            reply = (
                                                "Most issues are resolved within 3–5 working days, depending on their priority and complexity. We’re sorry for any delay and appreciate your patience."
                                            )
                            else:
                                reply = (
                                    f"I tried to fetch details for complaint {tracking_id}, but the tracking service "
                                    f"returned an error (HTTP {res.status_code}). Please try again later."
                                )

                if session["last_intent"]=="signup_login":
                    if intent2=="regarding_login":
                        reply="Every field in signup page is important and needs filing."

                if session["last_intent"]=="profile":
                    if intent2=="regarding_profile_editing":
                        reply="The profile can be edited by selecting the Edit option in the top-right corner. Please note that certain fields are restricted and cannot be changed."
                if reply:
                    redirect=None
                    return jsonify({"reply": reply,"redirect":redirect,"awaiting_tracking":session["awaiting_tracking_id"],"last_intent":session["last_intent"],"last_tracking_id":session["last_tracking_id"]})
            
            

    if "awaiting_tracking" in data:
        match = re.search(TRACK_ID_REGEX, msg,re.IGNORECASE)
        if match:
            tracking_id = match.group(1)
            session["last_tracking_id"] = f"ISS-{tracking_id}"
            session["last_intent"]="track_status"
            return jsonify({"reply": f"Redirecting you to the status page for complaint/order ID: ISS-{tracking_id}","redirect":f'/track-issue?id=ISS-{tracking_id}',"awaiting_tracking":False,"last_intent":"track_status","last_tracking_id":f"ISS-{tracking_id}"})
        else:
            reply= "For teacking a issue you need to provide me the tracking ID?"
            session["awaiting_tracking_id"] = True

    if prob < 0.25:
        session["last_intent"]=None
        return jsonify({"reply": "I'm not sure I understood. I can help with reporting issues, tracking, profile, or civic score."})
    
    session["last_intent"]=str(intent)

    if intent == "civic_score":
        if "user" in session and session["user"]:
            if session["user"]['role']=='authority':
                reply="civic score system does'nt apply for you"
            else:
                username = session["user"]['name']
                score = session["user"]['civicScore']  
                reply = f"Hi {username},Your civic score is {score}."
        else:
            reply = "You need to log in first to check your civic score."

    elif intent == "report_issue":
        if "user" in session and session["user"]:
            reply = "I can assist you with that. Can you describe the situation for me and provide photos?" \
            "\nRedirecting to Report Issue page."
            redirect='/report-issue'
        else:
            reply = "You need to log in first to report an issue."

    elif intent == "track_status":
        match = re.search(TRACK_ID_REGEX, msg,re.IGNORECASE)
        if match:
            tracking_id = match.group(1)
            session["last_tracking_id"] = f"ISS-{tracking_id}"
            reply = f"Redirecting you to the status page for complaint/order ID: ISS-{tracking_id}"
            redirect=f'/track-issue?id=ISS-{tracking_id}'
        else:
            session["awaiting_tracking_id"] = True
            reply = "I can assist you with that. Can you provide me the tracking ID?"

    elif intent == "about":
        reply = "This system is for reporting and resolving civic issues. Built by students at BMSIT."
        "\nRedirecting to about"
        redirect="/about"

    elif intent == "profile":
        if "user" in session and session["user"]:
            reply = "You can view or update your details on the Profile page." 
            "\nRedirecting to Profile page."
            redirect="/profile"
        else:
            reply = "You need to log in first!"

    elif intent == "signup_login":
        reply = "To create an account or log in, use the Signup or Login page at the top right corner." 
        "\nRedirecting to Signup page."
        redirect="/signup"

    elif intent == "help":
        reply = "I can guide you about reporting issues, tracking, profile, signup/login, and civic score."

    elif intent == "greeting":
        reply = "Hello! 👋 How can I help you improve your surroundings today?"

    elif not reply:
        reply = "Sorry, I can only help with site-related queries."

    print(f"data sent:{session}")
    return jsonify({"reply": reply,"redirect":redirect,"awaiting_tracking":session["awaiting_tracking_id"],"last_intent":session["last_intent"],"last_tracking_id":session["last_tracking_id"]})

if __name__ == "__main__":
    app.run(debug=True,port=8000)

