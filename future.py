# def init_mail(app):
#     app.config['MAIL_SERVER'] = 'smtp.gmail.com'
#     app.config['MAIL_PORT'] = 587
#     app.config['MAIL_USE_TLS'] = True
#     app.config['MAIL_USERNAME'] = 'your_email@gmail.com'   
#     app.config['MAIL_PASSWORD'] = 'your_app_password'          
#     app.config['MAIL_DEFAULT_SENDER'] = 'your_email@gmail.com'
#     mail.init_app(app)

# @bp.route('/send-otp', methods=['POST'])
# def send_otp():
#     data = request.get_json() or {}
#     target = data.get("target")  
#     method = data.get("method") 

#     if not target or not method:
#         return jsonify({"error": "Target and method required"}), 400

#     otp = randint(100000, 999999)
#     otp_store[target] = {"otp": otp, "expires": datetime.now() + timedelta(minutes=5)}

#     if method == "email":
#         try:
#             msg = Message("Your Verification OTP", recipients=[target])
#             msg.body = f"Your OTP is {otp}. It will expire in 5 minutes."
#             mail.send(msg)
#             print(f"OTP {otp} sent to {target}")
#             return jsonify({"message": "OTP sent successfully"}), 200
#         except Exception as e:
#             print("Error sending OTP:", e)
#             return jsonify({"error": "Failed to send OTP"}), 500
#     else:

#         print(f"📱 Sent OTP {otp} to phone {target}")

#     return jsonify({"message": "OTP sent successfully"}), 200


# @bp.route('/verify-otp', methods=['POST'])
# def verify_otp():
#     data = request.get_json() or {}
#     target = data.get("target")
#     user_otp = data.get("otp")

#     if not target or not user_otp:
#         return jsonify({"error": "Missing target or OTP"}), 400

#     record = otp_store.get(target)
#     if not record:
#         return jsonify({"error": "OTP not found"}), 404

#     if datetime.now() > record["expires"]:
#         del otp_store[target]
#         return jsonify({"error": "OTP expired"}), 400

#     if str(record["otp"]) == str(user_otp):
#         del otp_store[target]
#         return jsonify({"message": "OTP verified successfully"}), 200

#     return jsonify({"error": "Invalid OTP"}), 400

