from flask import Blueprint, request, jsonify, current_app, send_from_directory,redirect
from .. import db
from ..models.models import User, Issue, Comment,Flag
from ..storage import save_issue_image
from werkzeug.security import generate_password_hash, check_password_hash
from werkzeug.utils import secure_filename
from datetime import datetime,timedelta
from flask_mail import Mail, Message
from geopy.geocoders import Nominatim
import os
import tempfile
import requests
import re
from random import randint

bp = Blueprint('api', __name__)
mail = Mail()

UPLOAD_FOLDER = os.path.join(os.getcwd(),'uploads')
otp_store = {}


def is_near_school_or_hospital(lat, lng, radius_m=500):
    """Query OpenStreetMap Overpass API for schools or hospitals near (lat, lng)."""
    overpass_url = "https://overpass-api.de/api/interpreter"
    query = f"""
    [out:json];
    (
      node["amenity"="school"](around:{radius_m},{lat},{lng});
      node["amenity"="hospital"](around:{radius_m},{lat},{lng});
      way["amenity"="school"](around:{radius_m},{lat},{lng});
      way["amenity"="hospital"](around:{radius_m},{lat},{lng});
    );
    out center 1;
    """
    try:
        r = requests.get(overpass_url, params={"data": query}, timeout=10)
        if r.status_code == 200:
            data = r.json()
            return len(data.get("elements", [])) > 0
    except Exception as e:
        print("Overpass error:", e)
    return False

def age_score_cal(created_at):
    try:
        created_date = datetime.fromisoformat(created_at)
        days_open = max((datetime.now() - created_date).days, 0)
    except Exception:
        days_open = 0
    age_score = min(60, days_open * 2)
    return age_score

def priority_update(issue):
    age_scrore=age_score_cal(issue)
    static_priority_score=issue.get("priority_score_static")
    priority=issue.get("priority")
    new_priority=score_to_priority(static_priority_score+age_scrore)
    if priority!=new_priority:
        issue.set("priority",new_priority)

def score_to_priority(score):
    if score >= 70:
        return "high"
    elif score >= 40:
        return "medium"
    else:
        return "low"

def rule_based_score(issue):
    base_severity = {
        "damaged road issues": 60,
        "illegal parking issues":50,
        "fallen trees":50,
        "damaged electric wires and poles":50,
        "pothole issues":40,
        "water logging": 40,
        "broken street lights": 35,
        "littering/garbage on public places": 30,
        "other": 25,
        "vandalism issues":20,
    }

    issue_type = issue["type"]
    near_school_or_hospital = is_near_school_or_hospital(issue["latitude"],issue["logitude"])
    base=0
    print(issue_type)
    for i_type in issue_type.split(","):
         base += base_severity.get(i_type.strip().lower(), base_severity["other"])
    extra = 0
    if near_school_or_hospital:
        extra += 10
    print("base:",base,"schl:",extra)
    total = base + extra
    return min(total, 100)

def compute_priority_score(issue):
    rule_score = rule_based_score(issue)

    ml_conf = issue["confidence"]*10
    if(not ml_conf):
        ml_conf=0
    print("ml",ml_conf)
    final_score=min(100,rule_score+int(ml_conf))

    return final_score


def calculate_civic_score(user_id: int) -> int:
        total_issues = Issue.query.filter_by(created_by_id=user_id).count()

        resolved_issues = Issue.query.filter_by(
            created_by_id=user_id,
            status='resolved'
        ).count()

        thirty_days_ago = datetime.utcnow() - timedelta(days=30)
        recent_issues = Issue.query.filter(
            Issue.created_by_id == user_id,
            Issue.created_at >= thirty_days_ago
        ).count()

        base = 10 * total_issues
        resolved_bonus = 20 * resolved_issues
        recent_bonus = 5 * recent_issues

        raw_score = base + resolved_bonus + recent_bonus
        civic_score = max(0, min(1000, raw_score))
        user = User.query.get(user_id)
        if not user:
            return None
        user.civic_score = civic_score
        db.session.commit()

def calculate_community_rank(user_id: int) -> int:
   
    all_users = User.query.order_by(
        User.civic_score.desc(),
        User.created_at.asc()
    ).all()

    ranks = {user.id: idx + 1 for idx, user in enumerate(all_users)}

    return ranks.get(user_id, None)

# SINGIN
@bp.route('/users', methods=['POST'])
def create_user():
    data = request.get_json() or {}
    print(data)
    if data.get('role').lower() == 'head_authority':
        data['role']='authority'
        is_head=True
    else:
        is_head=False
    if not data.get('username') or not data.get('email') or not data.get('password') or not data.get('phone') or not data.get('aadhar') or not data.get('pincode'):
        return jsonify({'error': 'input fields are required to be filled'}), 400
    if User.query.filter_by(email=data['email']).first() :
        return jsonify({'error': 'Email already registered'}), 400
    if User.query.filter_by(phone=data['phone']).first() :
        return jsonify({'error': 'Phone number already registered'}), 400
    if User.query.filter_by(aadhar=data['aadhar']).first() :
        return jsonify({'error': 'Aadhar already registered'}), 400

    email_pattern = r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
    if not re.match(email_pattern, data["email"]):
        return jsonify({"error": "Invalid email format"}), 400

    if not re.fullmatch(r"\d{12}", data["aadhar"]):
        return jsonify({"error": "Aadhaar must be a 12-digit numeric value"}), 400

    if not re.fullmatch(r"^[1-9][0-9]{5}$", data["pincode"]):
        return jsonify({"error": "Invalid Indian pincode (must be 6 digits and not start with 0)"}), 400

    if not re.fullmatch(r"^[6-9]\d{9}$", data["phone"]):
        return jsonify({"error": "Invalid phone number (must be a valid 10-digit Indian mobile number)"}), 400
    hashed_pw = generate_password_hash(data['password'], method='pbkdf2:sha256')
   
    if data.get('role').lower() == 'authority':
        is_admin=True
        position=data['position'] 
        if position not in ["Municipality Authority","MRO","Traffic Inspector","Electric Line Inspector","Head Authority"]:
            return jsonify({'error': 'Invalid position'}), 400
    else:
        is_admin=False
        position='user'
    user = User(username=data['username'], email=data['email'], password_hash=hashed_pw,is_admin=is_admin,position=position,phone=data['phone'],aadhar=data['aadhar'],pincode=data['pincode'],role=data['role'],is_head=is_head)
    db.session.add(user)
    db.session.commit()
    return jsonify(user.to_dict()), 201

#LOGIN
@bp.route('/users/login', methods=['POST'])
def login_user():
    print("got it")
    data = request.get_json() or {}

    if not data.get('email') or not data.get('password'):
        return jsonify({'error': 'Email and password required'}), 400

    user = User.query.filter_by(email=data['email']).first()

    if not user:
        return jsonify({'error': 'User not found'}), 404

    if not check_password_hash(user.password_hash, data['password']):
        return jsonify({'error': 'Invalid credentials'}), 401
    
    role=data.get("role")
    
    if (user.is_admin and role=="authority") or (not(user.is_admin) and role!="authority"):
        return jsonify(user.to_dict()), 200
    return jsonify({'error': 'Invalid Login page'}), 401

#ML PREDICT
@bp.route('/issues/predict', methods=['POST'])
def predict_issue_from_image():
    file = request.files.get('image')

    if not file:
        return jsonify({'error': 'No image uploaded'}), 400
    if not (file.mimetype or "").lower().startswith("image/"):
        return jsonify({'error': 'Only image uploads are accepted.'}), 400

    extension = os.path.splitext(secure_filename(file.filename or "upload.jpg"))[1] or ".jpg"
    temp_file = tempfile.NamedTemporaryFile(prefix="civic-predict-", suffix=extension, delete=False)
    image_path = temp_file.name
    temp_file.close()

    try:
        file.save(image_path)
        from ..ml.predict import analyze_issue_image
        result = analyze_issue_image(image_path)
        return jsonify(result), 200
    except ModuleNotFoundError as exc:
        current_app.logger.warning("ML inference dependencies are unavailable: %s", exc)
        return jsonify({'error': 'Image prediction is temporarily unavailable on this deployment.'}), 503
    except Exception:
        current_app.logger.exception("Image prediction failed")
        return jsonify({'error': 'Image prediction failed.'}), 500
    finally:
        if os.path.exists(image_path):
            os.remove(image_path)


#CITIZEN DASH BOARD
@bp.route('/issues/<string:user_id>', methods=['GET'])
def list_issues(user_id):
    issues = Issue.query.filter_by(created_by_id=user_id).order_by(Issue.created_at.desc()).all()
    issues_dict=[i.to_dict() for i in issues]
    for issue_dict in issues_dict:
        issue_dict["assigned_to"]=""
        try:
            issue_dict['address']="lat: "+str(issue_dict['latitude'])+", long: "+ str(issue_dict['longitude'])
        except (Exception) as e:
            print("issue:",issue_dict["id"],"error",e)

    return jsonify(issues_dict)


#CITIZEN : REPORT ISSUE
@bp.route('/issues', methods=['POST'])
def create_issue():
    title = request.form.get('title')
    description = request.form.get('description')
    created_by_id = request.form.get('created_by_id')
    category=request.form.get('category')
    location=request.form.get('location')
    confidence=request.form.get('confidence')
    [latitude,longitude]=location.strip().split(",")
    if not(title and description and created_by_id and category and location):
        return jsonify('All fields need to be filled'),400

    image_url = None
    image = request.files.get('image')
    if not image:
        return jsonify('All fields need to be filled'),400
    
    pincode = None
    try:
        geolocator = Nominatim(user_agent="civic_issue_locator")
        location_data = geolocator.reverse((latitude, longitude), language='en')
        if location_data and 'postcode' in location_data.raw['address']:
            pincode = location_data.raw['address']['postcode']
        else:
            print("Pincode NOT found from geocoding")
    except Exception as e:
        print("Error in reverse geocoding:", e)

    if not pincode:
        return jsonify({'error': 'Unable to determine pincode from location'}), 400

    try:
        image_url = save_issue_image(image)
    except ValueError as exc:
        return jsonify({'error': str(exc)}), 400
    except Exception:
        current_app.logger.exception("Issue image upload failed")
        return jsonify({'error': 'Unable to store the issue image. Please try again.'}), 503

    department_map = {
        "road": "MRO",
        "pothole": "MRO",
        "electric": "Electric Line Inspector",
        "light": "Electric Line Inspector",
        "garbage": "Municipality Authority",
        "litter": "Municipality Authority",
        "tree": "Municipality Authority",
        "illegal parking": "Traffic Inspector",
        "traffic": "Traffic Inspector",
        "vandalism": "Municipality Authority",
        "water": "Municipality Authority",
    }

    assigned_departments = []
    cat_lower = category.lower()
    for keyword, dept in department_map.items():
        if keyword in cat_lower:
            assigned_departments.append(dept)
    
    assigned_authority_users = []
    print(pincode,assigned_departments)
    if assigned_departments:
        for assigned_department in assigned_departments:
            assigned_authority_data = (
                User.query.filter_by(is_admin=True, position=assigned_department, pincode=pincode)
                .first()
            )
            if assigned_authority_data:
                assigned_authority_users.append(assigned_authority_data)

    issue_id = f"ISS-{int(datetime.utcnow().timestamp() * 1000)}"
    issue_dict={
        "type":category,
        "latitude":float(latitude),
        "logitude":float(longitude),
        "confidence":float(confidence),
    }
    static_priority_score=compute_priority_score(issue_dict)
    age_score=age_score_cal(datetime.now())
    priority=score_to_priority(static_priority_score+age_score)
    new_issue = Issue(
        issue_id=issue_id,
        title=title,
        description=description,
        image_url=image_url,
        created_by_id=created_by_id,
        static_priority_score=static_priority_score,
        priority=priority,
        assigned_to=assigned_authority_users,
        latitude=float(latitude) if latitude else None,
        longitude=float(longitude) if longitude else None,
        category=category,
        status='open'
    )

    db.session.add(new_issue)
    db.session.commit()

    calculate_civic_score(created_by_id)

    return jsonify({
        'message': 'Issue created successfully',
        'issue_id': new_issue.issue_id,
        'title': new_issue.title,
        'image_url': new_issue.image_url,
        'created_at': new_issue.created_at.isoformat()
    }), 201

#TRACK ISSUE
@bp.route('/track/issues/<string:issue_id>', methods=['GET'])
def get_issue(issue_id):
    issue = Issue.query.filter_by(issue_id=issue_id).first()
    if not issue:
        return jsonify({'error': 'Issue not found'}), 404
    issue_dict=issue.to_dict()
    try:
            geolocator = Nominatim(user_agent="civic_issue_app")
            location_obj = geolocator.reverse((issue_dict['latitude'], issue_dict['longitude']), language='en')
            if location_obj and location_obj.address:
                issue_dict['address'] = location_obj.address
    except (Exception) as e:
            print("issue:",issue_dict["id"],"error",e)
    Comments = Comment.query.with_entities(Comment.content, Comment.created_at).filter_by(issue_id=issue_dict["id"]).all()
    assigned_to=[]
    for assigned in issue_dict['assigned_to']:
        assigned_to_dict=assigned
        assigned_to.append(assigned_to_dict["username"])
        issue_dict["comments"] = [
        {"content": c.content, "date": c.created_at.strftime("%Y-%m-%d")}
        for c in Comments
        ]
    issue_dict["assigned_to"]=assigned_to
    print(issue_dict)
    return jsonify(issue_dict), 200

#AUTHORITY : UPDATE ISSUE STATUS
@bp.route('/issues/<string:issue_id>', methods=['PUT'])
def update_issue(issue_id):
    issue = Issue.query.filter_by(issue_id=issue_id).first()
    if not issue:
        return jsonify({'error': 'Issue not found'}), 404
    data = request.get_json() or {}
    print(data)
    allowed_fields = {c.name for c in Issue.__table__.columns if c.name not in ('id', 'issue_id')}

    if data and data['status'] and data['status'].strip()=='resolved':
        calculate_civic_score(issue.created_by_id)

    for key, value in data.items():
        if key in allowed_fields:
            setattr(issue, key, value)

    db.session.commit()
    return jsonify(issue.to_dict()), 200

#AUTHORITY : DELETE ISSUE
@bp.route('/issues/<string:issue_id>', methods=['DELETE'])
def delete_issue(issue_id):
    issue = Issue.query.filter_by(issue_id=issue_id).first()
    if not issue:
        return jsonify({'error': 'Issue not found'}), 404

    db.session.delete(issue)
    db.session.commit()
    return jsonify({'result': 'deleted'}), 200

#AUTHORITY DASHBOARD
@bp.route('/authority/issues/<string:user_id>', methods=['GET'])
def fetch_issues(user_id):
    user=User.query.filter_by(id=user_id).first()
    if not user:
        return jsonify({"error": "User not found"}), 404
    if user.is_head:
        issues=Issue.query.all()
    else:
      issues = Issue.query.filter(Issue.assigned_to.any(id=user_id)).all()
    issues_dict=[i.to_dict() for i in issues]
    for issue_dict in issues_dict:
        try:
            issue_dict['address'] = f"lat:{issue_dict['latitude']},long:{issue_dict['longitude']}"
            issue_dict["assigned_to"]=""
        except (Exception) as e:
            print("issue:",issue_dict["id"],"error",e)

    return jsonify(issues_dict)

#HEAD AUTHORITY REPORTS ON ISSUES
@bp.route('/headAuthority/reports', methods=['GET','OPTIONS'])
def head_fetch_issues():
        issues=Issue.query.filter_by(is_flagged=True).all()
        issues_dict=[i.to_dict() for i in issues]
        for issue_dict in issues_dict:
            flag=Flag.query.filter_by(issue_id=issue_dict['id']).first()
            user=User.query.filter_by(id=flag.reported_by_id).first()
            user_dict=user.to_dict()
            issue_dict['created_by']=user_dict['username']
            issue_dict["handling_id"]=user_dict["id"]
            issue_dict['flag_type']=flag.flag_type
            issue_dict['notes']=flag.notes
            if issue_dict['assigned_to']:
                issue_dict['assigned_to']=[x['username'] for x in issue_dict["assigned_to"]]
            try:
                issue_dict['address'] = f"lat:{issue_dict['latitude']},long:{issue_dict['longitude']}"
            except (Exception) as e:
                print("issue:",issue_dict["id"],"error",e)

        print(issues_dict)
        return jsonify({'issues':issues_dict})

@bp.route('/authorities', methods=['GET','OPTIONS'])
def authorities():
    authorities=User.query.filter_by(is_admin=1).all()
    send=[]
    for authority in authorities:
        send.append(authority.to_dict())
    return jsonify({'data':send})

#HEAD AUTHORITY REPORTS ACTION
@bp.route('/<string:issue_id>/action', methods=['POST'])
def issue_action(issue_id):
    data = request.get_json() or {}
    if not data:
        return jsonify({'error': 'Missing request body'}), 400

    action = (data.get("action") or "").strip().lower()
    if action not in {"accept", "reject", "reassign"}:
        return jsonify({'error': 'action must be one of accept/reject/reassign'}), 400

    issue = Issue.query.filter_by(issue_id=issue_id).first()
    if not issue:
        return jsonify({'error': 'Issue not found'}), 404

    try:
        def _delete_flags_for_issue(issue_obj):
            flags = Flag.query.filter_by(issue_id=issue_obj.id).all()
            for f in flags:
                db.session.delete(f)
            issue.is_flagged = False
            issue.status = "open"

        if action == "accept":
            reporter = User.query.get(issue.created_by_id) if issue.created_by_id else None
            if reporter:
                try:
                    reporter.civic_score = (reporter.civic_score - 40)
                except Exception:
                    reporter.civic_score = 0

            _delete_flags_for_issue(issue)
            db.session.delete(issue)
            db.session.commit()
            return jsonify({
                "message": "Issue accepted and removed. Reporter penalized.",
            }), 200

        elif action == "reject":
            _delete_flags_for_issue(issue)
            issue.is_flagged = False
            issue.status = "open"
            db.session.commit()
            return jsonify({
                "message": "Flag rejected. Flags removed and issue reopened.",
                "issue_id": issue.issue_id,
                "status": issue.status,
            }), 200

        elif action == "reassign":
            reassigned_to_id = data.get("reassigned_to_id")
            pres_id=data.get("present_id")
            if not reassigned_to_id or not pres_id:
                return jsonify({"error": "reassigned_to_id is required for reassign action"}), 400

            new_assignee = User.query.get(reassigned_to_id)
            if not new_assignee:
                return jsonify({"error": "Assignee user not found"}), 404

            # (Optional) Check that new assignee is an authority/admin
            # if not new_assignee.is_admin:
            #     return jsonify({"error": "Assignee is not an authority"}), 400

            _delete_flags_for_issue(issue)
            user=User.query.get(pres_id)
            if user in issue.assigned_to.all():  
                issue.assigned_to.remove(user)
            issue.assigned_to.append(new_assignee)

            db.session.commit()
            return jsonify({
                "message": "Issue reassigned and flags cleared.",
                "assigned_to_id": reassigned_to_id
            }), 200

    except Exception as e:
        db.session.rollback()
        current_app.logger.exception("Error processing issue action")
        return jsonify({"error": "Internal server error", "details": str(e)}), 500

@bp.route("/issues/<string:issue_id>/flag", methods=["POST","OPTIONS"])
def flag_issue(issue_id):
    if(request.method=="OPTIONS"):
        return jsonify({}),200

    data = request.get_json() or {}
    flag_type = data.get("flag_type")
    user_id=data.get("flagged_by_id")
    notes = data.get("notes", "")
    if not flag_type or not user_id:
        return jsonify({"error": "Invalid user id or flag type"}), 400
    allowed = {"false", "abusive", "improper"}
    if flag_type not in allowed:
        return jsonify({"error": f"flag_type must be one of {allowed}"}), 400

    issue = Issue.query.filter_by(issue_id=issue_id).first()
    if not issue:
        return jsonify({"error": "Issue not found"}), 404

    flag = Flag(
        issue_id=issue.id,
        flag_type=flag_type,
        notes=notes[:2000] if notes else None,
        reported_by_id=user_id    )
    db.session.add(flag)

    issue.is_flagged = True
    issue.status = "flagged"

    # # optional automated logic:
    # reporter = User.query.get(issue.created_by_id)
    # if reporter and flag_type == "false":
    #     # penalize reporter civic score (example: subtract 10)
    #     # ensure civic_score doesn't go below 0
    #     try:
    #         penalty = 10
    #         reporter.civic_score = max(0, (reporter.civic_score or 0) - penalty)
    #     except Exception:
    #         # if field missing or None, set to 0
    #         reporter.civic_score = 0

    # if reporter and flag_type == "abusive":
    #     # harsher penalty
    #     reporter.civic_score = max(0, (reporter.civic_score or 0) - 25)

    db.session.commit()

    response = {
        "message": "Issue flagged successfully",
        "flag": {
            "id": flag.id,
            "flag_type": flag.flag_type,
            "notes": flag.notes,
            "created_at": flag.created_at.isoformat(),
        },
        "issue": {
            "issue_id": issue.issue_id,
            "is_flagged": issue.is_flagged
        }
    }
    # if reporter:
    #     response["reporter"] = {
    #         "id": reporter.id,
    #         "username": reporter.username,
    #         "civic_score": reporter.civic_score
    #     }

    # optional: enqueue notification to reporter / admins (left as TODO)
    return jsonify(response), 200

@bp.route('users/<int:user_id>/profile', methods=['GET'])
def get_user_stats(user_id):
    user = User.query.get(user_id)
    if not user:
        return jsonify({"error": "User not found"}), 404
    
    total_issues = Issue.query.filter_by(created_by_id=user_id).count()
    resolved_issues = Issue.query.filter_by(created_by_id=user_id, status='resolved').count()

    community_rank = calculate_community_rank(user_id)

    achievements = [
        {
            "title": "First Report",
            "description": "Submitted your first civic issue",
            "earned": total_issues >= 1
        },
        {
            "title": "Active Citizen",
            "description": "Reported over 5 issues",
            "earned": total_issues >= 5
        },
        {
            "title": "Resolver",
            "description": "Got 3 or more issues resolved",
            "earned": resolved_issues >= 3
        }
    ]

    sent={
        "achievements": achievements,
        "stats": {
            "issuesReported": total_issues,
            "issuesResolved": resolved_issues,
            "communityRank": community_rank,
            "joinDate": user.created_at.strftime("%Y-%m-%d"),
        },
        "user":user.to_dict(),
    }
    print(sent)
    return jsonify(sent), 200


@bp.route('users/<int:user_id>/profile', methods=['PUT'])
def update_profile(user_id):
    user = User.query.get(user_id)
    if not user:
        return jsonify({"error": "User not found"}), 404

    data = request.json

    if "username" in data:
        user.username = data["username"]

    if "phone" in data:
        if not re.fullmatch(r"^[6-9]\d{9}$", data["phone"]):
            return jsonify({"error": "Invalid phone number (must be a valid 10-digit Indian mobile number)"}), 400
        user.phone = data["phone"]

    if "pincode" in data:  
        if not re.fullmatch(r"^[1-9][0-9]{5}$", data["pincode"]):
            return jsonify({"error": "Invalid Indian pincode (must be 6 digits and not start with 0)"}), 400
        user.pincode = data["pincode"]

    db.session.commit()

    return jsonify({
        "message": "Profile updated successfully",
    }), 200


@bp.route('/issues/<string:issue_id>/comments', methods=['POST'])
def add_comment(issue_id):
    issue = Issue.query.filter_by(issue_id=issue_id).first()
    if not issue:
        return jsonify({'error': 'Issue not found'}), 404

    data = request.get_json() or {}
    print(data)
    content = data.get('content')
    if not content:
        return jsonify({'error': 'content required'}), 400

    comment = Comment(issue_id=issue.id, user_id=data.get('user_id'), content=content)
    db.session.add(comment)
    db.session.commit()
    return jsonify(comment.to_dict()), 201

@bp.route('/uploads/<string:filename>',methods=['GET'])
def serve_uploaded_file(filename):
    if filename.startswith("/uploads/"):
        filename = filename.split("uploads/")[1]

    file_path = os.path.join(UPLOAD_FOLDER, filename)

    if not os.path.exists(file_path):
        print("error")
        return jsonify({"error": f"File '{filename}' not found"}), 404

    return send_from_directory(UPLOAD_FOLDER, filename)

@bp.route('/heatMap',methods=["GET"])
def heat_map():
    cos=Issue.query.all()
    if not cos:
        return jsonify([]), 200
    res=[]
    for co in cos:
        new={}
        new['lat']=co.latitude
        new['lng']=co.longitude
        res.append(new)
    return jsonify(res),200
        

# CIVIC ASSISTANT
@bp.route('/chatbot', methods=['POST'])
def civic_chatbot():
    """Rule-based civic help and permission-checked issue status lookup."""
    data = request.get_json(silent=True) or {}
    message = (data.get("message") or "").strip()
    if not message:
        return jsonify({"reply": "Please type a question so I can help.", "awaiting_tracking": False}), 400

    text = message.lower()
    user_id = data.get("user_id")
    user = User.query.get(user_id) if user_id is not None else None

    # An issue ID can be entered directly, or requested through a tracking question.
    issue_match = re.search(r"ISS-[0-9]+", message, re.IGNORECASE)
    wants_tracking = bool(issue_match) or bool(data.get("awaiting_tracking")) or any(
        phrase in text for phrase in ("track issue", "track my issue", "issue status",
                                      "check my issue", "status of my complaint",
                                      "track complaint", "complaint status")
    )

    if wants_tracking:
        if not user:
            return jsonify({
                "reply": "Please log in first. Then share your issue ID (it looks like ISS- followed by numbers), and I can check its status.",
                "awaiting_tracking": True
            }), 200

        if not issue_match:
            return jsonify({
                "reply": "Please enter your issue ID (it looks like ISS- followed by numbers). You can find it in My Issues.",
                "awaiting_tracking": True
            }), 200

        issue_id = issue_match.group(0).upper()
        issue = Issue.query.filter_by(issue_id=issue_id).first()
        if not issue:
            return jsonify({"reply": "I couldn't find that issue ID. Please check it and try again.", "awaiting_tracking": True}), 200

        is_reporter = issue.created_by_id == user.id
        is_assigned_authority = user.is_admin and issue.assigned_to.filter_by(id=user.id).first() is not None
        if not (is_reporter or is_assigned_authority or user.is_head):
            return jsonify({"reply": "I can't show that issue because it isn't linked to your account.", "awaiting_tracking": False}), 200

        assignees = issue.assigned_to.all()
        assigned_names = ", ".join(person.username for person in assignees) or "Not assigned yet"
        created = issue.created_at.strftime("%d %b %Y") if issue.created_at else "Unknown"
        return jsonify({
            "reply": (
                f"I found {issue.issue_id}: {issue.title}. Status: {issue.status}. "
                f"Priority: {issue.priority}. Category: {issue.category}. "
                f"Assigned to: {assigned_names}. Reported on: {created}."
            ),
            "awaiting_tracking": False,
            "last_tracking_id": issue.issue_id
        }), 200

    if any(word in text for word in ("hello", "hi", "hey", "good morning", "good evening")):
        reply = "Hello! I can explain how Civic Issue Resolve works, help you report a civic problem, or check an issue using its ID."
    elif any(word in text for word in ("report", "submit", "raise", "new complaint")):
        reply = "To report a problem, log in as a citizen, open Report Issue, add a clear photo and location, review the detected category, enter the description, and submit. You can follow the issue in My Issues."
    elif any(word in text for word in ("track", "status", "complaint", "issue id")):
        if not user:
            reply = "Please log in first. Then ask me to track an issue and provide its issue ID."
        else:
            reply = "I can check an issue for you. Please enter its issue ID (it looks like ISS- followed by numbers)."
        return jsonify({"reply": reply, "awaiting_tracking": True}), 200
    elif any(word in text for word in ("priority", "urgent", "high priority")):
        reply = "Issues are assigned a priority using their category, severity, image-detection confidence, and nearby sensitive locations. Authorities can review and update issue status."
    elif any(word in text for word in ("authority", "assigned", "department", "who handles")):
        reply = "Issues are routed by category: road damage and potholes to the MRO; street lights and electrical issues to the Electric Line Inspector; garbage, trees, water and vandalism to the Municipality Authority; and traffic or illegal parking to the Traffic Inspector. Assignment also depends on the issue location's pincode."
    elif any(word in text for word in ("resolved", "close", "completed")):
        reply = "When an authority marks an issue as resolved, its updated status should appear in the citizen's My Issues view."
    elif any(word in text for word in ("comment", "reply", "discussion")):
        reply = "Open an issue from My Issues or the authority dashboard to view its discussion. Use the comments area to add an update."
    elif any(word in text for word in ("help", "what can you do", "features")):
        reply = "I can explain reporting, department assignment, priorities, comments and issue tracking. For a live status check, ask me to track an issue and provide its issue ID."
    else:
        reply = "I can help with reporting a civic issue, department assignment, priority, comments, or tracking. Try asking 'How do I report an issue?' or 'Track my issue'."

    return jsonify({"reply": reply, "awaiting_tracking": False}), 200

@bp.route('/health', methods=['GET'])
def health():
    return jsonify({'status':'ok'})
