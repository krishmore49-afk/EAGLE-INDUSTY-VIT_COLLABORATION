
from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils import timezone

class User(AbstractUser):
    ROLE_CHOICES = (
        ("ADMIN", "Admin"),
        ("TRAINER", "Trainer"),
        ("TRAINEE", "Trainee"),
        ("CLIENT", "Client"),
    )
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default="TRAINEE")
    phone_number = models.CharField(max_length=15, blank=True, null=True)

    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"

class Course(models.Model):
    title = models.CharField(max_length=200)
    description = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.title

class Session(models.Model):
    SESSION_TYPES = (
        ("VIRTUAL", "Virtual"),
        ("CLASSROOM", "Classroom"),
        ("SELF_PACED", "Self-Paced"),
    )
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="sessions")
    trainer = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name="trainer_sessions")
    title = models.CharField(max_length=200)
    session_type = models.CharField(max_length=20, choices=SESSION_TYPES, default="VIRTUAL")
    start_time = models.DateTimeField()
    end_time = models.DateTimeField()
    meeting_link = models.URLField(blank=True, null=True)
    location = models.CharField(max_length=200, blank=True, null=True)
    trainees = models.ManyToManyField(User, related_name="enrolled_sessions", blank=True)
    is_completed = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.title} - {self.start_time.strftime('%Y-%m-%d %H:%M')}"

class Attendance(models.Model):
    session = models.ForeignKey(Session, on_delete=models.CASCADE, related_name="attendances")
    trainee = models.ForeignKey(User, on_delete=models.CASCADE, related_name="attendances")
    join_time = models.DateTimeField(null=True, blank=True)
    check_in_time = models.DateTimeField(null=True, blank=True)
    check_out_time = models.DateTimeField(null=True, blank=True)
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)
    status = models.BooleanField(default=False) # True for Present, False for Absent

    class Meta:
        unique_together = ("session", "trainee")

    def __str__(self):
        return f"{self.trainee.username} - {self.session.title} - {'Present' if self.status else 'Absent'}"

class Quiz(models.Model):
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="quizzes", null=True, blank=True)
    title = models.CharField(max_length=200)
    is_pre_assessment = models.BooleanField(default=False)
    questions = models.JSONField(default=list, blank=True) # Stores array of question objects

    def __str__(self):
        return self.title

class QuizResult(models.Model):
    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE, related_name="results")
    trainee = models.ForeignKey(User, on_delete=models.CASCADE, related_name="quiz_results")
    completed_at = models.DateTimeField(auto_now_add=True)
    score = models.FloatField()
    total_score = models.FloatField()
    passed = models.BooleanField(default=False)
    recommendations = models.TextField(blank=True, null=True)

    class Meta:
        unique_together = ("quiz", "trainee")

    def __str__(self):
        return f"{self.trainee.username} - {self.quiz.title} - {'Passed' if self.passed else 'Failed'}"

class Feedback(models.Model):
    session = models.ForeignKey(Session, on_delete=models.CASCADE, related_name="feedbacks")
    trainee = models.ForeignKey(User, on_delete=models.CASCADE, related_name="given_feedbacks")
    rating = models.IntegerField(choices=[(i, i) for i in range(1, 6)])
    comments = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Feedback for {self.session.title} by {self.trainee.username}"

class TrainerFeedback(models.Model):
    trainee = models.ForeignKey(User, on_delete=models.CASCADE, related_name="received_feedbacks")
    trainer = models.ForeignKey(User, on_delete=models.CASCADE, related_name="trainer_evaluations")
    session = models.ForeignKey(Session, on_delete=models.SET_NULL, null=True, blank=True)
    attendance_score = models.IntegerField(default=10) # Out of 10
    participation_score = models.IntegerField(default=10) # Out of 10
    understanding_score = models.IntegerField(default=10) # Out of 10
    comments = models.TextField()
    recommendations = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Eval for {self.trainee.username} by {self.trainer.username}"

