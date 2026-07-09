from flask import Blueprint, request, make_response, jsonify
import jwt
import datetime
from globals import jobs, SECRET_KEY 
from decorators import jwt_required 

user_bp = Blueprint('user_bp', __name__)

@user_bp.route('/apply/<string:job_id>', methods=['POST'])
@jwt_required
def apply(job_id):
    """
    Application Processing: Submits an application for a specific job.
    """
    token = request.headers.get('x-access-token')
    user = jwt.decode(token, SECRET_KEY, algorithms=['HS256'])['user']
    data = request.json or {}
    
    # Update application array in the job document 
    application = {
        "user_id": user,
        "name": data.get("name", "Unknown Member"),
        "email": data.get("email", ""),
        "portfolio": data.get("portfolio", ""),
        "coverLetter": data.get("coverLetter", ""),
        "status": "Pending",
        "applied_at": datetime.datetime.now(datetime.UTC)
    }
    
    result = jobs.update_one({"job_id": job_id}, {"$push": {"applications": application}})
    if result.matched_count:
        return make_response(jsonify({"message": f"Application submitted for {job_id}."}), 200)
    return make_response(jsonify({"Error": "Job listing not found."}), 404)

@user_bp.route('/alerts', methods=['GET'])
@jwt_required
def alerts():
    """
    User Alerts: View currently active job listings
    """
    # Filtering for 'Open' status listings
    open_roles = list(jobs.find({"status": "Open"}, {"_id": 0, "applications": 0}))
    return make_response(jsonify({"personalized_alerts": open_roles}), 200)

@user_bp.route('/my-applications', methods=['GET', 'OPTIONS'])
@jwt_required
def get_user_applications():
    if request.method == 'OPTIONS':
        return make_response('', 200)
    
    token = request.headers.get('x-access-token')
    user_id = jwt.decode(token, SECRET_KEY, algorithms=['HS256'])['user']

    # Find jobs where the user has applied
    user_apps = []
    jobs_applied = jobs.find({"applications.user_id": user_id})
    
    for job in jobs_applied:
        # Extract the specific application for this user
        for app in job.get('applications', []):
            if app['user_id'] == user_id:
                user_apps.append({
                    "job_id": job['job_id'],
                    "job_title": job['title'],
                    "applied_at": app['applied_at'],
                    "status": app['status']
                })
    
    return make_response(jsonify(user_apps), 200)