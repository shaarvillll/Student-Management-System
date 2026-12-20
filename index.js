const express = require("express");
const app = express();
const bcrypt = require("bcryptjs");
const port = 3000;
const path = require("path");
const mysql = require("mysql2");
app.use(express.json())
app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));
app.set("views", [
    path.join(__dirname, "login", "views"),
    path.join(__dirname, "Admin", "views"),
    path.join(__dirname, "Teacher", "views")
]);
app.use("/login", express.static(path.join(__dirname, "login", "public")));
app.use("/admin", express.static(path.join(__dirname, "Admin", "public")));
app.use("/teacher", express.static(path.join(__dirname, "Teacher", "public")));
app.listen(port, () => console.log("server is listening on port."));
app.get("/", (req, res) => {
    res.render("login");
});
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  database: 'student_management',
  password: "shaarvillll"
}).promise();
app.post("/login", async (req, res) => {
    try {
        let { role, username, password } = req.body;
        //console.log(username);
        //console.log(password);
        //console.log(role);
        if(!role || !username || !password) {
            res.status(400).send("please fill all the fields");
            return ;
        }
        let q = "";
        if(role === "admin") {
            q = "select * from admins where username = ?";
        }else if(role === "teacher") {
            q = "select * from teachers where username = ?";
        }else {
            res.status(400).send("invalid login role");
            return ;
        }
        const [result] = await connection.query(q, [username]);
        //console.log(result);
        if(result.length === 0) {
            res.send("invalid username");
            return ;
        }
        const IsCorrectPassword = await bcrypt.compare(password, result[0].password_hash);
        if(!IsCorrectPassword) {
            res.send("invalid password");
            return ;
        }
        //res.send(`Successfully logged in as ${role}`);
        if(role === "admin") {
            let q1 = "select teacher_id, full_name, email, phone, department from teachers";
            let [teacher_result] = await connection.query(q1);
            //console.log(teacher_result);
            res.render("admin.ejs", { teacher_result });
        }else {
            let q2 = `SELECT
                        tc.teacher_class_id,
                        c.class_id,
                        c.class_name,
                        COUNT(s.student_id) AS studentCount
                    FROM teacher_classes AS tc
                    JOIN classes AS c
                        ON tc.class_id = c.class_id
                    LEFT JOIN students AS s
                        ON tc.teacher_class_id = s.teacher_class_id
                    WHERE tc.teacher_id = ?
                    GROUP BY
                        tc.teacher_class_id,
                        c.class_id,
                        c.class_name`;
            let [class_result] = await connection.query(q2, [result[0].teacher_id]);
            //console.log(class_result);
            res.render("home.ejs", { teacher : result[0], class_array : class_result});
        }
    }catch(err) {
        console.log(err);
    }
});
app.get("/show/:id", async (req, res) => {
    try {
        let { id } = req.params;
        let SqlId = id.slice(4);
        let q1 = `
            SELECT
                students.*,
                COALESCE(attendance.status, 'Not Marked') AS attendance_status
            FROM students
            LEFT JOIN attendance
                ON students.student_id = attendance.student_id
                AND students.teacher_class_id = attendance.teacher_class_id
                AND attendance.attendance_date = CURDATE()
            WHERE students.teacher_class_id = ?
        `;
        const [result] = await connection.query(q1, [SqlId]);
        //console.log(result);
        let q = `
            SELECT
                COUNT(CASE WHEN status = 'Present' THEN 1 END) AS total_present,
                COUNT(CASE WHEN status = 'Absent' THEN 1 END) AS total_absent
            FROM attendance
            WHERE attendance_date = CURDATE()
            AND teacher_class_id = ?
        `;
        let [attendance_result] = await connection.query(q, [SqlId]);
        let num = attendance_result[0].total_present / (attendance_result[0].total_present + attendance_result[0].total_absent) * 100;
        let attendance = {
            total_present : attendance_result[0].total_present,
            total_absent : attendance_result[0].total_absent,
            percentage : num.toFixed(2)
        }
        console.log(attendance);
        let q2 = `
            SELECT
                classes.class_name,
                classes.class_id
            FROM teacher_classes
            JOIN classes
                ON teacher_classes.class_id = classes.class_id
            WHERE teacher_classes.teacher_class_id = ?
        `;
        let [classResult] = await connection.query(q2, [SqlId]);
        res.render("show.ejs", { students: result, teacherClassId: SqlId, attendance, className: classResult[0].class_name, classId: classResult[0].class_id });
    }catch(err) {
        console.log(err);
    }
});
app.get("/teacher/:id", async (req, res) => {
    let { id } = req.params;
    //console.log(id);
    let TeacherId = Number(id.toString().slice(10));
    //console.log(TeacherId);
    let q = `
    SELECT teachers.*, COUNT(teacher_classes.class_id) AS class_count
    FROM teachers
    LEFT JOIN teacher_classes
    ON teachers.teacher_id = teacher_classes.teacher_id
    WHERE teachers.teacher_id = ?
    GROUP BY teachers.teacher_id
`;
    let [result] = await connection.query(q, [TeacherId]);
    //console.log(result);
    let q2 = `
    SELECT 
        students.*,
        classes.class_name,
        classes.description,
        COALESCE(attendance.status, 'Not Marked') AS attendance_status

    FROM students

    JOIN teacher_classes
    ON students.teacher_class_id = teacher_classes.teacher_class_id

    JOIN classes
    ON teacher_classes.class_id = classes.class_id

    LEFT JOIN attendance
    ON students.student_id = attendance.student_id
    AND attendance.teacher_class_id = teacher_classes.teacher_class_id
    AND attendance.attendance_date = CURDATE()

    WHERE teacher_classes.teacher_id = ?
`;
    let [student_result] = await connection.query(q2, [TeacherId]);
    //console.log(student_result);
    let q1 = `
        SELECT
            COUNT(CASE WHEN a.status = 'Present' THEN 1 END) AS total_present,
            COUNT(CASE WHEN a.status = 'Absent' THEN 1 END) AS total_absent
        FROM attendance AS a
        JOIN teacher_classes AS tc
            ON a.teacher_class_id = tc.teacher_class_id
        WHERE a.attendance_date = CURDATE()
        AND tc.teacher_id = ?
    `;
    let [attendance_result] = await connection.query(q1, [TeacherId]);
    let num = attendance_result[0].total_present / (attendance_result[0].total_present + attendance_result[0].total_absent) * 100;
        let attendance = {
            total_present : attendance_result[0].total_present,
            total_absent : attendance_result[0].total_absent,
            percentage : num.toFixed(2)
        }
        console.log(attendance);
    res.render("teacher.ejs", { teacher : result[0] , students : student_result, attendance });
});
app.get("/addstudent/:id", async (req, res) => {
    let q = `
        SELECT classes.class_name
        FROM teacher_classes
        JOIN classes
        ON teacher_classes.class_id = classes.class_id
        WHERE teacher_classes.teacher_id = ?
    `;
    let [result] = await connection.query(q, [id]);
    //console.log(result);
    //console.log(id);
    let successMessage = null;

    if (req.query.success === "studentAdded") {
        successMessage = "Student registered successfully!";
    }

    res.render("teacher.ejs", {
        teacher: result[0],
        students: student_result,
        successMessage
    });
});
app.post("/addstudent/:id", async (req, res) => {
    let { fullName, rollNumber, studentId, email, phone, classId } = req.body;
    if (!fullName || !rollNumber || !studentId || !email || !phone || !classId) {
        return res.status(400).send("Please fill all fields");
    }
    let { id } = req.params;
    let q = `
        SELECT teacher_classes.teacher_class_id
        FROM teacher_classes
        JOIN classes
        ON teacher_classes.class_id = classes.class_id
        WHERE teacher_classes.teacher_id = ?
        AND classes.class_name = ?
    `;
    let [result] = await connection.query(q, [id, classId]);
    if (result.length === 0) {
        return res.status(404).send("Class not assigned to this teacher");
    }
    let student = {
        student_code: studentId,
        full_name: fullName,
        roll_number: rollNumber,
        email: email,
        phone: phone,
        teacher_class_id: result[0].teacher_class_id
    }
    let values = [
        student.student_code,
        student.full_name,
        student.roll_number,
        student.email,
        student.phone,
        student.teacher_class_id
    ];

    let q1 = `insert into students
        (student_code, full_name, roll_number, email, phone, teacher_class_id)
        VALUES (?, ?, ?, ?, ?, ?)`;
    let [adding_result] = await connection.query(q1, values);
    res.redirect(`/teacher/teacherId=${id}?success=studentAdded`);
});
app.post("/attendance", async (req, res) => {
    try {
        let { attendanceArray, teacherClassId } = req.body;

        if (!Array.isArray(attendanceArray) || attendanceArray.length === 0) {
            return res.status(400).json({
                message: "No attendance records received"
            });
        }
        if (!teacherClassId) {
            return res.status(400).json({
                message: "Teacher class ID is missing"
            });
        }
        let q1 = "SELECT student_id FROM students WHERE teacher_class_id = ?";
        let [studentRows] = await connection.query(q1, [teacherClassId]);
        let validStudentIds = new Set(
            studentRows.map(student => String(student.student_id))
        );
        let submittedIds = attendanceArray.map(student =>
            String(student.studentId)
        );
        let uniqueSubmittedIds = new Set(submittedIds);
        if (
            attendanceArray.length !== studentRows.length ||
            uniqueSubmittedIds.size !== attendanceArray.length ||
            !submittedIds.every(id => validStudentIds.has(id)) ||
            !attendanceArray.every(student =>
                ["Present", "Absent"].includes(student.status)
            )
        ) {
            return res.status(400).json({
                message: "Please mark attendance for every student correctly."
            });
        }
        let q = `
            INSERT INTO attendance
            (student_id, teacher_class_id, attendance_date, status, marked_at)
            VALUES (?, ?, CURDATE(), ?, NOW())
        `;
        for (let student of attendanceArray) {
            let values = [
                student.studentId,
                teacherClassId,
                student.status
            ];
            await connection.query(q, values);
        }
        res.json({
            message: "Attendance marked successfully!"
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: "Unable to mark attendance"
        });
    }
});