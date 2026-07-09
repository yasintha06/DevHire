from flask import Blueprint, request, make_response, jsonify
from globals import jobs

public_bp = Blueprint('public_bp', __name__)

@public_bp.route('/jobs', methods=['GET'])
def get_guest_jobs():
    """
    Guest View: Publicly accessible listing of roles.
    """
    public_list = []
    # Projecting specific fields for guest viewing 
    for job in jobs.find({}, {"applications": 0}): 
        job['_id'] = str(job['_id'])
        public_list.append(job)
    return make_response(jsonify(public_list), 200)

@public_bp.route('/search', methods=['GET'])
def search_jobs():
    loc = request.args.get('location', '')
    tag = request.args.get('tag', '')
    query = {}

    if loc: 
        query["location"] = {"$regex": loc, "$options": "i"} # Case-insensitive
    if tag: 
        query["tags"] = {"$regex": tag, "$options": "i"}     # Matches plural 'tags' in seed_data

    results = []
    # Filter out sensitive fields for guests
    for job in jobs.find(query, {"applications": 0}):
        job['_id'] = str(job['_id'])
        results.append(job)
        
    return make_response(jsonify(results), 200)

@public_bp.route('/jobs/<string:job_id>', methods=['GET'])
def get_job_by_id(job_id):
    """
    Guest View: Fetch detailed information for a single job listing.
    """
    job = jobs.find_one({"job_id": job_id}, {"applications": 0})
    if job:
        job['_id'] = str(job['_id'])
        return make_response(jsonify(job), 200)
    return make_response(jsonify({"error": "Job not found"}), 404)

from datetime import datetime
@public_bp.route('/apply/<string:job_id>', methods=['POST'])
def apply_as_guest(job_id):
    data = request.json
    email = data.get('email')
    
    if not email:
        return make_response(jsonify({"error": "Email is required"}), 400)

    application = {
        "user_id": email, # Use email as unique ID for guests
        "name": data.get('name'),
        "email": email,
        "portfolio": data.get('portfolio'),
        "cover_letter": data.get('cover_letter'),
        "status": "Pending",
        "applied_at": datetime.utcnow()
    }

    result = jobs.update_one(
        {"job_id": job_id},
        {"$push": {"applications": application}}
    )

    if result.modified_count:
        return make_response(jsonify({"message": "Application submitted successfully!"}), 201)
    return make_response(jsonify({"error": "Failed to apply"}), 500)

@public_bp.route('/my-applications/<string:email>', methods=['GET'])
def get_guest_applications(email):
    results = []
    # Find all jobs where this email has applied
    cursor = jobs.find({"applications.email": email})
    for job in cursor:
        for app in job.get('applications', []):
            if app.get('email') == email:
                results.append({
                    "job_id": job['job_id'],
                    "job_title": job['title'],
                    "status": app.get('status', 'Pending'),
                    "applied_at": app.get('applied_at')
                })
    return make_response(jsonify(results), 200)