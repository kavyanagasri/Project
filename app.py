
import os
from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from models import db, User, UserRole, Document, Conversation, Message, AIAgent, UsageLog

app = Flask(__name__)

# Configurations
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///docintel.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY'] = os.environ.get('JWT_SECRET', 'super-secret-dev-key')

# Initialize Extensions
db.init_app(app)
jwt = JWTManager(app)
CORS(app)

# Create Database tables (Simulated for dev)
with app.app_context():
    db.create_all()

# --- Auth APIs ---

@app.route('/api/auth/register', methods=['POST'])
def register():
    data = request.json
    if User.query.filter_by(email=data['email']).first():
        return jsonify({"msg": "User already exists"}), 400
    
    hashed_pw = generate_password_hash(data['password'])
    new_user = User(
        name=data['name'],
        email=data['email'],
        password_hash=hashed_pw,
        role=UserRole[data.get('role', 'USER')]
    )
    db.session.add(new_user)
    db.session.commit()
    return jsonify({"msg": "User created successfully"}), 201

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.json
    user = User.query.filter_by(email=data['email']).first()
    if not user or not check_password_hash(user.password_hash, data['password']):
        return jsonify({"msg": "Bad email or password"}), 401
    
    access_token = create_access_token(identity=str(user.id))
    return jsonify(access_token=access_token, user={
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "role": user.role.value
    }), 200

# --- Document Management APIs ---

@app.route('/api/documents', methods=['GET'])
@jwt_required()
def get_documents():
    user_id = get_jwt_identity()
    docs = Document.query.filter_by(user_id=user_id).all()
    return jsonify([{
        "id": d.id,
        "filename": d.filename,
        "title": d.title,
        "status": d.status,
        "uploadDate": d.upload_date.isoformat(),
        "fileType": d.file_type
    } for d in docs]), 200

@app.route('/api/documents/upload', methods=['POST'])
@jwt_required()
def upload_document():
    user_id = get_jwt_identity()
    # In a real app, handle file storage here
    data = request.json # Simulating text upload for demo
    new_doc = Document(
        user_id=user_id,
        filename=data['filename'],
        title=data['title'],
        content=data.get('content', ''),
        file_type=data.get('type', 'txt'),
        status="completed"
    )
    db.session.add(new_doc)
    db.session.commit()
    return jsonify({"msg": "Document uploaded and indexed", "id": new_doc.id}), 201

# --- Chat & RAG APIs ---

@app.route('/api/chat/conversations', methods=['GET'])
@jwt_required()
def get_conversations():
    user_id = get_jwt_identity()
    convs = Conversation.query.filter_by(user_id=user_id).all()
    return jsonify([{
        "id": c.id,
        "title": c.title,
        "lastMessageAt": c.last_message_at.isoformat()
    } for c in convs]), 200

@app.route('/api/chat/conversations/<int:id>/message', methods=['POST'])
@jwt_required()
def send_message(id):
    user_id = get_jwt_identity()
    data = request.json
    
    # Save user message
    user_msg = Message(conversation_id=id, role="user", content=data['content'])
    db.session.add(user_msg)
    
    # Simulate AI Response logic (The frontend geminiService would normally be called)
    # Here we just log the action and return a placeholder
    ai_msg = Message(
        conversation_id=id, 
        role="model", 
        content="This is a backend-processed response to: " + data['content']
    )
    db.session.add(ai_msg)
    db.session.commit()
    
    return jsonify({"role": "model", "content": ai_msg.content}), 200

# --- Analytics APIs ---

@app.route('/api/analytics/usage', methods=['GET'])
@jwt_required()
def get_usage():
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    return jsonify({
        "tokensUsed": user.tokens_used,
        "tokenQuota": user.token_quota,
        "usageHistory": [
            {"day": "Mon", "tokens": 1200},
            {"day": "Tue", "tokens": 2100}
        ]
    }), 200

if __name__ == '__main__':
    app.run(debug=True, port=5000)
