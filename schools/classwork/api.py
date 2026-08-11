from pyclbr import Class

from django.views.decorators import csrf

from .models import User, ClassRoom, ClassRoomPeople, Assignment, AssignmentChoice, AssignmentQuestion
from .models import AssignmentSubmission
from django.http import JsonResponse
import json
from django.db.models import Q, OrderBy

# import from python library (default)
import string, random

from datetime import datetime

# csrf_exempt import
from django.views.decorators.csrf import csrf_exempt

@csrf_exempt
def createClassAPI(request):
    if request.method == "POST":
        data = json.loads(request.body)

        print(data["name"], data["desc"], data["type"])

     

        # generate the classcode for joining (this one can change in the future)
        class_code = ""
        while(True):
            class_code = generateClassCode(8)

            if not ClassRoom.objects.filter(classCode=class_code).exists():
                break
        
        # generate the classcode for the URLs 
        class_url = ""
        while(True):
            class_url = generateClassCode(8)

            if not ClassRoom.objects.filter(classURL=class_url).exists():
                break

        # create the classroom:
        CR = ClassRoom.objects.create(name=data["name"], description=data["desc"], main_teacher=request.user,
                                 classCode=class_code, JoinPrivacy=data["type"], classURL=class_url, subject=data["sbj"])

        # also automatically create the classrights:
        ClassRoomPeople.objects.create(room=CR, role=ClassRoomPeople.Role.M, user=request.user)


        return JsonResponse({
           "success": 1,
           "class_url": class_url})

# generate a random class code:
def generateClassCode(length):
    characters = string.ascii_letters + string.digits

    return "".join(random.choices(characters, k=length))

@csrf_exempt
def getTeacherClasses(request):
    if request.method == "POST":
        # a bit lazy to write to make sure:

        # gather all the classroom (and the id):
        TeacherClasses = ClassRoomPeople.objects.filter(user=request.user).filter(
            Q(role=ClassRoomPeople.Role.M) | Q(role=ClassRoomPeople.Role.T))
        
        # TODO: for your own class many colour code it a bit better? IDK

        ReturnData = []
        for EachClass in TeacherClasses:
            EachClassRoom = EachClass.room
            ReturnData.append(EachClassRoom.GetClassRoomData())

        return JsonResponse(ReturnData, safe=False)

@csrf_exempt
def getStudentClasses(request):
    if request.method == "POST":

        # gather all the classroom (and the id):
        StudentClasses = ClassRoomPeople.objects.filter(user=request.user).filter(
            role=ClassRoomPeople.Role.S)
        
        # TODO: for your own class many colour code it a bit better? IDK

        ReturnData = []
        for EachClass in StudentClasses:
            EachClassRoom = EachClass.room
            ReturnData.append(EachClassRoom.GetClassRoomData())

        return JsonResponse(ReturnData, safe=False)

# get information about the particular class  
@csrf_exempt
def getClassInfo(request):
    
    # the "POST" request must have the 
    if request.method == "POST":
        
        data = json.loads(request.body)

        CR = ClassRoom.objects.get(classURL=data["url"])

        # in the future get classroom and stuff
        ClassroomData = CR.GetClassRoomData()
        
        # actually this one also need sort out:
        People = {
            "Students": GetPeopleWithRole(CR, ClassRoomPeople.Role.S),
            "Teachers": GetPeopleWithRole(CR, ClassRoomPeople.Role.T),
            "AddingStudents": GetPeopleWithRole(CR, ClassRoomPeople.Role.AS),
            "AddingTeachers": GetPeopleWithRole(CR, ClassRoomPeople.Role.AT),
            "MainTeacher": GetPeopleWithRole(CR, ClassRoomPeople.Role.M),
            }


        # need to get the students that are inside here also

        return JsonResponse({
            "ClassroomData": ClassroomData,
            "People": People
            })



@csrf_exempt
def getPeople(request):
    if request.method == "POST":
        data = json.loads(request.body)

        # see what category to search by:
        #category = data["category"]  # this one can ignore for now
        print(data)

        user_input = data["search"]
        classRoomID = data["classRoomID"]
        ClassRoomObject = ClassRoom.objects.get(pk=classRoomID)

        users = User.objects.filter(email__icontains=user_input)

        user_data = []

        
        for user in users:
            # if it returns None: user_status = 0   
            ClassRoomStatus = ClassRoomPeople.objects.filter(user=user, room=ClassRoomObject)
            user_data.append({
                "user_data": user.GetUserData(),
                "user_status": ClassRoomStatus.first().role if ClassRoomStatus.exists() else ""
                

                # search up the classroom
                # right here i need to query the classroom in which it is from
                }
                
                )

        return JsonResponse(user_data, safe=False)
        
@csrf_exempt
# create an API that allows you to change 
# require u to have a peopleID, roomID, newID (R is remove, S, T)
def changeRole(request):
    if request.method == "POST":
        # do this
        data = json.loads(request.body)

        print(data)

        # see if it exists: if it exisits then attempt to use it
        currentUser = User.objects.get(pk=data["peopleID"])
        currentCR = ClassRoom.objects.get(pk=data["roomID"])
        currentCRP = ClassRoomPeople.objects.filter(room=currentCR, user=currentUser)

        if currentCRP.exists():
            # will edit it to the classroom:
            crp = currentCRP.first()
            if data["newID"] == "R":
                # then remove it 
                crp.delete()
            else:
                crp.role = ClassRoomPeople.Role[data["newID"]]
                crp.save()
        else:
            ClassRoomPeople.objects.create(room=currentCR, user=currentUser, role=ClassRoomPeople.Role[data["newID"]])
         
        return JsonResponse({
            "success": True
                })
        

# return back the list of class it got invited to "either as a teacher / as a student"
@csrf_exempt
def get_invitedclass(request):
    if request.method == "POST":

        data = json.loads(request.body)
  
        # get the classroom (this is added as students:)
        AddedCRS = ClassRoomPeople.objects.filter(user=request.user, role=ClassRoomPeople.Role.AS)

        # for each one get the classroom:
        
        

        # get the classroom (this is added teachers: )
        AddedCRT = ClassRoomPeople.objects.filter(user=request.user, role=ClassRoomPeople.Role.AT)

        Data = {
            "added_asStudent": [],
            "added_asTeacher": []
            }

        print(Data, AddedCRT, AddedCRS)

        for a in AddedCRS:
            Data["added_asStudent"].append(a.getCRData())
        for a in AddedCRT:
            Data["added_asTeacher"].append(a.getCRData())

        return JsonResponse(Data)
        


# get the people with a specific (room and role)
def GetPeopleWithRole(room, role):
    return [
        ClassRoomPeople.GetClassRoomPeopleData(person)
        for person in ClassRoomPeople.objects.filter(room=room, role=role)
        ]

@csrf_exempt
# id == -1 means create, id >= 0 means edit
def SaveEditHomework(request):
    # goal: assign ID as -1, after save it will return the ID that it is in
     if request.method == "POST":
         data = json.loads(request.body)

         print(data)

         returnDictionary = {
             "AssignmentID": data["id"],
             "QuestionID": []  # for each question, then question{}
             }

         mainAssignment = None

         # if ID has not be assigned: then do this
         if data["id"] == -1:

             CR = ClassRoom.objects.get(pk=int(data["classid"]))


             mainAssignment = Assignment.objects.create(
                 room = CR, title = data["title"], description = data["description"],
                 due_date = data["due_date"], ending_comments = data["ending_comments"], time=int(data["timer"])
                 )

             returnDictionary["AssignmentID"] = mainAssignment.pk

         else:
              mainAssignment = Assignment.objects.get(pk=data["id"])

              mainAssignment.description = data["description"]
              mainAssignment.due_date = data["due_date"]
              mainAssignment.title = data["title"]
              mainAssignment.timer = data["timer"]
              mainAssignment.ending_comments = data["ending_comments"]
              mainAssignment.save()

         # need to do the same for each of the question:
         # then for each question (if the ID was originally 0, )

         ListOfQn = data["questions"]

         # these are a list of question
         IDList = [x.id for x in mainAssignment.questions.all()]


         for Qn in ListOfQn:
             
             # it should check through
             

             if Qn["type"] == "LA":

                 # if the ID is 0:
                 if int(Qn["id"]) == -1:
                     AQ = AssignmentQuestion.objects.create(mainAssignment=mainAssignment, 
                                                   question_type=AssignmentQuestion.QuestionType.SHORT, question_title=Qn["title"]
                                                   )

                     returnDictionary["QuestionID"].append(AQ.id)
                 # else if there is some id:
                 else:
                     AQ = AssignmentQuestion.objects.get(pk=int(Qn["id"]))
                     IDList.remove(AQ.id)
                     AQ.question_title = Qn["title"]
                     returnDictionary["QuestionID"].append(AQ.id)
                     AQ.save()

             # if MCQ check whether 0 or 1
             elif Qn["type"] == "MCQ":
                 
                 if int(Qn["id"]) == -1:
                     AQ = AssignmentQuestion.objects.create(mainAssignment=mainAssignment, 
                                                   question_type=AssignmentQuestion.QuestionType.MCQ, question_title=Qn["title"])
                     
                     # then for the options just add it:
                     mcq_i = 0
                     OptionID = []
                     for mcq in Qn["MCQ"]:
                         AnswerBoolean = (True if mcq_i == int(Qn["answer"]) else False)
                         AC = AssignmentChoice.objects.create(assignmentQuestion=AQ, choice_title=mcq["title"], 
                             is_correct=AnswerBoolean)
                         mcq_i += 1
                         OptionID.append(AC.id)


                     returnDictionary["QuestionID"].append({
                         "Id": AQ.id,
                         "OptionId": OptionID
                         })

                 else:
                     AQ = AssignmentQuestion.objects.get(pk=int(Qn["id"]))
                     AQ.question_title = Qn["title"]
                     AQ.save()
                     IDList.remove(AQ.id)

                     # get all the previously owned objects:
                     AQIDList = [x.id for x in AQ.choices.all()]
                     OptionID = []

                     mcq_i = 0
                     for mcq in Qn["MCQ"]:
                        AnswerBoolean = (True if mcq_i == int(Qn["answer"]) else False)
                        if int(mcq["id"]) == -1:
                            AC = AssignmentChoice.objects.create(assignmentQuestion=AQ, choice_title=mcq["title"], 
                             is_correct=AnswerBoolean)
                            OptionID.append(AC.id)
                        else:
                            print(AQIDList, int(mcq["id"]))


                            AQIDList.remove(int(mcq["id"]))
                            AC = AssignmentChoice.objects.get(pk=int(mcq["id"]))
                            AC.choice_title = mcq["title"]
                            AC.is_correct = AnswerBoolean
                            
                            AC.save()
                            OptionID.append(AC.id)
                        mcq_i += 1
                     returnDictionary["QuestionID"].append({
                         "Id": AQ.id,
                         "OptionId": OptionID
                         })


                     for eachId in AQIDList:
                         AssignmentChoice.objects.filter(pk=eachId).delete()

         for eachId in IDList:
             AssignmentQuestion.objects.filter(pk=eachId).delete()

         ## then if the publish is published:
         ## put here:
         if int(data["publish"]) == 1: 
             mainAssignment.published_date = datetime.now()
             mainAssignment.assigned = True
             mainAssignment.save()
             print("HEWRE")
             # remember to set something here 
             # to bascially set publish and get the published date
             # then after that i can work on the actual classroom design
             

         return JsonResponse(returnDictionary)   

         
              
            
         
         """
         ok now this works:
         but i have 1 issue: the boolean check for correct does not work
         """

@csrf_exempt
# this only gets the homework drafts only
def GetDraft(request):
    if request.method == "POST":
        # do this
        data = json.loads(request.body)

        # once i get the classID:
        CR = ClassRoom.objects.get(pk=int(data["id"]))

        # get the data of the class:
        arr = []
        for a in Assignment.objects.filter(room=CR, assigned=False):
            arr.append(a.GetAssignmentOverview())

        return JsonResponse(arr, safe=False)

        # maybe also the number of questions?

@csrf_exempt
# need an "id" and "order_by": which directly looks into the model.
# these are the possible order_by: due_date, published_date, 
def GetAllWork(request):
    if request.method == "POST":
        data = json.loads(request.body)

        CR = ClassRoom.objects.get(pk=int(data["id"]))

        arr = []
        for a in Assignment.objects.filter(room=CR, assigned=True):#.order_by("")
            arr.append(a.GetAssignmentOverview())

        print(arr)
        return JsonResponse(arr, safe=False)

def DeleteAssignment(request):
    if request.method == "POST":
        data = json.loads(request.body)

        # then query the ID and delete it:
        A = Assignment.objects.get(pk=int(data["id"]))
        A.delete()
        
        return JsonResponse({"success": True})

def GetAssignment(request):
    if request.method == "POST":
        data = json.loads(request.body)

        A = Assignment.objects.get(pk=int(data["id"]))

        print(A)

        AssignmentData = A.GetAssignmentFull()

        print(AssignmentData)

        return JsonResponse(AssignmentData)

@csrf_exempt
def SubmitAssignment(request):
    if request.method == "POST":
        data = json.loads(request.body)

        ASSIGNMENT = Assignment.objects.get(pk=data["AssignmentID"])

        AssignmentSubmission.objects.create(data=data["content"], mainAssignment=ASSIGNMENT, 
                                            user=request.user, submitted_at=datetime.now())

        return JsonResponse({"success": 1})

@csrf_exempt
def GetSubmitAssignment(request):
    if request.method == "POST":
        data = json.loads(request.body)

        print("BAL", data)

        ASSIGNMENT_WORKSHEET = None
        # obtain it from AssignmentID (querying from an assignment)
        if data.get("CompletedID") is None:
            ASSIGNMENT = Assignment(pk = int(data.get("AssignmentID")))
            ASSIGNMENT_WORKSHEET = AssignmentSubmission.objects.filter(mainAssignment=ASSIGNMENT)

            returnData = []
            for each in ASSIGNMENT_WORKSHEET:
                returnData.append(each.GetAssignmentSubmission())

            return JsonResponse(returnData, safe=False)

        # obtain the particular assignment
        ASSIGNMENT_WORKSHEET = AssignmentSubmission.objects.get(pk=int(data.get("CompletedID")))

        return JsonResponse(ASSIGNMENT_WORKSHEET.GetAssignmentSubmission())

        