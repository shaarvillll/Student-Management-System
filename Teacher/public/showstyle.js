console.log("Attendance JS file loaded");
let presentbutton = document.getElementsByClassName("toggle-present");
let absentbutton = document.getElementsByClassName("toggle-absent");
let submitButton = document.getElementById("submitAttendanceBtn");
console.log(submitButton);
let attendanceArray = [];
function updateAttendance(studentId, status) {
    let index = attendanceArray.findIndex((student) => {
        return student.studentId === studentId;
    });
    if (index !== -1) {
        attendanceArray[index].status = status;
    } else {
        attendanceArray.push({
            studentId: studentId,
            status: status
        });
    }
    let buttons = document.querySelectorAll(
        `.toggle-btn[data-id="${studentId}"]`
    );

    buttons.forEach((button) => {
        button.classList.remove("is-active");

        if (button.dataset.action === status.toLowerCase()) {
            button.classList.add("is-active");
        }
    });
    console.log(attendanceArray);
}
for (let i = 0; i < presentbutton.length; i++) {
    presentbutton[i].addEventListener("click", () => {
        updateAttendance(presentbutton[i].dataset.id, "Present");
    });
}
for (let i = 0; i < absentbutton.length; i++) {
    absentbutton[i].addEventListener("click", () => {
        updateAttendance(absentbutton[i].dataset.id, "Absent");
    });
}
async function submitAttendance() {
    let totalStudents = presentbutton.length;
    if (attendanceArray.length !== totalStudents) {
        document.getElementById("attendanceMessage").textContent =
            "Please mark attendance for every student before submitting.";
        return;
    }
    let response = await fetch("/attendance", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            attendanceArray: attendanceArray,
            teacherClassId: teacherClassId
        })
    });
    let result = await response.json();
    console.log(result);
    if (response.ok) {
    document.getElementById("attendanceMessage").textContent =
        "Attendance marked successfully!";

    setTimeout(() => {
        window.location.reload();
    }, 1000);
}
}
submitButton.addEventListener("click", () => {
    submitAttendance();
    console.log("submit button is pressed.")
});