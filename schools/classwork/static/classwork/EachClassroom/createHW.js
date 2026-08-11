import { fetchAssignment, createAssignment, getCookie  } from "./assignment.js";

const CSRF_TOKEN = getCookie("csrftoken");


export function load_create_work() {
	load_first_page();
}


// this convert the python's assignment to 


function load_first_page(Assignment = createAssignment()) {
	const mainDiv = document.querySelector('#mainBody');

	console.log(Assignment);

	mainDiv.innerHTML =
		`
	<div style="margin: 20px;">
	<div class="card p-3" style="gap: 20px">
		<h3 class="fw-semibold text-center p-4"> Create Homework </h3>

		<div class="d-flex align-items-center">
			<label for="A-Title" class="form-label fw-bold" style="width: 140px"> Title: </label>
			<input id="A-Title" class="form-control" value="${Assignment.title}"/>
		</div>

		<div class="d-flex align-items-center">
			<label for="A-Desc" class="form-label fw-bold" style="width: 140px"> Description: </label>
			<textarea id="A-Desc" class="form-control">${Assignment.description}</textarea>
		</div>

		<div class="input-group mb-3">
			<span class="input-group-text fw-bold" style="width: 120px">Due Date</span>
			<input id="A-dueDate"  type="datetime-local" class="form-control" value=${Assignment.due_date}>
		</div>

		<div class="mx-auto">
			<button id="save-btn" class="btn btn-secondary"> Save as Draft </button> 
			<button id="next-btn" class="btn btn-primary"> Next </button>
		</div>
	</div>
	</div>
	`

	function SaveDataLocal() {
		Assignment.title = mainDiv.querySelector("#A-Title").value;
		Assignment.description = mainDiv.querySelector("#A-Desc").value;
		Assignment.due_date = mainDiv.querySelector("#A-dueDate").value;
	}

	mainDiv.querySelector("#save-btn").addEventListener("click", () => {
		SaveDataLocal();
		SaveAssignment(Assignment);
	})

	mainDiv.querySelector("#next-btn").addEventListener("click", () => {
		SaveDataLocal();
		load_second_page(Assignment);
	})
}

function load_second_page(Assignment = createAssignment()) {
	const mainDiv = document.querySelector('#mainBody');

	mainDiv.innerHTML = `
	
	<div style='margin: 20px'>
		<div class="card" style="20px;">
			<h3 class="fw-semibold text-center p-4"> Create Homework </h3>

			<div id="qn-box">
			</div>

			<div class="mx-auto" style="margin: 2%">
				<button id="long-answer-btn" class="btn btn-outline-primary" > Create Long Answer </button>
				<button id="mcq-btn" class="btn btn-outline-success"> Create MCQ </button>
			</div>
			<div class="mx-auto" style="margin: 2%;">
				<button id="save-btn" class="btn btn-secondary"> Save as Draft </button>
				<button id="last-btn" class="btn btn-outline-secondary"> Back </button>
				<button id="next-btn" class="btn btn-primary"> Next </button>
			</div>
		</div>
	</div>
	`

	let i = 0;

	// ================= LONG ANSWER ================= //
	mainDiv.querySelector("#long-answer-btn").addEventListener("click", () => CreateLongAnswer());

	function CreateLongAnswer(question = {
		id: -1, title: "",
	}) {
		// each-question-div can be used to access:
		const qnDiv = document.createElement("div");
		qnDiv.innerHTML = `
		<div class="each-question-div card each-question-long" style="padding: 20px; margin: 20px;">
			<div class="d-flex align-items-center">
				<label class="qn-number form-label fw-bold" style="min-width: 100px"> Question: </label>
				<input data-questionid=${question.id} class="form-control" type="text" value="${question.title}"> </input>
			</div>
			<button class="btn-danger btn mx-auto" style="max-width: 100px; margin-top: 10px;"> Delete </button>
		</div>
		`;

		qnDiv.querySelector("button").addEventListener("click", () => {
			qnDiv.remove();
			updateQnNumber();
		})

		mainDiv.querySelector("#qn-box").append(qnDiv);
		updateQnNumber();
	}

	// ==================  MCQ =======================   //
	mainDiv.querySelector("#mcq-btn").addEventListener("click", () => CreateMCQ());

	// remember to add the Data and stuff also, and the radiobox if there is 
	
	function CreateMCQ(question = {
		answer: 0,
		title: "",
		type: "MCQ",
		MCQ: [],
		id: -1
	}) {
		const qnDiv = document.createElement("div");
		qnDiv.innerHTML = `
		<div class="card each-question-div each-question-mcq" style="padding: 20px; margin: 20px;">
			<div class="d-flex align-items-center">
				<label class="qn-number form-label fw-bold" style="min-width: 100px"> Question: </label>
				<input data-questionid=${question.id} class="form-control" type="text" value="${question.title}"> </input>
			</div>

			<!-- this is where all the new options go -->
			<div class="newQnBox d-flex flex-column gap-1 p-1">

			</div>

			<div class="mx-auto" style="margin-top: 10px;">
				<button class="btn btn-outline-danger btn-removeOption"> Remove Option </button>
				<button class="btn btn-info btn-addOption"> Add Option </button>
				<button class="btn-danger btn"> Delete </button>
			</div>
		</div>
		`;

		let OptionNumber = 1;
		const RemoveOptionBtn = qnDiv.querySelector('.btn-removeOption');
		RemoveOptionBtn.style.display = "none";


		// add the option everytime you already did:
		for (let j = 0; j < question.MCQ.length; j++) {
			addOption(question.MCQ[j], question.answer == j);
		}

		// if there are no previous option:
		if (question.MCQ.length == 0) {
			addOption();
		}
		
		function addOption(eachMCQ = {
			title: "",
			id: -1,
		}, checked = false) {
			const newOption = document.createElement("div");
			newOption.innerHTML = `
			<div class="d-flex align-items-center" style="gap: 5px; margin: 5px"> 
				<label class="form-label"> Option ${OptionNumber} </label>
				<input type='text' data-questionid=${eachMCQ.id} value="${eachMCQ.title}" class="form-control" style="width: 150px"/>
				<input type='radio' ${checked ? "checked" : ""} class="form-check-input" name="mcq"/>
			</div>
			`;

			qnDiv.querySelector('.newQnBox').append(newOption);
			OptionNumber++;
			showRemoveOption();
		}

		qnDiv.querySelector('.btn-addOption').addEventListener("click", () => {
			addOption();
			updateQnNumber();
		})

		



		// a bit lazy, but currently can only remove the last child
		RemoveOptionBtn.addEventListener("click", () => {
			qnDiv.querySelector('.newQnBox').lastElementChild.remove();
			OptionNumber--;
			showRemoveOption();
		})

		function showRemoveOption() {
			if (OptionNumber <= 2) {
				RemoveOptionBtn.style.display = "none";
			}
			else {
				RemoveOptionBtn.style.display = "";
			}
		}


		mainDiv.querySelector("#qn-box").append(qnDiv);
		updateQnNumber();
	}

	function updateQnNumber() {
		let index = 1;
		mainDiv.querySelector("#qn-box").querySelectorAll(".each-question-div").forEach((question, index) => {

			// set each of the Question Number (this is visible)
			question.querySelector(".qn-number").innerHTML =
				`Question ${index + 1}`;

			question.querySelector('input[type="text"]').name = `question-${index + 1}-question`;
			// if it is Long Question: only need to set the question
			if (question.classList.contains("each-question-long")) {

				// in case i want to do other stuff here in the future
			}
			else if (question.classList.contains("each-question-mcq")) {

				console.log("got MCQ")
				const OptionDiv = question.querySelector('.newQnBox');

				// this is for the individual pressure
				OptionDiv.querySelectorAll('input[type="text"]').forEach((OptionTag, OptionIndex) => {
					OptionTag.name = `question-${index + 1}-option-${OptionIndex+1}`
				})

				OptionDiv.querySelectorAll('input[type="radio"]').forEach((radioElement, radioIndex) => {
					radioElement.name = `question-${index + 1}-answer`;
					radioElement.value = `${radioIndex}`;  // this should be the one u access
				});
			}
			
			

		});

		// need to update the radiobox if there is:
		// check wih 
		
	}

	// ========== THIS IS TO LOAD THE DATA ============= \\
	function LoadData() {
		for (let i = 0; i < Assignment.questions.length; i++) {
			if (Assignment.questions[i].type == "LA") {
				CreateLongAnswer(Assignment.questions[i]);
			}
			else if (Assignment.questions[i].type == "MCQ") {
				CreateMCQ(Assignment.questions[i]);
			}
		}
	}
	LoadData();


	function SaveDataLocal() {
		// TODO: need to clear the original 
		Assignment.questions.length = 0;
		
		// get the 
		mainDiv.querySelector("#qn-box").querySelectorAll(".each-question-div").forEach((questionDiv, index) => {
			// check whether it is a long answer or an MCQ:
			console.log("here")

			console.log(index+1)
			let eachQuestion = {
				title: questionDiv.querySelector(`[name="question-${index + 1}-question"]`)?.value,
				answer: 0,
				MCQ: [],
				type: "",
				id: questionDiv.querySelector(`[name="question-${index + 1}-question"]`)?.dataset.questionid
			}


			if (questionDiv.classList.contains("each-question-long")) {
				eachQuestion.type = "LA";
			}
			else if(questionDiv.classList.contains("each-question-mcq")) {
				eachQuestion.type = "MCQ";
				
				const OptionDiv = questionDiv.querySelector('.newQnBox');

				// loop through until it breaks (the option)
				let optionIndex = 1;
				while (true) {
					// then get the value of the item:
					const Option = {
						id: -1,
						title: "",
					}

					const OptionInput = OptionDiv.querySelector(`[name="question-${index + 1}-option-${optionIndex}"]`)
					
					if (!OptionInput) {
						break;
					}
					Option.title = OptionInput.value; // set the value of the item
					Option.id = OptionInput.dataset.questionid;
					eachQuestion.MCQ.push(Option);
					optionIndex++;
				}

				// do a check that there what if there

				const correctAnswer = OptionDiv.querySelector(`[name="question-${index + 1}-answer"]:checked`);

				if (!correctAnswer) {
					// return some error here:
					// please mark the correct answer!
					console.log("error");
				}
				else {
					eachQuestion.answer = correctAnswer.value;

				}
			}

			// do not redirect after saving the assignment
			Assignment.questions.push(eachQuestion);
			
		});
		
	}

	mainDiv.querySelector("#last-btn").addEventListener("click", () => {
		SaveDataLocal();
		load_first_page(Assignment);
	})

	mainDiv.querySelector("#save-btn").addEventListener("click", () => {
		SaveDataLocal();
		SaveAssignment(Assignment);
	})
	mainDiv.querySelector("#next-btn").addEventListener("click", () => {
		SaveDataLocal();
		load_third_page(Assignment);
	})
}

function load_third_page(Assignment = createAssignment()) {
	const mainDiv = document.querySelector('#mainBody');

	// publish work
	// maybe timer? (set timer) and possible other comments i guess...
	mainDiv.innerHTML = `
	
	<div style='margin: 20px'>
		<div class="card" style="20px;">
			<h3 class="fw-semibold text-center p-4"> Create Homework </h3>

			<div id="Adjust">
				<div class="input-group w-50 mx-auto">
					<label class="input-group-text fw-bold" for="timer"> Timer (in Seconds): </label>
					<input id="timer" class="form-control" type="number" value="${Assignment.timer}" name="timer"> </input>
					
				</div>
				<small class="d-block w-50 mx-auto text-muted"> Set as 0 for Infinite Time. </small>
			</div>

			<div class=" w-75 mx-auto">
				<label class="input-group-text fw-bold" for="final_desc"> Final Description: </label>
				<textarea id="final_desc" class="form-control" name="final_desc"> ${Assignment.ending_comments} </textarea>
			</div>

			<div class="mx-auto" style="margin-top: 2%;">
				<button id="save-btn" class="btn btn-secondary"> Save as Draft </button>
				<button id="last-btn" class="btn btn-outline-secondary"> Back </button>
				<button id="publish-btn" class="btn btn-success"> Publish </button>
			</div>
			<small class="mx-auto text-muted"> You cannot edit after you publish. </small>
		</div>
	</div>
	`;

	function SaveDataLocal() {
		// TODO: to save the location
		Assignment.ending_comments = mainDiv.querySelector("#final_desc").value;
		Assignment.timer = mainDiv.querySelector('#timer').value;
	}

	mainDiv.querySelector("#save-btn").addEventListener("click", () => {
		SaveDataLocal();
		SaveAssignment(Assignment);
	})
	mainDiv.querySelector("#last-btn").addEventListener("click", () => {
		SaveDataLocal();
		load_second_page(Assignment);
	})
	mainDiv.querySelector("#publish-btn").addEventListener("click", () => {
		Assignment.publish = 1;
		SaveDataLocal();
		SaveAssignment(Assignment);
	})
	/*
	SaveDataLocal();
	load_first_page(Assignment);
})

mainDiv.querySelector("#save-btn").addEventListener("click", () => {
	SaveDataLocal();
	SaveAssignment(Assignment);
})
mainDiv.querySelector("#next-btn").addEventListener("click", () => {
	SaveDataLocal();
	load_third_page(Assignment); */
}


// this is called when you want to save Assignment (so it fetches the API)
function SaveAssignment(Assignment, redirect=true, upload=false) {
	// save then redirect back you to Test1
	console.log(Assignment);
	fetch("/API/HW/create", {
		method: "POST",
		body: JSON.stringify(Assignment)
	}).then(response => response.json())
		.then(IDList => {
			console.log(IDList);

			// now assign to the stuff to prevent shit from happening:
			Assignment.id = IDList.AssignmentID;

			const QuestionID = IDList.QuestionID;
			let j = 0;
			for (const item of QuestionID) {
				if (typeof item === "object" && item !== null) {
					Assignment.questions[j].id = item.Id;

					for(let i = 0; i < item.OptionId.size; i++) {
						Assignment.questions[j].MCQ[i].id = item.OptionId[i];
					}

				} else {
					Assignment.questions[j].id = item;
				}
				j++;
			}

			load_first_page(Assignment);

			// simply jsut reload the 2nd page with the new assignment

			// after i reassign i need to manually update each dataset.id to be the new ID so it doesn't crash...
			// now i need to reassign PAINAIANIANI
			// may wnat to try with mcq first

		})
}


// TODO: fix it such that if there is no due date is ok.
// TODO: fix it such that when saving (use a global let saving flag to be true or false)



// ============ THIS IS THE DRAFT PAGE =========== \\
export function load_view_work_draft() {

	fetch("/API/HW/draft", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			"X-CSRFToken": CSRF_TOKEN,
		},
		body: JSON.stringify({
			id: class_id
		})
	}).then(response => response.json())
		.then(data => {
			console.log(data);
			Load_Draft(data);
	})

}

function Load_Draft(data) {
	const mainDiv = document.querySelector('#mainBody');

	mainDiv.innerHTML = `
	<div class="card">
		<h2 class="fw-bold text-center" style="margin-top: 10px; margin-bottom: 10px; padding: 0px;"> Drafts </h2>
		<hr style="margin: 5px;">
		<div class="card-body" id="draft-display"> 
		</div>
	<div>
	`

	const DraftDisplay = mainDiv.querySelector("#draft-display");

	if (data.length == 0) {
		DraftDisplay.innerHTML = `<h5 class="fw-semibold text-center"> --No Drafts-- </h5>`
	}


	for (let i = 0; i < data.length; i++) {
		const EachDraft = document.createElement("div");
		EachDraft.style.marginBottom = "10px";
		EachDraft.style.marginTop = "10px";
		EachDraft.innerHTML = `
		<div class="card rounded-4 bg-light p-2 m-2">
			<h3 class="fw-bold"> ${data[i].title} </h3>
			<div> <strong> Description: </strong> ${data[i].desc} </div>
			<div> <strong> Number of Questions: </strong> ${data[i].NumberOfQuestions} </div>
			<div> <strong> Due Date: </strong> ${data[i].due_date} </div>
			<div> </div>
			
			<div class="position-absolute top-0 end-0 m-3">
				<button class="btn btn-primary btn-edit">
					Edit
					<i class="bi bi-pencil"></i>
				</button>
				<button class="btn btn-danger btn-delete">
					Delete
					<i class="bi bi-trash"></i>
				</button>
			</div>
		</div>
		`
		EachDraft.querySelector('.btn-delete').addEventListener("click", () => {
			if (confirm("Are you sure you want to delete this assingment. It cannot be Undone.")) {
				fetch("/API/HW/delete", {
					headers: {
						"Content-Type": "application/json",
						"X-CSRFToken": CSRF_TOKEN,
					},
					method: "POST",
					body: JSON.stringify({
						id: data[i].id
					})
				})
					.then(() => {
						console.log("Deleted!");
						EachDraft.classList.add("removeDiv");
						EachDraft.addEventListener("animationend", () => {
							EachDraft.remove();
						})
					})
			}
		})

		EachDraft.querySelector('.btn-edit').addEventListener("click", () => {

			// create the assignment:
			console.log(data[i].id);

			fetchAssignment(data[i].id).then(assignment => {
				load_first_page(assignment);
			});
			// then load
		})

		DraftDisplay.append(EachDraft);
	}


}