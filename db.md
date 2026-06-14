# Database Documentation

This document outlines the database schema and models for the Secure Locker Pal (EDI-4) backend. The backend is built with Django and uses its ORM to interact with the database (currently SQLite).

## Authentication & Users

### `User` (Custom User Model)
Extends Django's `AbstractUser` to support role-based access control.
- `username`: String (inherited)
- `email`: String (inherited)
- `first_name` & `last_name`: String (inherited)
- `role`: CharField (Choices: ADMIN, TRAINER, TRAINEE, CLIENT) - Default: TRAINEE
- `phone_number`: CharField (optional)

## Training & Courses

### `Course`
Represents an overarching training program or module.
- `title`: CharField
- `description`: TextField
- `created_at`: DateTimeField (auto)
- `updated_at`: DateTimeField (auto)
- `is_active`: BooleanField (default: True)

### `Session`
Represents a specific instance or class within a course.
- `course`: ForeignKey -> `Course`
- `trainer`: ForeignKey -> `User` (nullable)
- `title`: CharField
- `session_type`: CharField (Choices: VIRTUAL, CLASSROOM, SELF_PACED)
- `start_time`: DateTimeField
- `end_time`: DateTimeField
- `meeting_link`: URLField (optional)
- `location`: CharField (optional)
- `trainees`: ManyToManyField -> `User` (enrollments)
- `is_completed`: BooleanField (default: False)

## Attendance Tracking

### `Attendance`
Tracks trainee attendance for a specific session.
- `session`: ForeignKey -> `Session`
- `trainee`: ForeignKey -> `User`
- `join_time`: DateTimeField (optional)
- `check_in_time`: DateTimeField (optional)
- `check_out_time`: DateTimeField (optional)
- `latitude` & `longitude`: FloatField (optional, for geolocation tracking)
- `status`: BooleanField (True for Present, False for Absent)

*Note: Unique constraint on (`session`, `trainee`).*

## Assessments & Quizzes

### `Quiz`
Represents a quiz or pre-assessment.
- `course`: ForeignKey -> `Course` (optional)
- `title`: CharField
- `is_pre_assessment`: BooleanField (default: False)
- `questions`: JSONField (stores an array of question objects)

### `QuizResult`
Stores the results of a trainee taking a quiz.
- `quiz`: ForeignKey -> `Quiz`
- `trainee`: ForeignKey -> `User`
- `completed_at`: DateTimeField (auto)
- `score`: FloatField
- `total_score`: FloatField
- `passed`: BooleanField (default: False)
- `recommendations`: TextField (optional)

*Note: Unique constraint on (`quiz`, `trainee`).*

## Feedback & Evaluations

### `Feedback`
Feedback submitted by trainees regarding a specific session.
- `session`: ForeignKey -> `Session`
- `trainee`: ForeignKey -> `User`
- `rating`: IntegerField (1-5)
- `comments`: TextField (optional)
- `created_at`: DateTimeField (auto)

### `TrainerFeedback`
Evaluations submitted by trainers evaluating trainees.
- `trainee`: ForeignKey -> `User`
- `trainer`: ForeignKey -> `User`
- `session`: ForeignKey -> `Session` (optional)
- `attendance_score`: IntegerField (default: 10)
- `participation_score`: IntegerField (default: 10)
- `understanding_score`: IntegerField (default: 10)
- `comments`: TextField
- `recommendations`: TextField (optional)
- `created_at`: DateTimeField (auto)