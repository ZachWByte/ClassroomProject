document.addEventListener("DOMContentLoaded", () => {
    console.log("managed to load.");
    getData();
})

function getData() {
    fetch("/API/joinclassdata", {
        method: "POST",
        body: JSON.stringify({
            content: "send"
        })
    }).then(response => response.json())
      .then(data1 => {
          load_joinClasses(data1);

          // then after that i must fetch public classess
      });

}

function load_joinClasses(data) {
    const mainBody = document.querySelector("#mainBody");

    // create the HTML:

    function make_table(TheData, teacher=true) {

        const HTML_Holder = document.createElement("table");
        HTML_Holder.classList.add("table");

        HTML_Holder.innerHTML = `
        <thead>
            <tr>
                <th style="width: 20%">Name:</th>
                <th style="width: 5%">Subject: </th>
                <th style="width: 30%" >Description:</th>
                <th style="width: 15%">Person:</th>
                <th>Status: </th>
            </tr>
        </thead>
        <tbody>
        </tbody>
        
        `
        const InviteType = teacher ? "Teacher" : "Student";

        const tbody = HTML_Holder.querySelector("tbody");

        // append to it Nothing found:
        if (TheData.length == 0) {
            const NothingFoundDiv = document.createElement("tr");
            NothingFoundDiv.innerHTML = `<td colspan="5" class="text-center fw-bold"> ---- No Invites Yet ---- </td>`
            tbody.append(NothingFoundDiv);
        }


        for (let i = 0; i < TheData.length; i++) {
            const eachDiv = document.createElement("tr");
            eachDiv.innerHTML = `
            <td> ${TheData[i].name} </td>
            <td class="text-muted"> ${TheData[i].subject} </td>
            <td class=""> ${TheData[i].desc} </td>
            <td> ${TheData[i].main_teacher.format_name} </td>
            <td> 
                <button id="accept-btn-${InviteType}-${i}" class="btn btn-primary btn-sm"> Accept Invite as ${InviteType} </button>
                <button id="reject-btn-${InviteType}-${i}" class="btn btn-danger btn-sm"> Reject Invite </button>
            </td>
            `

            eachDiv.querySelector(`#accept-btn-${InviteType}-${i}`).addEventListener("click", () => {
                // if i accept then need to change
                fetch("/API/rolepeople", {
                    method: "POST",
                    body: JSON.stringify({
                        peopleID: current_USERID,
                        roomID: TheData[i].id,
                        newID: teacher ? "T" : "S"
                    })
                }).then(() => {
                    eachDiv.classList.add("removeDiv");
                    eachDiv.addEventListener("animationend", () => {
                        eachDiv.remove();
                    })
                })
            })

            eachDiv.querySelector(`#reject-btn-${InviteType}-${i}`).addEventListener("click", () => {
                // if i accept then need to change
                fetch("/API/rolepeople", {
                    method: "POST",
                    body: JSON.stringify({
                        peopleID: current_USERID,
                        roomID: TheData[i].id,
                        newID: "R"
                    })
                }).then(() => {
                    eachDiv.classList.add("removeDiv");
                    eachDiv.addEventListener("animationend", () => {
                        eachDiv.remove();
                    })
                })
            })

            

            tbody.append(eachDiv);
        }
        return HTML_Holder;
    }



    mainBody.innerHTML = `
    <h1 class="fw-bold"> Classes Invited: </h1>
    <div class="card shadow mx-auto" style="width: 90%; margin: 2.5%; padding: 2.5%">
        <div id="TeacherAddDiv" style="padding-bottom: 50px;">
            <h3 class="fw-bold"> Invites Recieved (for Teachers): </h3>

        </div>
        <div id="StudentAddDiv">
            <h3 class="fw-bold"> Invites Recieved (for Students): </h3>
        </div>
    </div>
    `

    mainBody.querySelector('#TeacherAddDiv').append(make_table(data.added_asTeacher, true))
    mainBody.querySelector('#StudentAddDiv').append(make_table(data.added_asStudent, false))
}