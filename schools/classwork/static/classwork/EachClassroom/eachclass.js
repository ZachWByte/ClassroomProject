import { load_page_teacher } from "./studentpage.js";
import { load_create_work, load_view_work_draft } from "./createHW.js";
import { load_main_classroom } from "./classroom.js"

document.addEventListener("DOMContentLoaded", () => {
    checkAuthorisation();
    
})

function checkAuthorisation() {
    const mainDiv = document.querySelector("#mainBody");
    // this means it is not found
    if (class_authorisation == 0 || !found) {

        mainDiv.innerHTML = `
        Page Not Found
        `;
        return;
    }
    if (class_authorisation == -1) {

        mainDiv.innerHTML = `
        Please log in
        `;
        return;
    }
    
    

    // check authorisation:
    if (class_authorisation == 1) {
        mainDiv.innerHTML = `
        You do not have permission.
        Request for permission here to join: XXX
        `;
        return;
    }
    if (class_authorisation == 2) {
        mainDiv.innerHTML = `
        you are a student...
        `;
        document.querySelector("#nav-classroom").innerHTML = `
        <h3 id="classroomName"> Classroom: (Student) </h3>
        <div id="classroom-btn"> Classroom </div>
        `
        document.querySelector('#classroom-btn').addEventListener("click", () => {
            load_main_classroom(3)
        })
        load_main_classroom(3);

        return;
    }
    if (class_authorisation == 4) {
        load_page_teacher();
        document.querySelector("#nav-classroom").innerHTML = `
        <h3 id="classroomName"> Classroom: (Teacher) </h3>
        <div id="classroom-btn"> Classroom </div>
        <div id="createHW-btn"> Create Homework </div>
        <div id="DraftHW-btn"> Draft Homework </div>
        <div id="AddStudents-btn"> Add Students </div>
        `

        document.querySelector('#AddStudents-btn').addEventListener("click", () => {
            load_page_teacher();
        })

        document.querySelector('#createHW-btn').addEventListener("click", () => {
            load_create_work();
        })

        document.querySelector('#DraftHW-btn').addEventListener("click", () => {
            load_view_work_draft();
        })

        document.querySelector('#classroom-btn').addEventListener("click", () => {
            load_main_classroom(4)
        })
        return;
    }
}

/*
let class_url = "{{ class_url }}"
    let class_authorisation = {{authorised}}
    let found = true;
     0 - means not found, 1 means no access
   2 - Student, 3 Teacher, 4 Main Teacher
*/


// now this is for the teacher side:
// able to invite students:






