import jwt
import datetime
from globals import users, blacklist, SECRET_KEY
from decorators import jwt_required
from flask import Blueprint, make_response, jsonify, request
import bcrypt

# Initialization of the Authentication Blueprint
auth_bp = Blueprint('auth_bp', __name__)


#REGISTER
@auth_bp.route('/register', methods=['POST'])
def register():
    """
    User Registration: Processes form data to create new accounts.
    Includes validation to prevent duplicate usernames in the DevHireDB.
    """
    # Extracting credentials from the form submission
    username = request.form.get('username')
    password = request.form.get('password')
    
    if not username or not password:
        return make_response(jsonify({"message": "Critical: Username and password are required."}), 400)

    # Data Integrity: Verify that the identity is unique
    if users.find_one({"username": username}):
        return make_response(jsonify({"message": "Conflict: This username is already registered."}), 409)

    # Security: Password hashing via bcrypt for secure storage
    hashed_password = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
    
    is_admin = request.form.get('admin', 'false').lower() == 'true'
    
    # SECURITY: Verify admin secret code before granting admin privileges
    if is_admin:
        admin_secret = request.form.get('admin_secret', '')
        ADMIN_SECRET_CODE = "DEVHIRE2025"  # In production, store this in env vars
        if admin_secret != ADMIN_SECRET_CODE:
            return make_response(jsonify({"message": "Unauthorised: Invalid admin verification code."}), 403)

    new_user = {
        "username": username,
        "password": hashed_password,
        "admin": is_admin
    }
    
    users.insert_one(new_user)
    return make_response(jsonify({"message": f"Success: User {username} registered."}), 201)


#LOGIN
@auth_bp.route('/login', methods=['GET'])
def login():
    """
    Identity Verification: Authenticates users and issues a session JWT.
    """
    auth_credentials = request.authorization 
    
    if auth_credentials:
        user_record = users.find_one({"username": auth_credentials.username})
        
        # Cross-referencing provided password with stored cryptographic hash
        if user_record and bcrypt.checkpw(bytes(auth_credentials.password, 'UTF-8'), user_record['password']):
            
            # Generate session token with a 30-minute validity period
            session_token = jwt.encode({
                'user': auth_credentials.username,
                'admin': user_record.get('admin', False),
                'exp': datetime.datetime.now(datetime.UTC) + datetime.timedelta(hours=8)
            }, SECRET_KEY, algorithm='HS256')
            
            return make_response(jsonify({
                'token': session_token,
                'username': user_record.get('username'),
                'role': 'admin' if user_record.get('admin', False) else 'user'
            }), 200)
    
    return make_response(jsonify({'message': 'Invalid credentials. Access denied.'}), 401)

@auth_bp.route('/logout', methods=['GET'])
@jwt_required
def logout():
    """
    Session Termination: Blacklists the current token to prevent reus.
    """
    active_token = request.headers.get('x-access-token')
    blacklist.insert_one({"token": active_token, "terminated_at": datetime.datetime.now(datetime.UTC)})
    return make_response(jsonify({"message": "Success: Session terminated."}), 200)