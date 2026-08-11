from django.urls import path
from . import views
from . import api

urlpatterns = [
    path("", views.index, name="index"),

    # register / login / logout (account stuff)
    path("login", views.login_view, name="login"),
    path("register", views.register, name="register"),
    path("logout", views.logout_view, name="logout"),

    
    path("class/create", views.createClass, name="createClass"),
    path("class/teacher", views.ownClass, name="ownClass"),
    path("class/join", views.joinClass, name="joinClass"),

    ## class
    path("class/<str:url>", views.viewClass),

    ## API TO
    path("class/create/API", api.createClassAPI),

    # this is fot he Own Classess (page)
    path("API/classTeach", api.getTeacherClasses),
    path("API/classInfo", api.getClassInfo),
    path("API/classStudent", api.getStudentClasses),


    path("API/searchpeople", api.getPeople),


    path("API/rolepeople", api.changeRole),
    path("API/joinclassdata", api.get_invitedclass),
    path("API/HW/create", api.SaveEditHomework),
    path("API/HW/draft", api.GetDraft),
    path("API/HW/delete", api.DeleteAssignment),
    path("API/HW/get", api.GetAssignment),
    path("API/HW/getAll", api.GetAllWork),

    path("API/HW/submit", api.SubmitAssignment),
    path("API/HW/getSubmit", api.GetSubmitAssignment),
    ]
