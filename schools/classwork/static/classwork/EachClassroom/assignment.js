
export function getCookie(name) {
	let cookieValue = null;

	if (document.cookie && document.cookie !== "") {
		const cookies = document.cookie.split(";");

		for (let cookie of cookies) {
			cookie = cookie.trim();

			if (cookie.startsWith(name + "=")) {
				cookieValue = decodeURIComponent(
					cookie.substring(name.length + 1)
				);
				break;
			}
		}
	}

	return cookieValue;
}
export function fetchAssignment(assignment_id) {
	return fetch("/API/HW/get", {
		headers: {
			"Content-Type": "application/json",
			"X-CSRFToken": getCookie("csrftoken"),
		},
		method: "POST",
		body: JSON.stringify({
			id: assignment_id
		})
	}).then(response => response.json())
		.then(data => {
			const assignment = createAssignment();
			assignment.title = data.title;
			assignment.description = data.desc;
			assignment.due_date = data.due_date.substring(0, 19);
			assignment.class_id = data.classid;
			assignment.id = data.id;
			assignment.timer = data.time;
			assignment.ending_comments = data.ending_comments;

			// loop through the array:
			const qns = [];
			const qnArr = data.questions;
			console.log(qnArr);

			for (let i = 0; i < qnArr.length; i++) {

				// if it is an MCQ:
				let ChoiceArr = [];
				let answer = 0;
				if (qnArr[i].type === "MCQ") {
					for (let j = 0; j < qnArr[i].QnData.length; j++) {
						ChoiceArr.push({
							id: qnArr[i].QnData[j].id,
							title: qnArr[i].QnData[j].optionTitle
						})
						if (qnArr[i].QnData[j].isCorrect) {
							answer = j;
						}
					}
				}


				qns.push({
					title: qnArr[i].QnTitle,
					answer: answer,
					id: qnArr[i].id,
					type: qnArr[i].type,
					MCQ: ChoiceArr
				})

			}
			assignment.questions = qns;

			return assignment;
		})
}

export function createAssignment() {
	return {
		title: "",
		description: "",
		due_date: "",
		questions: [],
		id: -1,  // THE ID is orginally -1, after saving it will be a value.
		classid: class_id,
		timer: 0,    // this is about the timer
		ending_comments: "",
		publish: 0 // when this is set to 1 it means it is getting published...
	}
}

export function createCompletedAssignment() {
	return {
		assignment_id: -1, // this is the ID of the assigmnet
		question_reply: [], // first question will be first element of the array...
		question_feedback: [],

		// this is for the MCQ section:
		marked_result: 0,
		total_marks: 0,
		question_wrong: [], // list down the quesiton number that are wrong (these are only applicable for MCQ)
	}
}
