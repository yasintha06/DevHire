from flask import Blueprint, request, make_response, jsonify
from globals import jobs 
from decorators import jwt_required, jwt, SECRET_KEY
import datetime

admin_bp = Blueprint('admin_bp', __name__)

@admin_bp.route('/jobs', methods=['GET'])
@jwt_required
def get_admin_jobs():
    """
    Admin View: Full data retrieval for HR management insights.
    """
    all_jobs = []
    for job in jobs.find():
        job['_id'] = str(job['_id'])
        all_jobs.append(job)
    return make_response(jsonify(all_jobs), 200)


@admin_bp.route('/jobs', methods=['POST', 'OPTIONS'])
@jwt_required  # If you are using your custom decorator
def add_new_job_function(): # Change the name to something unique
    if request.method == 'OPTIONS':
        return make_response('', 200)
    data = request.get_json()
    if not data:
        return jsonify({"message": "No data"}), 400
        
    try:
        # Auto-generate a job ID if the frontend doesn't provide one
        provided_job_id = data.get("job_id", "")
        if not provided_job_id:
            import random
            provided_job_id = f"DEV-{random.randint(1000, 9999)}"

        new_vacancy = {
            "job_id": provided_job_id,
            "title": data.get("title", ""),
            "description": data.get("description", ""),
            "start_date": data.get("start_date", ""),
            "end_date": data.get("end_date", ""),
            "location": data.get("location"),
            "salary": data.get("salary", 0),
            "status": data.get("status", "Open"),
            "tags": data.get("tags", []),
            "applications": [],
            "recent_update": datetime.datetime.now()
        }
        jobs.insert_one(new_vacancy)
        # Remove the ObjectId before returning to frontend
        new_vacancy.pop('_id', None)
        return jsonify({"message": "Job Added Successfully", "job": new_vacancy}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    
@admin_bp.route('/jobs/<job_id>', methods=['PUT', 'OPTIONS'])
@jwt_required
def update_job(job_id):
    if request.method == 'OPTIONS':
        return make_response('', 200)
    data = request.get_json()
    
    # Define what fields are allowed to be updated
    updated_fields = {
        "title": data.get("title"),
        "description": data.get("description"),
        "start_date": data.get("start_date"),
        "end_date": data.get("end_date"),
        "location": data.get("location"),
        "salary": data.get("salary", 0),
        "status": data.get("status")
    }

    # Update the document where job_id matches
    result = jobs.update_one(
        {"job_id": job_id}, 
        {"$set": updated_fields}
    )

    if result.matched_count > 0:
        return jsonify({"message": "Update successful"}), 200
    else:
        return jsonify({"message": "Job not found"}), 404

@admin_bp.route('/jobs/<string:job_id>', methods=['DELETE', 'OPTIONS'])
@jwt_required
def delete_job(job_id):
    """
    Record Removal: Deletes a job listing from DevHireDB.
    """
    if request.method == 'OPTIONS':
        return make_response('', 200)
    result = jobs.delete_one({"job_id": job_id})
    if result.deleted_count:
        return make_response(jsonify({"message": "Job deleted."}), 200)
    return make_response(jsonify({"Error": "Job not found."}), 404)

@admin_bp.route('/jobs/analytics', methods=['GET'])
@jwt_required
def job_analytics():
    """
    Analytics: Utilizing MongoDB Aggregation Pipeline for salary trends.
    """
    pipeline = [
        {"$group": {
            "_id": {"$toLower": {"$trim": {"input": "$location"}}}, 
            "average_salary": {"$avg": "$salary"}
        }},
        {"$sort": {"average_salary": -1}}
    ]
    return make_response(jsonify(list(jobs.aggregate(pipeline))), 200)

@admin_bp.route('/applications/respond', methods=['POST', 'OPTIONS'])
@jwt_required
def respond_to_application():
    if request.method == 'OPTIONS':
        return make_response('', 200)
    
    data = request.get_json()
    job_id = data.get("job_id")
    user_id = data.get("user_id")
    new_status = data.get("status") # 'Accepted' or 'Rejected'

    if not all([job_id, user_id, new_status]):
        return jsonify({"message": "Missing required fields"}), 400

    # Update the status of the specific application in the applications array
    result = jobs.update_one(
        {"job_id": job_id, "applications.user_id": user_id},
        {"$set": {"applications.$.status": new_status}}
    )

    if result.modified_count > 0:
        return jsonify({"message": f"Application {new_status}"}), 200
    else:
        return jsonify({"message": "Application not found or status already set"}), 404