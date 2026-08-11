import { fetchAssignment, createCompletedAssignment } from "./assignment.js";

const mainDiv = document.querySelector("#mainBody");
export function load_main_classroom(role) {
    const lastPart = window.location.pathname.split("/").filter(Boolean).pop();

    fetch("/API/classInfo", {
        method: "POST",
        body: JSON.stringify({
            url: lastPart
        })
    }).then(response => response.json())
        .then(ClassroomData => {
            console.log(ClassroomData);

            fetch("/API/HW/getAll", {
                method: "POST",
                body: JSON.stringify({
                    id: class_id
                })

            })
                .then(response => response.json())
                .then(AssignmentData => {
                    console.log(AssignmentData)
                    load_classroom_page(role, ClassroomData, AssignmentData);
                })
    })
}

function load_classroom_page(role, ClassroomData, AssignmentData) {
    mainDiv.innerHTML = ``;
    mainDiv.append(load_ClassRoomDataPage(ClassroomData));
    mainDiv.append(load_ClassRoomAssignment(AssignmentData, role));
    
}

function load_ClassRoomDataPage(ClassroomData) {
    const Division = document.createElement("div");
    Division.innerHTML = `
    <div class="card w-100 border border-2">
        <div class="bg-light p-2">
            <div class="mx-auto card-title">
                <h2 class="fw-bold text-center" style="margin: 20px;"> ${ClassroomData.ClassroomData.name} </h2>
                <div class="text-center fw-semibold"> Subject: ${ClassroomData.ClassroomData.subject}</div>
                <div class="text-muted text-center"> 
                    ${ClassroomData.ClassroomData.main_teacher.format_name}
                </div> 
            </div> 
        </div>
        <hr style="padding: 0px; margin: 0;">
        <div class="bg-info-subtle p-3">
            
            <strong> Description: <strong>
            <span class="fw-semibold"> ${ClassroomData.ClassroomData.desc} </span>
        </div>
    </div>
    
    
    `;
    return Division;
}

function load_ClassRoomAssignment(AssignmentData, role) {
    const Division = document.createElement("div");
    Division.innerHTML = `
    <div class="p-3">
        <div id="CommentClass" class="d-flex justify-content-center align-items-center gap-3" >
        <div class="">
            <button id="NewAnn" class='btn btn-light'>
                 <i class="bi bi-pencil"> </i>
                 New Annoucement
            </button>
        </div>
        </div>

        <div id="AssignmentDivision" class="d-flex gap-3 flex-column m-3">
        </div>
    </div>
    `

    Division.querySelector("#NewAnn").addEventListener("click", () => {
        Division.querySelector("#CommentClass").prepend(CommentDiv);
    })

    const CommentDiv = document.createElement("div");
    CommentDiv.innerHTML = `
    <div class='border rounded d-flex align-items-center p-3'>
        <label class="form-label" style="margin-right: 20px;"> Comment: </label>
        <div class="input-group"> 
            <input type="text" class="form-control">
            <button class="btn btn-primary"> Post </button>
        </div>
    </div>
    `;

    const AssignmentDiv = Division.querySelector("#AssignmentDivision");
    for (let i = 0; i < AssignmentData.length; i++) {
        const EachAssignment = document.createElement("div");
        EachAssignment.innerHTML = `
        <div class="card p-3 bg-light border border-2">
            <div class="card-body">

            <div class="position-absolute text-muted top-0 end-0 m-3">
                ${AssignmentData[i].posted_date ? "Posted: " + AssignmentData[i].posted_date : ""} 
            </div>


            <h5 class="card-title fw-bold mb-2">
                ${AssignmentData[i].title} 
            </h5>

            <div class="text-muted mb-3">
                ${AssignmentData[i].desc} 
            </div>

            <hr class="my-3">

            <div>
                <i class="bi bi-calendar-event me-2"></i>
                ${AssignmentData[i].due_date} 
            </div>
            
            <div>
                <i class="bi bi-hourglass me-2"></i>
                ${AssignmentData[i].time == 0 ? ' No Time Limit' : (AssignmentData[i].time + "s")}
            </div>

            <div class="text-end">
                ${role == 4 ? '<button class="btn btn-secondary review-btn"> Review </button>' : 
                '<button class="btn btn-success attempt-btn"> Attempt </button>'}
                ${role == 4 ? '<div class="fs-6 text-muted"> Status: Not Completed </div>' : ''}
            </div>
        </div>
        
        `;
        EachAssignment.querySelector(".attempt-btn")?.addEventListener("click", () => {
            LoadWaitingQuestion(AssignmentData[i].id, AssignmentData[i]);
        })
        EachAssignment.querySelector(".review-btn")?.addEventListener("click", () => {
            LoadReviewQuestion(AssignmentData[i].id, AssignmentData[i]);
        })

        AssignmentDiv.append(EachAssignment);
    }


    return Division;
}


// this will load the question in its entirety (cannot save and have a timer i guess...)
function LoadWaitingQuestion(ID, AssignmentDetail) {
    // after completion:
    console.log(AssignmentDetail)
    mainDiv.innerHTML = `
    <div class="d-flex flex-column gap-3">
    <div class="card shadow p-3 border-1 rounded-4">
        <div class="d-flex justify-content-between align-items-start">

        <div>
            <span class="badge bg-primary-subtle text-primary mb-2">
                Assignment
            </span>

            <h2 class="fw-bold mb-2">
                ${AssignmentDetail.title}
            </h2>

            <p class="text-muted mb-0">
                ${AssignmentDetail.desc}
            </p>
        </div>

        </div>
    </div>

   <div class="card shadow p-3 border-1 rounded-4">
            <div class="row">
                <div class="col-12">
                    <span class="badge bg-secondary-subtle text-secondary">
                        Assignment Detail
                    </span>
                </div>
            </div>

            <div class="row mt-4">

                <div class="col-4">
                    <div class="d-flex align-items-center gap-3">

                        <i class="bi bi-stopwatch fs-1 text-primary"></i>

                        <div>
                            <small class="fw-bold fs-5 d-block">Time Limit:</small>
                            <span class="fs-6">${AssignmentDetail.time} seconds </span>
                        </div>

                    </div>
                </div>

                <div class="col-4">
                    <div class="d-flex align-items-center gap-3">

                        <i class="bi bi-list-task fs-1 text-secondary"></i>

                        <div>
                            <small class="fw-bold fs-5 d-block">Questions:</small>
                            <span class="fs-6">${AssignmentDetail.NumberOfQuestions} </span>
                        </div>

                    </div>
                </div>

                <div class="col-4">
                    <div class="d-flex align-items-center gap-3">

                        <i class="bi bi-calendar-week fs-1 text-danger"></i>

                        <div>
                            <small class="fw-bold fs-5 d-block">Due Date:</small>
                            <span class="fs-6">${AssignmentDetail.due_date} </span>
                        </div>

                    </div>
                </div>

            </div>

            <hr class="border-secondary opacity-25">

            <div class="d-flex gap-3 justify-content-center">
                <button class="btn btn-secondary">
                    <i class="bi bi-back"> </i>
                Back 
                </button>
                <button id="start-quiz-btn" class="btn btn-success"> 
                    <i class="bi bi-play-fill"> </i>
                Start 
                </button>
             </div>
             <div class="text-center text-muted"> once the quiz start, the timer will run. </div>

        </div>
    </div>
    `;

    mainDiv.querySelector("#start-quiz-btn").addEventListener("click", () => {
        LoadQuestion(ID, AssignmentDetail)
    })
    
}

// this is used to star the question and quiz
async function LoadQuestion(ID, AssignmentDetail) {
    const EntireQnData = await fetchAssignment(ID);


    // here is to load the actual question
    mainDiv.innerHTML = `
    <div class="d-flex flex-column gap-3 p-4">
        <div class="card shadow">
            <h2 class="fw-bold p-3 text-center"> ${AssignmentDetail.title} </h2>
        </div>
        <div class="">
            <div id="Question-Div" class="d-flex flex-column gap-3 p-3"> 
            </div>
        </div>
    </div>

    <div class="text-center">
        
        <button id="submit-btn" class="btn btn-success btn-lg"> 
        Submit 
        <i class="bi bi-file-check fs-6"> </i>
        </button> 
        <div class="text-muted"> Done? Submit now. </div>
        <div class="text-danger" id="special-text"> </div>
    </div>
    
    `

    mainDiv.querySelector("#submit-btn").addEventListener("click", () => {
        if (!SubmitQuestion()) {
            mainDiv.querySelector("#special-text").innerHTML = `
            Please Answer ALL the Questions.
            `
        }
    })

    const QnDiv = mainDiv.querySelector("#Question-Div");

    const QnData = EntireQnData.questions;

    for (let i = 0; i < QnData.length; i++) {
        const EachQn = document.createElement("div");
        if (QnData[i].type === 'LA') {
            EachQn.innerHTML = `
            <div class="card shadow">
                <div class="card-body">

                <div class="d-flex flex-column"> 
                    <label class="fs-4 fw-bold"> Qn${i + 1}. ${QnData[i].title} </label>
                    <label class="fs-6 text-muted"> Your answer: </label>
                    <input class="form-control" id="answer-${i}"> </input>
                    </div>
                </div>
            </div>
            `
        }
        if (QnData[i].type === 'MCQ') {
            EachQn.innerHTML = `
            <div class="card shadow">
                <div class="card-body">

                <div class="d-flex flex-column">
                    <label class="fs-4 fw-bold"> Qn${i + 1}. ${QnData[i].title} </label>
                    <label class="fs-6 text-muted"> Your answer: </label>
                    <div class="option-division"> 
                    </div>
                </div>
            </div>
            `

            const OptionDiv = EachQn.querySelector(".option-division");
            for (let j = 0; j < QnData[i].MCQ.length; j++) {
                const EachOptionDiv = document.createElement("div");
                EachOptionDiv.innerHTML = `
                <div class="d-flex flex-row gap-1">
                <label> <span class="fw-semibold"> ${j+1}. </span> ${QnData[i].MCQ[j].title}</label>
                <input class="form-check-input" type="radio" name="answer-${i}" value=${j}> </input>
                </div>
                `
                OptionDiv.append(EachOptionDiv)
            }
        }

        QnDiv.append(EachQn);
    }

    function SubmitQuestion() {
        // basically read through all the options then mark the MCQ
        // give the mark in terms of MCQ
        const CompletedAssignment = createCompletedAssignment();
        CompletedAssignment.assignment_id = ID

        for (let i = 0; i < QnData.length; i++) {
            const AnsDiv = mainDiv.querySelector(`#answer-${i}`);

            if (AnsDiv == null) {
                const QnAns = mainDiv.querySelector(`input[name="answer-${i}"]:checked`);
                if (QnAns) {
                    CompletedAssignment.question_reply.push(QnAns.value);
                }
                else {
                    return false;
                }
            }
            else {
                CompletedAssignment.question_reply.push(AnsDiv.value);

                if ( AnsDiv.value == "") {
                    return false;
                }
            }
            // if there is an answer:
            
        }

        if (CompletedAssignment.question_reply.length != QnData.length) {
            return false;
        }


        // then do the marking here:
        // check with the original to see which MCQ is correct
        // then write down the question number that is }

        // loop through the entire thing and see lor
        let TotalQn = 0;

        for (let k = 0; k < QnData.length; k++) {
            // system cannot mark.
            if (QnData[k].type === "LA") {
                continue;
            }
            CompletedAssignment.total_marks++;
            if (parseInt(CompletedAssignment.question_reply[k]) == QnData[k].answer) {
                CompletedAssignment.marked_result++;
            }
            else {
                CompletedAssignment.question_wrong.push(k+1);
            }
            
        }
        console.log(CompletedAssignment);
        EndScreen(AssignmentDetail, CompletedAssignment, EntireQnData);
        return true;
    }
}

function EndScreen(Assignment, CompletedAssignment, QuizData) {
    // need to fetch to create an end screen for it:

    fetch("/API/HW/submit", {
        method: "POST",
        body: JSON.stringify({
            content: CompletedAssignment,
            AssignmentID: Assignment.id
        })
    }).then(() => {
        console.log("responded")
    })

    console.log(Assignment, CompletedAssignment)
    mainDiv.innerHTML = `
    <div class="card shadow">
        <div class="card-body">
            <h2 class="fw-bold"> ${Assignment.title} Completed </h2>
            <div class="d-flex flex-column gap-1">
                <div class="text-muted fw-semibold">
                    Marks (MCQ):
                </div>

                <div class="d-flex align-items-center gap-2">
                    <span class="badge bg-success-subtle text-success rounded-circle p-2">
                        <i class="bi bi-check-lg"></i>
                    </span>

                    <div class="fs-3 fw-bold">
                        ${CompletedAssignment.marked_result}
                        <span class="fs-5 fw-normal text-muted">
                            / ${CompletedAssignment.total_marks}
                        </span>
                    </div>
                </div>

                <div class="text-muted fw-semibold">
                    Questions Wronged
                </div>

                <div class="d-flex align-items-center gap-2">
                    <span class="badge bg-danger-subtle text-danger rounded-circle p-2">
                        <i class="bi bi-x-circle"></i>
                    </span>

                    <div class="fs-3 fw-bold">
                        ${CompletedAssignment.question_wrong}
                    </div>
                </div>
            </div>
        </div>
        <button class='btn btn-secondary' id="review-question"> Review Question </button>
    </div>

    
    `

    mainDiv.querySelector("#review-question").addEventListener("click", () => {
        ReviewQuestion(Assignment, CompletedAssignment, QuizData)
    })
}

// role: admin means that it is a teacher role aka can make edit and send it
function ReviewQuestion(AssignmentDetail, CompletedAssignment, EntireQnData ,admin = false) {

    console.log("This is Assignment", AssignmentDetail);
    console.log("This is CompletedAssignment", CompletedAssignment);
    console.log("This is EntireQnData", EntireQnData);


    mainDiv.innerHTML = `
     <div class="d-flex flex-column gap-3 p-4">
        <div class="card shadow">
            <h2 class="fw-bold p-3 text-center"> Reviewing: ${AssignmentDetail.title} </h2>
        </div>
        <div class="">
            <div id="Question-Div" class="d-flex flex-column gap-3 p-3">
            </div>
        </div>
    </div>

    <div class="text-center">
        
        <button id="submit-btn" class="btn btn-success btn-lg">
         ${admin ? "Marked" : "Return To Home"}
        </button>
    </div>
    `;


    const QnDiv = mainDiv.querySelector("#Question-Div");

    const QnData = EntireQnData.questions;
    console.log("This is QnData", QnData);

    for (let i = 0; i < QnData.length; i++) {
        const EachQn = document.createElement("div");
        if (QnData[i].type === 'LA') {
            EachQn.innerHTML = `
            <div class="card shadow">
                <div class="card-body">

                <div class="d-flex flex-column"> 
                    <label class="fs-4 fw-bold"> Qn${i + 1}. ${QnData[i].title} </label>
                    <label class="fs-6 text-muted"> Your answer: </label>
                    <input class="form-control" id="answer-${i}" readonly value="${CompletedAssignment.question_reply[i]}"> </input>
                    </div>
                </div>
            </div>
            `
        }
        if (QnData[i].type === 'MCQ') {
            EachQn.innerHTML = `
            <div class="card shadow">
                <div class="card-body">

                <div class="d-flex flex-column">
                    <label class="fs-4 fw-bold"> Qn${i + 1}. ${QnData[i].title} </label>
                    <label class="fs-6 text-muted"> Your answer: </label>
                    <div class="option-division"> 
                    </div>
                </div>
            </div>
            `

            const OptionDiv = EachQn.querySelector(".option-division");
            for (let j = 0; j < QnData[i].MCQ.length; j++) {
                const EachOptionDiv = document.createElement("div");
                EachOptionDiv.innerHTML = `
                <div class="d-flex flex-row gap-1">
                <label> <span class="fw-semibold"> ${j + 1}. </span> ${QnData[i].MCQ[j].title}</label>
                <input class="form-check-input
                ${parseInt(CompletedAssignment.question_reply[i]) === j ? "studentAnswer" : ""}
                ${QnData[i].answer === j ? "correctAnswer" : ""}"
                type="radio"
                value="${j}"
                disabled
                ${parseInt(CompletedAssignment.question_reply[i]) === j ? "checked" : ""}>
                
                </input>
                </div>
                `
                OptionDiv.append(EachOptionDiv)
            }
        }

        QnDiv.append(EachQn);
    }


}

async function LoadReviewQuestion(assignmentID, AssignmentDetail) {
    console.log("The id is ", assignmentID, AssignmentDetail)



    const EntireQnData = await fetchAssignment(assignmentID);


    
    fetch("/API/HW/getSubmit", {
        method: "POST",
        body: JSON.stringify({
            AssignmentID: assignmentID
        })
    }).then(response => response.json())
        .then(response => {
            console.log(response);
        })

    mainDiv.innerHTML = `
    <div class="card shadow bg-light">
        <div class="card-body">
        </div>
    </div>
    
    
    `
}
