from django.shortcuts import render

# Create your views here.
from django.http import HttpResponse
from django.contrib.auth import login, authenticate, logout
from .models import User, ClassRoom, ClassRoomPeople
from django.db import IntegrityError
from django.shortcuts import render, redirect
from django.urls import reverse



def index(request):
    user = request.user

    return render(request, "classwork/index.html")

# log in website:
def register(request):
    if request.method == "POST":
        username = request.POST["username"]
        email = request.POST["email"]
        password = request.POST["password"]
        confirmation = request.POST["confirm"]
        first_name = request.POST["first-name"]
        last_name = request.POST["last-name"]
        title = request.POST["title"]

        # check password match
        if password != confirmation:
            return render(request, "classwork/register.html", {"error": "Password must match." })

        try:
            user = User.objects.create_user(
                username=username,
                email=email,
                password=password,
                title=title,
                first_name=first_name,
                last_name=last_name
            )
            user.save()

        except IntegrityError:
            return render(request, "register.html", {
                "message": "Username already exists."
            })

        # login the user
        login(request, user)

        # Redirect to home page
        return redirect(reverse("index"))


        return redirect(reverse("index"))

    return render(request, "classwork/register.html", {
    })

def login_view(request):
    if request.method == "POST":
        username = request.POST["username"]
        password = request.POST["password"]

        user = authenticate(
            request,
            username=username,
            password=password
        )

        if user:
            login(request, user)
            return redirect(reverse("index"))
        else:
            return render(request, "classwork/login.html", {
                "error": "Password / Username does not match" })
            
    return render(request, "classwork/login.html")

def logout_view(request):
    logout(request)
    return login_view(request)
    
def createClass(request):
    return render(request, "classwork/createclass.html")

def ownClass(request):
    return render(request, "classwork/ownclass.html")

def joinClass(request):
    return render(request, "classwork/joinclass.html")

# view the request of the class
def viewClass(request, url):
    # check whether the url exist:
    Found = ClassRoom.objects.filter(classURL=url).exists()
    ClassRoomObject = ClassRoom.objects.get(classURL=url)
    
    AUD = 0
    # 0 - means not found, 1 means no access
    # 2 - Student, 3 Teacher, 4 Main Teacher

    if Found and not request.user.is_authenticated:
        AUD = -1 # means no access also

    if Found and request.user.is_authenticated:
        CR = ClassRoom.objects.get(classURL=url)

        try:
            CRP = ClassRoomPeople.objects.get(room=CR, user=request.user)
            match CRP.role:
               case ClassRoomPeople.Role.S:
                   AUD = 2
               case ClassRoomPeople.Role.T:
                   AUD = 3
               case ClassRoomPeople.Role.M:
                   AUD = 4

        except ClassRoomPeople.DoesNotExist:
            AUD = 1
     
    # check whetehr user is authorised to be in that class:


    # return the class
    return render(request, "classwork/eachclass.html", {
        "found": Found,
        "authorised": AUD,
        "class_url": url,
        "class_id": ClassRoomObject.id
        })
    
