import random
from pymongo import MongoClient
from datetime import datetime, timedelta
import bcrypt
from faker import Faker

fake = Faker()

# Connect to your local MongoDB
client = MongoClient("mongodb://localhost:27017/")
db = client.DevHireDB
jobs_col = db.jobs

# Clear any old data to start fresh
jobs_col.delete_many({})
db.users.delete_many({}) # Clear users too for clean test

# Add default admin
admin_pw = "admin123"
hashed_pw = bcrypt.hashpw(admin_pw.encode('utf-8'), bcrypt.gensalt())
db.users.insert_one({
    "username": "admin",
    "password": hashed_pw,
    "admin": True
})
print("Default Admin Created: admin / admin123")

# Professional data lists
job_titles = [
    "Full Stack Developer", "Backend Engineer", "Cloud Architect", 
    "DevOps Specialist", "Frontend Developer", "Data Engineer", 
    "Security Analyst", "Machine Learning Engineer", "UI/UX Designer"
]
locations = ["Belfast", "London", "Dublin", "Remote", "Manchester", "Edinburgh"]
possible_tags = ["Python", "MongoDB", "Flask", "AWS", "Docker", "React", "Angular", "TypeScript", "Node.js"]

def seed_database():
    job_entries = []
    for i in range(100):
        # Create sub-documents for applications 
        apps = []
        for _ in range(random.randint(0, 4)):
            u_name = fake.user_name()
            apps.append({
                "user_id": u_name,
                "name": fake.name(),
                "email": f"{u_name}@example.com",
                "portfolio": "https://github.com/" + u_name,
                "coverLetter": fake.paragraph(nb_sentences=3),
                "status": random.choice(["Pending", "Interviewing", "Accepted", "Rejected"]),
                "applied_at": datetime.utcnow() - timedelta(days=random.randint(1, 30))
            })

        # Professional Description Generator
        title = random.choice(job_titles)
        tags = random.sample(possible_tags, k=3)
        loc = random.choice(locations)
        
        description_templates = [
            f"We are looking for a highly skilled {title} to join our engineering team in {loc}. You will be responsible for building scalable solutions using {tags[0]} and {tags[1]}. The ideal candidate has a strong background in {tags[2]} and is passionate about solving complex technical challenges.",
            f"Join our innovative startup as a {title}! You will play a key role in developing our core infrastructure with {tags[0]}. This position requires deep expertise in {tags[1]} and the ability to integrate with {tags[2]} workflows in a fast-paced environment.",
            f"Exciting opportunity for a {title} to lead major projects in {loc}. Working primarily with {tags[0]} and {tags[1]}, you will collaborate with cross-functional teams to deliver high-quality software. Experience with {tags[2]} is essential for this senior-level role.",
            f"Are you a {title} with a passion for {tags[0]}? We need you in {loc}! Your day-to-day will involve architecting systems using {tags[1]} and ensuring seamless delivery via {tags[2]}. Competitive salary and a remote-friendly culture included."
        ]

        # Define the job listing structure 
        start_date = datetime.utcnow() + timedelta(days=random.randint(5, 30))
        end_date = start_date + timedelta(days=random.randint(90, 365))
        job = {
            "job_id": f"DEV-{100 + i}",
            "title": title,
            "description": random.choice(description_templates),
            "start_date": start_date.strftime('%Y-%m-%d'),
            "end_date": end_date.strftime('%Y-%m-%d'),
            "location": loc,
            "salary": random.randint(35000, 95000), 
            "tags": tags,
            "status": random.choice(["Open", "Interviewing", "Closed"]),
            "applications": apps,
            "recent_update": datetime.utcnow()
        }
        job_entries.append(job)
    
    jobs_col.insert_many(job_entries)
    print(f"Successfully added {len(job_entries)} jobs to DevHireDB with unique titles!")

if __name__ == "__main__":
    seed_database()