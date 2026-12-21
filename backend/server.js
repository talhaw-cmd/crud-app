
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// Temporary data (No Database)
let students = [
    { id: 1, name: "Ali", age: 20, department: "CS" },
    { id: 2, name: "Ahmed", age: 21, department: "IT" },
    { id: 3, name: "Usman", age: 22, department: "SE" }
];

// 1. READ - Get all students
app.get("/api/students", (req, res) => {
    res.json(students);
});

// 2. READ - Get student by ID
app.get("/api/students/:id", (req, res) => {
    const id = Number(req.params.id);

    const student = students.find(s => s.id === id);

    if (!student) {
        return res.status(404).json({
            message: "Student not found"
        });
    }

    res.json(student);
});

// 3. CREATE - Add new student
app.post("/api/students", (req, res) => {
    const { name, age, department } = req.body;

    if (!name || !age || !department) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    const newStudent = {
        id: Date.now(),
        name,
        age: Number(age),
        department
    };

    students.push(newStudent);

    res.status(201).json({
        message: "Student added successfully",
        student: newStudent
    });
});

// 4. UPDATE - Edit student
app.put("/api/students/:id", (req, res) => {
    const id = Number(req.params.id);

    const student = students.find(s => s.id === id);

    if (!student) {
        return res.status(404).json({
            message: "Student not found"
        });
    }

    const { name, age, department } = req.body;

    if (!name || !age || !department) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    student.name = name;
    student.age = Number(age);
    student.department = department;

    res.json({
        message: "Student updated successfully",
        student
    });
});

// 5. DELETE - Remove student
app.delete("/api/students/:id", (req, res) => {
    const id = Number(req.params.id);

    const studentExists = students.some(s => s.id === id);

    if (!studentExists) {
        return res.status(404).json({
            message: "Student not found"
        });
    }

    students = students.filter(s => s.id !== id);

    res.json({
        message: "Student deleted successfully"
    });
});

const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
