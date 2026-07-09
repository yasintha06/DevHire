from flask import Flask

from Blueprints.auth.auth import auth_bp
from Blueprints.jobs.jobs_admin import admin_bp
from Blueprints.jobs.jobs_public import public_bp
from Blueprints.jobs.jobs_user import user_bp
from flask_cors import CORS

app = Flask(__name__)
CORS(app, resources={r"/*": {
    "origins": ["http://localhost:4200", "http://127.0.0.1:4200"],
    "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    "allow_headers": ["Content-Type", "x-access-token", "Authorization"]
}})

app.register_blueprint(auth_bp, url_prefix='/auth')
app.register_blueprint(public_bp, url_prefix='/guest')
app.register_blueprint(user_bp, url_prefix='/user')
app.register_blueprint(admin_bp, url_prefix='/admin')

if __name__ == '__main__':
    app.run(debug=True, port=5001, host='0.0.0.0')