from app import db
from datetime import datetime

class User(db.Model):
    __tablename__ = 'users'
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(128), nullable=False)
    is_admin = db.Column(db.Boolean, default=False)
    is_head = db.Column(db.Boolean, default=False) 
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    pincode = db.Column(db.String(6), nullable=False)
    role = db.Column(db.String(50), default="citizen", nullable=False)
    position = db.Column(db.String(100), nullable=False)  
    civic_score=db.Column(db.Integer,default=0)
    aadhar=db.Column(db.String(12),nullable=False)
    phone=db.Column(db.String(20),nullable=False)
    issues = db.relationship('Issue', backref='creator', lazy=True)

    def to_dict(self):
        return dict(
            id=self.id,
            username=self.username,
            email=self.email,
            is_admin=self.is_admin,
            is_head=self.is_head,
            pincode=self.pincode,
            role=self.role,
            position=self.position,
            created_at=self.created_at.strftime("%Y-%m-%d")  if self.created_at else None ,# better for JSON
            civic_score=self.civic_score,
            phone=self.phone,
        )


issue_assignees = db.Table(
    'issue_assignees',
    db.Column('issue_id', db.Integer, db.ForeignKey('issues.id'), primary_key=True),
    db.Column('user_id', db.Integer, db.ForeignKey('users.id'), primary_key=True)
)

class Issue(db.Model):
    __tablename__ = 'issues'
    id = db.Column(db.Integer, primary_key=True)
    issue_id = db.Column(db.String(50), unique=True, nullable=False)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=True)
    priority=db.Column(db.String(10),nullable=False)
    static_priority_score=db.Column(db.Integer,nullable=False)
    status = db.Column(db.String(50), default='open')
    latitude = db.Column(db.Float, nullable=False)
    longitude = db.Column(db.Float, nullable=False)
    image_url = db.Column(db.String(255), nullable=False)
    created_by_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    category = db.Column(db.String(300),nullable=False)
    assigned_to = db.relationship(
        'User',
        secondary='issue_assignees',
        backref=db.backref('assigned_issues', lazy='dynamic'),
        lazy='dynamic'
    )
    is_flagged = db.Column(db.Boolean, default=False)

    def to_dict(self):
        return dict(
            id=self.id,
            issue_id=self.issue_id,
            title=self.title,
            description=self.description,
            status=self.status,
            priority=self.priority,
            static_priority_score=self.static_priority_score,
            latitude=self.latitude,
            longitude=self.longitude,
            created_by_id=self.created_by_id,
            image_url=self.image_url,
            created_at=self.created_at.isoformat(),
            category=self.category,
            assigned_to=[user.to_dict() for user in self.assigned_to],
        )

class Comment(db.Model):
    __tablename__ = 'comments'
    id = db.Column(db.Integer, primary_key=True)
    issue_id = db.Column(db.Integer, db.ForeignKey('issues.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)
    content = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    issue = db.relationship('Issue', backref='comments')
    user = db.relationship('User', backref='comments')

    def to_dict(self):
        return dict(id=self.id, issue_id=self.issue_id, user_id=self.user_id, content=self.content, created_at=self.created_at.isoformat())

class Flag(db.Model):
    __tablename__ = "flags"
    id = db.Column(db.Integer, primary_key=True)
    issue_id = db.Column(db.Integer, db.ForeignKey("issues.id"), nullable=False)
    flag_type = db.Column(db.String(50), nullable=False)  # e.g. 'false', 'abusive', 'improper'
    notes = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    reported_by_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)

    reported_by=db.relationship('User', backref='flags_reported')
    issue = db.relationship("Issue", backref=db.backref("flags", lazy="dynamic"))