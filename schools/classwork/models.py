from ctypes.wintypes import SHORT

from django.db import models
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):
    
    class Title(models.TextChoices):
        MR = "MR", "Mr"
        MRS = "MRS", "Mrs"
        MS = "MS", "Ms"
        MDM = "MDM", "Mdm"
        DR = "DR", "Dr"

    title = models.CharField(max_length=3, choices=Title.choices, default=Title.MR)
    first_name = models.CharField(max_length=32)
    last_name = models.CharField(max_length=32)

    def GetUserData(self):
        return {
            "id": self.id,
            "title": self.title.capitalize(),
            "first_name": self.first_name.capitalize(),
            "last_name": self.last_name.capitalize(),
            "email": self.email,
            "format_name": f"{self.title.capitalize()}. {self.first_name.capitalize()} {self.last_name.capitalize()}"
            }

# when creating this:
class ClassRoom(models.Model):
    name = models.CharField(max_length=64)
    description = models.TextField(blank=True)
    subject = models.CharField(max_length=32)
    main_teacher = models.ForeignKey(User, on_delete=models.CASCADE)

    # this is randomly generated to allow you to join: (auto join)
    classCode = models.CharField(max_length=8)

    # this is the URL required to JOIN:
    classURL = models.CharField(max_length=8)

    class PrivacySetting(models.TextChoices):
        PUBLIC = "PUBLIC", "Public"
        CODE = "CODE", "Join with Code"
        INVITE = "INVITE", "Invite Only"

    JoinPrivacy = models.CharField(max_length=10, choices=PrivacySetting.choices, default=PrivacySetting.INVITE)
    
    def GetClassRoomData(self):
        return {
            "name": self.name.capitalize(),
            "desc": self.description,
            "main_teacher": self.main_teacher.GetUserData(),
            "privacy": ClassRoom.PrivacySetting(self.JoinPrivacy).label,
            "classCode": self.classCode,
            "subject": self.subject.capitalize(),
            "id": self.id,
            "classURL": self.classURL,
            }


class ClassRoomPeople(models.Model):
    class Role(models.TextChoices):
        S = "STUDENT", "Student"
        T = "TEACHER", "Teacher"
        M = "MAINTEACHER", "Teacher (Main)"
        AS = "ADDING_STUDENT", "Student (Adding)"
        AT = "ADDING_TEACHING", "Teacher (Adding)"
        # for main teacher it will be automatic

    room = models.ForeignKey(ClassRoom, on_delete=models.CASCADE)
    role = models.CharField(max_length=16, choices=Role.choices, default=Role.S)
    user = models.ForeignKey(User, on_delete=models.CASCADE)

    def GetClassRoomPeopleData(self):
        return {
            "UserData": self.user.GetUserData(),
            "Role": self.Role(self.role).label
            }

    def getCRData(self): # get the classroom data from 
        return self.room.GetClassRoomData()


   

# need a classwork -> questions -> 
# autograded quiz

class Assignment(models.Model):
    room = models.ForeignKey(ClassRoom, on_delete=models.CASCADE)
    title = models.CharField(max_length=64)
    description = models.TextField(blank=True)

    # this is about uploading the assignment
   
    due_date = models.DateTimeField(blank=True)

    # publishing information
    assigned = models.BooleanField(default=False)
    published_date = models.DateTimeField(blank=True, null=True) # blank means havent published...
    ending_comments = models.TextField(blank=True, null=True)  
    time = models.IntegerField(default=0)
     # timed assignment (with a time limit), 0 meaning no time limit

    # this just roughly the assignment
    def GetAssignmentOverview(self):
        return {
            "title": self.title.capitalize(),
            "desc": self.description.capitalize(),
            "assigned": self.assigned,
            "due_date": self.due_date.strftime("%d %b %Y, %I:%M %p"),
            "posted_date": self.published_date.strftime("%d %b %Y, %I:%M %p") if self.published_date else None,
            "time": self.time,
            # total number of questions
            "NumberOfQuestions": self.questions.count(),
            "id": self.pk, # this is to access the work better.
            }

    # need to make another one with more stuff
    def GetAssignmentFull(self):
        return {
            "title": self.title,
            "desc": self.description,
            "assigned": self.assigned,
            "due_date": self.due_date.isoformat(),
            "time": self.time,
            "id": self.pk,
            "questions": [q.getQuestion() for q in self.questions.all()],
            "ending_comments": self.ending_comments,
            
            }



class AssignmentQuestion(models.Model):
    mainAssignment = models.ForeignKey(Assignment, on_delete=models.CASCADE, related_name="questions")

    class QuestionType(models.TextChoices):
        SHORT = "SHORT", "Short Answer",
        MCQ = "MCQ", "Multiple Choice"

    question_type = models.CharField(max_length=10, choices=QuestionType.choices)
    
    # long answer:
    question_title = models.TextField()

    # possible comments: # these are NOT personalised comments.
    question_comments = models.TextField(blank=True)

    # get the options for MCQ
    def getQuestion(self):
        # check if its a long answer or a short answer:
        Q = {
            "type": ("LA" if self.question_type == AssignmentQuestion.QuestionType.SHORT else "MCQ"),
            "QnTitle": self.question_title,
            "QnComments": self.question_comments,
            "id": self.pk
            }
        if self.question_type == self.QuestionType.MCQ:
            Q["QnData"] = []
            for option in self.choices.all():
                
                Q["QnData"].append({
                    "optionTitle": option.choice_title,
                    "isCorrect": option.is_correct,
                    "id": option.pk,
                    })

        elif self.question_type == self.QuestionType.SHORT:
            Q["QnData"] = ""

        return Q
    

# this is for the MCQ section
class AssignmentChoice(models.Model):
    assignmentQuestion = models.ForeignKey(AssignmentQuestion, on_delete=models.CASCADE
                                           , related_name="choices")
    choice_title = models.TextField()

    is_correct = models.BooleanField(default=False)

# this is just a class Annoucement:
class Annoucement(models.Model):
    room = models.ForeignKey(ClassRoom, on_delete=models.CASCADE)
    text = models.TextField()
    published_date = models.DateTimeField(blank=True, null=True)
    publisher = models.ForeignKey(User, on_delete=models.CASCADE)
    
class AssignmentSubmission(models.Model):
    mainAssignment = models.ForeignKey(Assignment, on_delete=models.CASCADE, related_name="submission")
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="completed")
    data = models.JSONField()
    submitted_at = models.DateTimeField()

    def GetAssignmentSubmission(self):
        return {
            "data": self.data,
            "submitted_at": self.submitted_at.isoformat(),
            "user": self.user.GetUserData(),
            "id": self.pk
            }
    

