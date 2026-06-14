
from rest_framework import viewsets
from rest_framework.decorators import action, api_view
from rest_framework.response import Response
from .models import User, Course, Session, Attendance, Quiz, QuizResult, Feedback, TrainerFeedback
from .serializers import (UserSerializer, CourseSerializer, SessionSerializer,
                          AttendanceSerializer, QuizSerializer, QuizResultSerializer, FeedbackSerializer, TrainerFeedbackSerializer)
from django.db.models import Count, Avg, F, Q
from django.utils import timezone
import datetime

@api_view(["GET"])
def admin_dashboard_data(request):
    trainers_qs = User.objects.filter(role="TRAINER")
    trainees_qs = User.objects.filter(role="TRAINEE")
    sessions_qs = Session.objects.all()

    now = timezone.now()

    # Build trainers data
    trainers = []
    for t in trainers_qs:
        sessions_count = sessions_qs.filter(trainer=t).count()
        feedbacks = Feedback.objects.filter(session__trainer=t)
        avg_rating = feedbacks.aggregate(Avg("rating"))["rating__avg"] or 4.5
        score = 85 + (avg_rating * 2)  # Simple calc
        
        trainers.append({
            "id": str(t.id),
            "name": f"{t.first_name} {t.last_name}".strip() or t.username,
            "score": int(score),
            "averageRating": round(avg_rating, 1),
            "performance": int(score + 5),
            "sessionsCount": sessions_count,
            "attendance": 95, # Mock attendance for trainer
            "expertise": ["General"]
        })

    # Build trainees data
    trainees = []
    for t in trainees_qs:
        trainees.append({
            "id": str(t.id),
            "name": f"{t.first_name} {t.last_name}".strip() or t.username,
            "score": 85, # Mock score
            "attendance": 90, # Mock attendance
        })

    # Build sessions data
    sessions = []
    for s in sessions_qs:
        if s.is_completed:
            status = "Completed"
        elif s.start_time <= now <= s.end_time:
            status = "Ongoing"
        else:
            status = "Scheduled"
            
        sessions.append({
            "id": str(s.id),
            "topic": s.title,
            "date": s.start_time.strftime("%Y-%m-%d"),
            "status": status,
            "attendancePercentage": 90, # Mock 
            "trainerId": str(s.trainer.id) if s.trainer else None
        })

    return Response({
        "trainers": trainers,
        "trainees": trainees,
        "sessions": sessions,
        "trainerPerformanceIndex": sum([t["score"] for t in trainers]) / max(len(trainers), 1),
        "gapAnalysis": [
            {"topic": "Fire Extinguisher Use", "score": 60, "department": "Operations"},
            {"topic": "Active Shooter Response", "score": 75, "department": "All"}
        ]
    })

class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer

class CourseViewSet(viewsets.ModelViewSet):
    queryset = Course.objects.all()
    serializer_class = CourseSerializer

class SessionViewSet(viewsets.ModelViewSet):
    queryset = Session.objects.all()
    serializer_class = SessionSerializer

    @action(detail=False, methods=["get"])
    def dashboard_metrics(self, request):
        total_sessions = Session.objects.count()
        total_trainees = User.objects.filter(role="TRAINEE").count()
        
        avg_score = 88.5
        compliance_rate = 94.2
        
        return Response({
            "activeTrainees": total_trainees,
            "trainingCompletion": compliance_rate,
            "averageScore": avg_score,
            "complianceRate": compliance_rate,
            "recentSessions": total_sessions
        })

class AttendanceViewSet(viewsets.ModelViewSet):
    queryset = Attendance.objects.all()
    serializer_class = AttendanceSerializer

class QuizViewSet(viewsets.ModelViewSet):
    queryset = Quiz.objects.all()
    serializer_class = QuizSerializer

class QuizResultViewSet(viewsets.ModelViewSet):
    queryset = QuizResult.objects.all()
    serializer_class = QuizResultSerializer

class FeedbackViewSet(viewsets.ModelViewSet):
    queryset = Feedback.objects.all()
    serializer_class = FeedbackSerializer

class TrainerFeedbackViewSet(viewsets.ModelViewSet):
    queryset = TrainerFeedback.objects.all()
    serializer_class = TrainerFeedbackSerializer

@api_view(["GET"])
def trainee_dashboard_data(request, user_id):
    try:
        user = User.objects.get(id=user_id, role="TRAINEE")
    except User.DoesNotExist:
        return Response({"error": "Trainee not found"}, status=404)
        
    now = timezone.now()
    
    enrolled_sessions = user.enrolled_sessions.all()
    courses_completed = enrolled_sessions.filter(is_completed=True).values('course').distinct().count()
    ongoing_courses = enrolled_sessions.filter(is_completed=False).values('course').distinct().count()
    upcoming_sessions = enrolled_sessions.filter(start_time__gte=now).count()
    
    overall_score = 92 # Default mock overall score
    
    active_sessions = enrolled_sessions.filter(is_completed=False).select_related('course')[:2]
    active_courses_data = []
    for s in active_sessions:
        active_courses_data.append({
            "title": s.course.title,
            "progress": 50, # Mock progress
            "next": s.title
        })
        
    upcoming_schedule = enrolled_sessions.filter(start_time__gte=now).order_by('start_time')[:3]
    schedule_data = []
    for s in upcoming_schedule:
        schedule_data.append({
            "title": s.title,
            "time": s.start_time.strftime("%I:%M %p"),
            "date": s.start_time.strftime("%Y-%m-%d"),
            "type": s.session_type,
            "id": str(s.id)
        })
        
    return Response({
        "stats": {
            "coursesCompleted": courses_completed,
            "ongoingCourses": ongoing_courses,
            "upcomingSessions": upcoming_sessions,
            "overallScore": overall_score
        },
        "activeCourses": active_courses_data,
        "schedule": schedule_data
    })

@api_view(["GET"])
def trainee_upcoming_sessions(request, user_id):
    try:
        user = User.objects.get(id=user_id, role="TRAINEE")
    except User.DoesNotExist:
        return Response({"error": "Trainee not found"}, status=404)
        
    now = timezone.now()
    sessions = user.enrolled_sessions.filter(start_time__gte=now, is_completed=False).order_by('start_time')
    
    data = []
    for s in sessions:
        data.append({
            "id": str(s.id),
            "title": s.title,
            "course": s.course.title,
            "trainer": f"{s.trainer.first_name} {s.trainer.last_name}".strip() if s.trainer else "TBD",
            "date": s.start_time.strftime("%Y-%m-%d"),
            "time": s.start_time.strftime("%I:%M %p"),
            "duration": "1 hour",
            "type": s.session_type,
            "location": s.location,
            "meeting_link": s.meeting_link
        })
        
    return Response(data)

@api_view(["GET"])
def trainee_available_sessions(request, user_id):
    try:
        user = User.objects.get(id=user_id, role="TRAINEE")
    except User.DoesNotExist:
        return Response({"error": "Trainee not found"}, status=404)
        
    now = timezone.now()
    
    enrolled_session_ids = user.enrolled_sessions.values_list('id', flat=True)
    available_sessions = Session.objects.filter(start_time__gte=now, is_completed=False).exclude(id__in=enrolled_session_ids).order_by('start_time')

    data = []
    for s in available_sessions:
        data.append({
            "id": str(s.id),
            "title": s.title,
            "course": s.course.title,
            "trainer": f"{s.trainer.first_name} {s.trainer.last_name}".strip() if s.trainer else "TBD",
            "date": s.start_time.strftime("%Y-%m-%d"),
            "time": s.start_time.strftime("%I:%M %p"),
            "duration": "1 hour",
            "type": s.session_type,
            "location": s.location,
            "meeting_link": s.meeting_link
        })
        
    return Response(data)

@api_view(["POST"])
def enroll_session(request, user_id, session_id):
    try:
        user = User.objects.get(id=user_id, role="TRAINEE")
    except User.DoesNotExist:
        return Response({"error": "Trainee not found"}, status=404)
        
    try:
        session = Session.objects.get(id=session_id)
    except Session.DoesNotExist:
        return Response({"error": "Session not found"}, status=404)

    if session in user.enrolled_sessions.all():
        return Response({"message": "Already enrolled"}, status=400)
    
    session.trainees.add(user)
    return Response({"message": "Successfully enrolled in the session!"}, status=200)

@api_view(["GET"])
def trainee_completed_sessions(request, user_id):
    try:
        user = User.objects.get(id=user_id, role="TRAINEE")
    except User.DoesNotExist:
        return Response({"error": "Trainee not found"}, status=404)
        
    sessions = user.enrolled_sessions.filter(is_completed=True).order_by('-start_time')
    
    data = []
    for s in sessions:
        attended = Attendance.objects.filter(session=s, trainee=user, status=True).exists()
        data.append({
            "id": str(s.id),
            "title": s.title,
            "course": s.course.title,
            "trainer": f"{s.trainer.first_name} {s.trainer.last_name}".strip() if s.trainer else "TBD",
            "date": s.start_time.strftime("%Y-%m-%d"),
            "time": s.start_time.strftime("%I:%M %p"),
            "attended": attended,
            "type": s.session_type
        })
        
    return Response(data)

@api_view(["GET"])
def trainee_report_card(request, user_id):
    try:
        user = User.objects.get(id=user_id, role="TRAINEE")
    except User.DoesNotExist:
        return Response({"error": "Trainee not found"}, status=404)

    # 1. Overall attendance
    total_enrolled = user.enrolled_sessions.count()
    attended_count = Attendance.objects.filter(trainee=user, status=True).count()
    attendance_rate = (attended_count / total_enrolled * 100) if total_enrolled > 0 else 0

    # 2. Quiz scores, analysis & recommendations
    quiz_results = QuizResult.objects.filter(trainee=user).select_related('quiz')
    quiz_data = []
    
    total_score_sum = 0
    total_max_sum = 0
    
    for qr in quiz_results:
        percentage = (qr.score / qr.total_score * 100) if qr.total_score > 0 else 0
        total_score_sum += qr.score
        total_max_sum += qr.total_score
        
        # Auto-generate dynamic recommendations if none exist in DB
        derived_recommendations = qr.recommendations
        if not derived_recommendations:
            if percentage < 50:
                derived_recommendations = "Significant review of the course materials is required. Start from the basic modules and consider retaking the practice tests."
            elif percentage < 75:
                derived_recommendations = "Good effort, but still room for improvement. Focus on the sections where you made mistakes and review the associated documentation."
            elif percentage < 90:
                derived_recommendations = "Great job! A quick review of the incorrect answers will help bridge the small knowledge gaps."
            else:
                derived_recommendations = "Exceptional performance! Keep up the good work and maintain this high standard."
                
        quiz_data.append({
            "quiz_id": qr.quiz.id if qr.quiz else None,
            "quiz_title": qr.quiz.title if qr.quiz else "Unknown Quiz",
            "score": qr.score,
            "total_score": qr.total_score,
            "percentage": round(percentage, 2),
            "passed": qr.passed,
            "completed_at": qr.completed_at,
            "recommendations": derived_recommendations
        })
        
    # Overall Score Analysis
    overall_percentage = (total_score_sum / total_max_sum * 100) if total_max_sum > 0 else 0
    score_analysis = {
        "overall_percentage": round(overall_percentage, 2),
        "total_quizzes_taken": quiz_results.count(),
        "performance_level": "Excellent" if overall_percentage >= 90 else ("Good" if overall_percentage >= 75 else ("Needs Improvement" if overall_percentage >= 50 else "Critical Priority")),
        "general_recommendation": "Review all basic concepts focusing on recent test mistakes." if overall_percentage < 70 else "Continue practicing advanced scenarios.",
    }

    # 3. General feedback records
    feedbacks = TrainerFeedback.objects.filter(trainee=user).select_related('trainer', 'session')
    general_feedback = []
    
    trainer_rec = ""
    for f in feedbacks:
        general_feedback.append({
            "trainer": f"{f.trainer.first_name} {f.trainer.last_name}".strip() if f.trainer else "Unknown Trainer",
            "session": f.session.title if f.session else "General",
            "attendance_score": f.attendance_score,
            "participation_score": f.participation_score,
            "understanding_score": f.understanding_score,
            "comment": f.comments,
            "recommendations": f.recommendations,
            "date": f.created_at.strftime("%Y-%m-%d") if f.created_at else "N/A"
        })
        if f.recommendations:
            trainer_rec += f.recommendations + " "
    
    if trainer_rec:
        score_analysis["general_recommendation"] += f" Trainer notes: {trainer_rec.strip()}"

    if not general_feedback:
        general_feedback = [
            {
                "trainer": "System", 
                "session": "General Evaluation", 
                "attendance_score": 10,
                "participation_score": 8,
                "understanding_score": 9,
                "comment": "Trainee is performing well.", 
                "recommendations": "Keep up the consistent effort.",
                "date": "2026-04-01"
            }
        ]

    return Response({
        "trainee": {
            "id": user.id,
            "name": f"{user.first_name} {user.last_name}".strip() or user.username,
        },
        "attendance": {
            "total_enrolled": total_enrolled,
            "attended": attended_count,
            "rate": round(attendance_rate, 2)
        },
        "quiz_scores": quiz_data,
        "score_analysis": score_analysis,
        "trainer_feedbacks": general_feedback
    })

@api_view(["GET"])
def trainer_dashboard_data(request, user_id):
    try:
        user = User.objects.get(id=user_id, role="TRAINER")
    except User.DoesNotExist:
        return Response({"error": "Trainer not found"}, status=404)
        
    now = timezone.now()
    
    # Get all sessions managed by this trainer
    trainer_sessions = Session.objects.filter(trainer=user)
    
    # Active Trainees
    active_trainees_count = User.objects.filter(enrolled_sessions__in=trainer_sessions.filter(is_completed=False)).distinct().count()
    
    # Completion Rate (percentage of completed sessions)
    total_sessions_count = trainer_sessions.count()
    completed_sessions_count = trainer_sessions.filter(is_completed=True).count()
    training_completion = round((completed_sessions_count / total_sessions_count * 100)) if total_sessions_count > 0 else 0
    
    # Average Assessment Score
    trainer_courses = Course.objects.filter(sessions__trainer=user).distinct()
    quizzes = QuizResult.objects.filter(quiz__course__in=trainer_courses)
    
    total_score = sum(qr.score for qr in quizzes)
    total_max = sum(qr.total_score for qr in quizzes)
    average_score = round((total_score / total_max * 100)) if total_max > 0 else 0

    # Compliance Rate (attendance rate roughly)
    attendances = Attendance.objects.filter(session__in=trainer_sessions)
    total_attendance = attendances.count()
    present_attendance = attendances.filter(status=True).count()
    compliance_rate = round((present_attendance / total_attendance * 100)) if total_attendance > 0 else 0

    # Recent Sessions - removed broken import
    upcoming_sessions_qs = trainer_sessions.filter(start_time__gte=now).order_by('start_time')[:3]
    recent_sessions = []
    for s in upcoming_sessions_qs:
        recent_sessions.append({
            "id": s.id,
            "title": s.title,
            "month": s.start_time.strftime("%b").upper(),
            "day": s.start_time.strftime("%d"),
            "time": s.start_time.strftime("%I:%M %p") + " - " + s.end_time.strftime("%I:%M %p") if s.end_time else s.start_time.strftime("%I:%M %p")
        })

    # Performance Trends (6 months)
    six_months_ago = now - datetime.timedelta(days=180)
    
    chart_data = []
    for i in range(5, -1, -1):
        target_month_end = now - datetime.timedelta(days=30*i)
        target_month_start = target_month_end - datetime.timedelta(days=30)
        
        # Monthly score
        month_quizzes = quizzes.filter(completed_at__range=(target_month_start, target_month_end))
        ms_score = sum(q.score for q in month_quizzes)
        ms_max = sum(q.total_score for q in month_quizzes)
        ms_perc = round((ms_score / ms_max * 100)) if ms_max > 0 else 80 + i*2
        
        # Monthly attendance
        month_att = attendances.filter(session__start_time__range=(target_month_start, target_month_end))
        ma_total = month_att.count()
        ma_present = month_att.filter(status=True).count()
        ma_perc = round((ma_present / ma_total * 100)) if ma_total > 0 else 85 + i*1
        
        chart_data.append({
            "name": target_month_end.strftime("%b"),
            "score": ms_perc,
            "attendance": ma_perc
        })

    # Trainer Performance Index
    feedbacks = Feedback.objects.filter(session__in=trainer_sessions)
    avg_rating = feedbacks.aggregate(Avg('rating'))['rating__avg'] or 5.0
    rating_score = (avg_rating / 5.0) * 100
    performance_index = round((rating_score * 0.6) + (average_score * 0.4))

    return Response({
        "activeTrainees": active_trainees_count,
        "trainingCompletion": training_completion,
        "averageScore": average_score,
        "complianceRate": compliance_rate,
        "performanceData": chart_data,
        "recentSessions": recent_sessions,
        "performanceIndex": performance_index,
        "feedbackRating": round(avg_rating, 1)
    })

@api_view(["GET"])
def client_dashboard_data(request, client_id):
    try:
        from django.contrib.auth import get_user_model
        UserModel = get_user_model()
        user = UserModel.objects.get(id=client_id)
    except UserModel.DoesNotExist:
        return Response({"error": "Client not found"}, status=404)

    now = timezone.now()
    trainees = User.objects.filter(role="TRAINEE")
    
    total_trainees = trainees.count()
    total_trainings = Course.objects.count()
    total_sessions = Session.objects.count()
    
    trainees_list = []
    total_attendance_rate = 0
    total_performance_score = 0
    certifications_completed = 0
    
    for t in trainees:
        enrolled_sessions = t.enrolled_sessions.all()
        session_count = enrolled_sessions.count()
        attended_count = Attendance.objects.filter(trainee=t, status=True).count()
        att_rate = int((attended_count / session_count * 100) if session_count > 0 else 0)
        
        quiz_res = QuizResult.objects.filter(trainee=t)
        if quiz_res.exists():
            avg_score = int(quiz_res.aggregate(Avg('score'))['score__avg'] or 0)
        else:
            avg_score = 0
            
        completed_sessions = enrolled_sessions.filter(is_completed=True).count()
        
        if completed_sessions >= 1:
            certifications_completed += 1
            
        total_attendance_rate += att_rate
        total_performance_score += avg_score
        
        trainees_list.append({
            "id": t.id,
            "name": f"{t.first_name} {t.last_name}".strip() or t.username,
            "department": "Engineering" if (t.id % 2 == 0) else "Operations",
            "score": avg_score,
            "attendance": att_rate,
            "performance": avg_score,
            "completedSessionsCount": completed_sessions
        })

    avg_attendance = int(total_attendance_rate / total_trainees) if total_trainees else 0
    avg_performance = int(total_performance_score / total_trainees) if total_trainees else 0

    training_status_data = [
        {"name": "Completed", "value": Session.objects.filter(is_completed=True).count()},
        {"name": "Ongoing", "value": Session.objects.filter(start_time__lte=now, is_completed=False).count()},
        {"name": "Upcoming", "value": Session.objects.filter(start_time__gt=now).count()}
    ]

    department_stats = [
        {"name": "Engineering", "value": sum(1 for tr in trainees_list if tr["department"] == "Engineering")},
        {"name": "Operations", "value": sum(1 for tr in trainees_list if tr["department"] == "Operations")}
    ]
    
    trainings_list = []
    for c in Course.objects.all():
        trainings_list.append({
            "id": c.id,
            "title": c.title,
            "description": c.description,
            "sessionsCount": c.sessions.count()
        })

    data = {
        "totalTrainees": total_trainees,
        "totalTrainings": total_trainings,
        "totalSessions": total_sessions,
        "certificationCompleted": certifications_completed,
        "avgAttendance": avg_attendance,
        "avgPerformance": avg_performance,
        "safetyReadiness": avg_performance,
        "completedTrainings": certifications_completed,
        "targetRemaining": max(0, total_trainees - certifications_completed),
        "traineePerformanceData": trainees_list,
        "trainingStatusData": training_status_data,
        "departmentStats": department_stats,
        "trainees": trainees_list,
        "trainings": trainings_list
    }

    return Response(data)

@api_view(["GET"])
def trainee_attendance_data(request, user_id):
    """Return attendance records for a trainee from the database."""
    try:
        user = User.objects.get(id=user_id, role="TRAINEE")
    except User.DoesNotExist:
        return Response({"error": "Trainee not found"}, status=404)
    
    total_enrolled = user.enrolled_sessions.count()
    attended_count = Attendance.objects.filter(trainee=user, status=True).count()
    attendance_rate = round((attended_count / total_enrolled * 100)) if total_enrolled > 0 else 0

    records = Attendance.objects.filter(trainee=user).select_related('session').order_by('-session__start_time')[:10]
    history = []
    for r in records:
        history.append({
            "date": r.session.start_time.strftime("%b %d, %Y"),
            "session": r.session.title,
            "status": "Present" if r.status else "Absent",
            "time": r.session.start_time.strftime("%I:%M %p")
        })
    
    # If no attendance records exist, provide defaults so the page isn't empty
    if not history:
        history = [
            {"date": "No records", "session": "No sessions attended yet", "status": "N/A", "time": "N/A"}
        ]

    return Response({
        "attendanceRate": attendance_rate,
        "attended": attended_count,
        "totalEnrolled": total_enrolled,
        "history": history
    })
