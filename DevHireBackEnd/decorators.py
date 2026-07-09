from flask import request, make_response, jsonify
import jwt
from functools import wraps
from globals import blacklist, SECRET_KEY

def jwt_required(func):
    @wraps(func)
    def jwt_required_wrapper(*args, **kwargs):
        if request.method == 'OPTIONS':
            return func(*args, **kwargs)
            
        token = request.headers.get('x-access-token')
        if not token:
            return make_response(jsonify({"message": "Token is missing"}), 401)
        try:
            jwt.decode(token, SECRET_KEY, algorithms=['HS256'])
        except:
            return make_response(jsonify({"message": "Invalid token"}), 401)
        
        if blacklist.find_one({'token': token}):
            return make_response(jsonify({"message": "Token has been cancelled"}), 401)
        return func(*args, **kwargs)
    return jwt_required_wrapper