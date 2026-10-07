import os
from pymongo import MongoClient

# Security key for JWT authentication
SECRET_KEY = os.environ.get('SECRET_KEY', 'dev-only-change-me')

# MongoDB connection and database setup
client = MongoClient("mongodb://localhost:27017/")
db = client.DevHireDB

# Database Collections
jobs = db.jobs           # Job listings
users = db.users         # User accounts
blacklist = db.blacklist # Logged out tokens