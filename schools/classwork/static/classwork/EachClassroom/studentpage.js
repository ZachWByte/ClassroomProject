
// this page is when you click "Add Students" at the sidebar located there
export function load_page_teacher() {
    // get the information about the webpage:
    fetch("/API/classInfo", {
        method: "POST",
        body: JSON.stringify({
            url: class_url
        })
        // continue here
    })
        .then(response => response.json())
        .then(data => {
            console.log(data);

            // change the division
            load_add_students(data);
        })
}


function load_add_students(data) {
    const mainDiv = document.querySelector('#mainBody');
    mainDiv.innerHTML = ``;
    mainDiv.style.margin = "30px";

    const secondDiv = document.createElement('div');

    secondDiv.innerHTML = `
    <div class="row">
        <div class="col-6"> 
            <div class="card">
                <div class="card-body text-center">
                    <div class="text-muted mb-2 fs-2 fw-bold"> Class Code: </div>

                    <div class="fs-3"> ${data.ClassroomData.classCode} </div>
                    
                </div>  
            </div>
        </div>

        <div class="col-6">
            <div class="card">
                <div class="card-body text-center">
                    <div class="text-muted mb-2 fs-2 fw-bold"> Current Privacy: </div>

                    <div class="fs-3"> ${data.ClassroomData.privacy} </div>
                </div> 
            </div>
        </div>
    </div>

    <div>

        <!-- the teacher section -->
        <table class="table">
            <thead>
                <tr>
                    <th class="text-center" colspan="2"> Teachers </th>
                </tr>
            </thead>

            
            <tbody id="Teacher">
                <tr>
                    <td id="add-teachers" class="text-muted text-center cursor-pointer" colspan="2"> Add Teachers </td>
                </tr>
            </tbody>
        </table>

        <!-- the students section -->
        <table class="table">
            <thead>
                <tr>
                    <th class="text-center" colspan="2"> Students </th>
                </tr>
            </thead>

            
            <tbody id="Student">
                <tr>
                    <td id="add-students" class="text-muted text-center cursor-pointer" colspan="2"> Add Students </td>
                </tr>
            </tbody>
        </table>
    </div>

    `
    const TeacherDiv = secondDiv.querySelector("#Teacher");

    const PeopleData = data.People;
    TableRows(PeopleData.AddingTeachers, TeacherDiv, true);
    
    TableRows(PeopleData.Teachers, TeacherDiv);
    TableRows(PeopleData.MainTeacher, TeacherDiv);
    

    const StudentDiv = secondDiv.querySelector("#Student");
    TableRows(PeopleData.AddingStudents, StudentDiv, true);
    TableRows(PeopleData.Students, StudentDiv);
    



    // if add teacher is clicked:
    TeacherDiv.querySelector("#add-teachers").addEventListener("click", () => {
        AddPeopleModal(mainDiv);
        console.log("Example");
    })

    mainDiv.append(secondDiv);
}

function AddPeopleModal(mainDiv) {
    const secDiv = document.createElement("div");
    secDiv.innerHTML = `
    <div id="myModal" class="modal modal-lg" tabindex="-1">
        <div class="modal-dialog" >
            <div class="modal-content">
                <div class="modal-header">
                    <h4 class="modal-title">Add People</h4>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body" style="min-height: 200px">
                    <div class="input-group"> 
                        <input id="searchPeople-input" class="form-control" placeholder="Search"> </input>
                        <button class="btn btn-primary btn-sm" id="searchPeople-btn"> Search </button>
                    </div>
                    <table id="searchPeople-result" class="table" style="margin-top: 20px">
                        <tr>
                            <th> Name: </th>
                            <th> Email: </th>
                            <th> Added / Status: </th>
                        </tr>
                    </table>
                </div>
                <div class="modal-footer">
                    <small class="text-muted"> Can't find student? </small>
                </div>
            </div>
        </div>
    </div>
    `

    secDiv.querySelector('#searchPeople-btn').addEventListener("click", () => {
        // query for the list of poeple with the current value"
        fetch("/API/searchpeople", {
            method: "POST",
            body: JSON.stringify({
                search: secDiv.querySelector("#searchPeople-input").value,
                classRoomID: class_id
            })
        }).then(response => response.json())
            .then(info => {
                console.log(info)
                // for each of the User will add
                const resultDiv = secDiv.querySelector("#searchPeople-result");
                for (let i = 0; i < info.length; i++) {
                    const userdata = info[i].user_data;
                    const EachPeopleDiv = document.createElement("tr");

                    // this is for the status
                    let status = info[i].user_status;
                    if (status == "") {
                        status = `
                        <div class="input-group">
                        <button data-role="AT" data-personID="${userdata.id}"
                        class="invite-${i} btn btn-sm btn-primary"> Invite as Teacher </button>
                        <button data-role="AS" data-personID="${userdata.id}"
                        class="invite-${i} btn btn-sm btn-secondary"> Invite as Student </button>
                        </div>
                        `;



                    }

                    EachPeopleDiv.innerHTML = `
                    <td >
                        ${userdata.email}
                    </td>
                    <td>
                        ${userdata.title} ${userdata.first_name} ${userdata.last_name}
                    </td>
                    <td>
                        ${status}
                    </td>
                    `

                    // when onclick changes the person:
                    EachPeopleDiv.querySelectorAll(`.invite-${i}`).forEach(RoleBtn => {
                        RoleBtn.addEventListener("click", function () {

                            fetch("/API/rolepeople", {
                                method: "POST",
                                body: JSON.stringify({
                                    roomID: class_id,
                                    peopleID: this.dataset.personid,
                                    newID: this.dataset.role
                                })
                            }).then(() => {
                                EachPeopleDiv.innerHTML = ``;
                                // then create for that particular student

                                // TODO

                            })

                        });
                    })

                    resultDiv.append(EachPeopleDiv);
                }

            })
    })


    mainDiv.append(secDiv);

    const modalElement = secDiv.querySelector("#myModal");
    const modal = new bootstrap.Modal(modalElement);

    modalElement.addEventListener("hidden.bs.modal", () => {
        console.log("ran");
        load_page_teacher();
    });

    modal.show();
}

function TableRows(PeopleDataArray, TBody, adding = false) {
    for (let i = 0; i < PeopleDataArray.length; i++) {
        const TH = document.createElement("tr");

        let PendingText = ``;
        let MutedText = ``;
        let RemoveAdditionBtn = ``;
        // if adding student will add a pending:
        if (adding) {
            PendingText = `<span class="text-muted"> (pending) </span>`;
            MutedText = `class="text-muted"`;
            RemoveAdditionBtn = `
                <button class="btn btn-danger btn-sm float-end" style="margin-left: 10px;">
                    Remove Invite
                </button>
                `;
        }

        TH.innerHTML = `
            <td ${MutedText} style="width: 35%">${PeopleDataArray[i].UserData.first_name} ${PeopleDataArray[i].UserData.last_name}</td>
            <td ${MutedText}>${PeopleDataArray[i].Role} ${PendingText} ${RemoveAdditionBtn}</td>`;

        if (adding) {
            TH.querySelector('.btn-danger').addEventListener("click", () => {
                fetch("/API/rolepeople", {
                    method: "POST",
                    body: JSON.stringify({
                        roomID: class_id,
                        peopleID: PeopleDataArray[i].UserData.id,
                        newID: "R"
                    })
                })
                    .then(() => {
                        TH.innerHTML = ``;
                    })

            })
        }

        TBody.prepend(TH);
    }
}