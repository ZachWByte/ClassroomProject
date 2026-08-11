from django.contrib import admin
from .models import ClassRoom, ClassRoomPeople, User, Assignment, AssignmentChoice, AssignmentQuestion

admin.site.register(ClassRoom)
admin.site.register(ClassRoomPeople)
admin.site.register(User)
admin.site.register(Assignment)
admin.site.register(AssignmentChoice)
admin.site.register(AssignmentQuestion)

# Register your models here.
