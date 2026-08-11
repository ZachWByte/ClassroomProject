document.addEventListener("DOMContentLoaded", () => {
    console.log("Javascript Loaded");
    Test();
})

async function Test() {
    const mainBody = document.querySelector('#mainBody');

    const [response1, response2] = await Promise.all([
        fetch("/API/classTeach", {method : "POST"}),
        fetch("/API/classStudent", { method: "POST" })
    ]);

    const classroom1 = await response1.json();
    const classroom2 = await response2.json();
    
            // loop through all the classess
            const ClassRoomDiv = document.createElement('div');
            ClassRoomDiv.innerHTML = `
            <div class="container border border-dark shadow border-2 p-3" style="max-width: 75%">
                <label class="fs-2 fw-bold pb-2 text-center"> My Classes (Teacher): </label>
                <div id="classroom-storage" class="row">
                </div>

                <hr class="my-4 fw-bold">

                <label class="fs-2 fw-bold pb-2 text-center"> My Classes (Student): </label>
                <div id="classroom-storage2" class=row>
                </div>
            </div>
            
            `

    Load_Classes(classroom1, ClassRoomDiv.querySelector("#classroom-storage"));
    Load_Classes(classroom2, ClassRoomDiv.querySelector("#classroom-storage2"));

    function Load_Classes(classroom, mDiv) {
        for (let i = 0; i < classroom.length; i++) {
            const EachClassRoomDiv = document.createElement('div');
            EachClassRoomDiv.classList.add("col-3");
            EachClassRoomDiv.innerHTML = `
                    <div class="card rounded-3 shadow-sm bg-light" style="min-height: 200px" id="classroom-${i}">
                        <div class="card-body">
                            <h3 class="card-title fw-semibold mb-1"> ${classroom[i].name} </h3>
                            <hr class="my-2">
                            <span class="badge bg-primary-subtle text-primary">
                                ${classroom[i].subject} 
                            </span>
                            <div>
                                <small class="text-muted"> ${classroom[i].main_teacher.title} ${classroom[i].main_teacher.first_name} 
                                ${classroom[i].main_teacher.last_name}  </small>
                                <div> ${classroom[i].desc} </div>
                            </div>
                        </div>
                    </div>
                `;

            const EachClassDiv = EachClassRoomDiv.querySelector(`#classroom-${i}`);
            EachClassDiv.addEventListener("click", () => {
                window.location.href = `/class/${classroom[i].classURL}`;
            });
            EachClassDiv.style.cursor = "pointer";

            mDiv.append(EachClassRoomDiv);
        }

        mainBody.append(ClassRoomDiv);
}

}