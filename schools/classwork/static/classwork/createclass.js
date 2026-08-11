document.addEventListener("DOMContentLoaded", () => {
    console.log("Javascript Loaded");
    LoadCreatePage();
})

function LoadCreatePage() {
    const mainBody = document.querySelector("#mainBody");
    mainBody.innerHTML = `
    <div class="card w-50 mx-auto shadow gap-3" style="padding: 30px;">
        <h2 class="card-title"> Create a Class: </h2>


        <div class="d-flex align-items-center gap-3 ">
            <label class="form-label" style="width: 120px;"> Name: </label>
            <input id="CR_Name" class="form-control" name=""> </input>
        </div>

        <div class="d-flex align-items-center gap-3 ">
            <label class="form-label" style="width: 120px;"> Subject: </label>
            <input id="CR_Subject" class="form-control" name=""> </input>
        </div>

        <div class="d-flex align-items-center gap-3">
            <label class="form-label" style="width: 120px;"> Description: </label>
            <textarea id="CR_Desc" class="form-control" style="height: 200px;"> </textarea>
        </div>

        


        <div class="mb-3">
            <label class="form-label fw-semibold"> Privacy Settings: </label>

            <div class="d-flex gap-3">
                <label class="border rounded px-3 py-2 d-flex align-items-center gap-2" style="cursor:pointer;">
                    <input value="PUBLIC" class="form-check-input" type="radio" name="CR_Privacy"> </input>
                    <span> Public </span>
                </label>

                <label class="border rounded px-3 py-2 d-flex align-items-center gap-2" style="cursor:pointer;">
                    <input value="CODE" class="form-check-input" type="radio" name="CR_Privacy"> </input>
                    <span> Join with Code </span>
                </label>

                <label class="border rounded px-3 py-2 d-flex align-items-center gap-2" style="cursor:pointer;">
                    <input value="INVITE" class="form-check-input" type="radio" name="CR_Privacy" checked> </input>
                    <span> Invite Only </span>
                </label>

                
            </div>
            <small class="text-muted"> Able to Change Later. </small>
        </div>

        <div class="mx-auto">
            <button id="submit-btn" class="btn btn-primary"> Create </button>
        </div>
    </div>
    
    
    `
    mainBody.querySelector("#submit-btn").addEventListener("click", () => {

        // do a check if name is empty re render and tell it to insert name

        fetch("/class/create/API", {
            method: "POST",
            body: JSON.stringify({
                name: mainBody.querySelector("#CR_Name").value,
                desc: mainBody.querySelector("#CR_Desc").value,
                sbj: mainBody.querySelector("#CR_Subject").value,
                type: mainBody.querySelector('input[name="CR_Privacy"]:checked').value
            })
        }).then(response => response.json())
            .then(classRoomData => {
                console.log("Classroom Created!")
                console.log(classRoomData.success)

                // 1 means it was a success
                if (classRoomData.success == 1) {
                    // after creating class, get the data back and redirect you to the new class:
                    console.log(classRoomData.class_url);

                    // then redirect to the class URL
                    window.location.href = `/class/${classRoomData.class_url}`
                }
                

            });
            
    })
}