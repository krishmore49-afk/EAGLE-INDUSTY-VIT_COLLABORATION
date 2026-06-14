from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (UserViewSet, CourseViewSet, SessionViewSet,
                    AttendanceViewSet, QuizViewSet, QuizResultViewSet, FeedbackViewSet, TrainerFeedbackViewSet,
                    admin_dashboard_data, trainee_dashboard_data, trainee_upcoming_sessions, trainee_completed_sessions,
                    trainee_report_card, trainer_dashboard_data, client_dashboard_data,
                    trainee_available_sessions, enroll_session, trainee_attendance_data)

router = DefaultRouter()
router.register(r'users', UserViewSet)
router.register(r'courses', CourseViewSet)
router.register(r'sessions', SessionViewSet)
router.register(r'attendances', AttendanceViewSet)
router.register(r'quizzes', QuizViewSet)
router.register(r'quiz-results', QuizResultViewSet)
router.register(r'feedbacks', FeedbackViewSet)
router.register(r'trainer-feedbacks', TrainerFeedbackViewSet)

urlpatterns = [
    path('admin-dashboard/', admin_dashboard_data, name='admin-dashboard'),
    path('trainee/<int:user_id>/dashboard/', trainee_dashboard_data, name='trainee-dashboard'),
    path('trainee/<int:user_id>/available-sessions/', trainee_available_sessions, name='trainee-available-sessions'),
    path('trainee/<int:user_id>/enroll/<int:session_id>/', enroll_session, name='trainee-enroll-session'),
    path('trainee/<int:user_id>/upcoming/', trainee_upcoming_sessions, name='trainee-upcoming'),
    path('trainee/<int:user_id>/completed/', trainee_completed_sessions, name='trainee-completed'),
    path('trainee/<int:user_id>/report-card/', trainee_report_card, name='trainee-report-card'),
    path('trainee/<int:user_id>/attendance/', trainee_attendance_data, name='trainee-attendance'),
    path('trainer/<int:user_id>/dashboard/', trainer_dashboard_data, name='trainer-dashboard'),
    path('client/<int:client_id>/dashboard/', client_dashboard_data, name='client-dashboard'),
    path('', include(router.urls)),
]
