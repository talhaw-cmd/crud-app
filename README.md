# Student Management System --- React + Express CRUD

A beginner-friendly CRUD project using **React (Vite)** for the frontend
and **Node.js + Express** for the backend.

This guide contains two backend versions:

1.  **Without a database:** students are stored in a JavaScript array.
    Data resets when the server restarts.
2.  **With MongoDB:** students are stored permanently in MongoDB using
    Mongoose.

Both versions use the **same API endpoints**, so the same React
`App.jsx` works with either backend. You only need to change the API URL
if your route or port is different.

------------------------------------------------------------------------

## 1. CRUD meaning

  Operation   HTTP method   Purpose
  ----------- ------------- ---------------------------------
  Create      `POST`        Add a student
  Read        `GET`         Get all students or one student
  Update      `PUT`         Update a student
  Delete      `DELETE`      Delete a student

## 2. Project structure

Create this structure:

``` text
StudentManagementSystem/
├── backend/
│   ├── server.js
│   ├── .env                 # Only needed for MongoDB version
│   └── package.json
└── frontend/
    ├── src/
    │   ├── App.jsx
    │   ├── App.css
    │   └── main.jsx
    └── package.json
```

## 3. Install and run the frontend

From the project root:

``` powershell
mkdir StudentManagementSystem
cd StudentManagementSystem
npm create vite@latest frontend -- --template react
cd frontend
npm install
```

Replace `frontend/src/App.jsx` with the React code in section 6.

Start React:

``` powershell
npm run dev
```

Vite normally runs at `http://localhost:5173`.

## 4. Backend setup

Open a second terminal at the project root:

``` powershell
mkdir backend
cd backend
npm init -y
npm install express cors
npm install --save-dev nodemon
```

In `backend/package.json`, add or update the scripts section:

``` json
"scripts": {
  "start": "node server.js",
  "dev": "nodemon server.js"
}
```

Choose **one** of the following `server.js` versions.

------------------------------------------------------------------------

# Part A --- CRUD without a database

## 5A. `backend/server.js` --- Array storage

This version stores records in a normal JavaScript array. It is useful
for learning routes and HTTP methods before introducing a database.

``` javascript
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// Temporary in-memory data
let students = [
    { id: 1, name: "Ali", age: 20, department: "CS" },
    { id: 2, name: "Ahmed", age: 21, department: "IT" }
];

// READ: Get all students
app.get("/api/students", (req, res) => {
    res.json(students);
});

// READ: Get one student by ID
app.get("/api/students/:id", (req, res) => {
    const id = Number(req.params.id);
    const student = students.find((s) => s.id === id);

    if (!student) {
        return res.status(404).json({ message: "Student not found" });
    }

    res.json(student);
});

// CREATE: Add a student
app.post("/api/students", (req, res) => {
    const { name, age, department } = req.body;

    if (!name?.trim() || !Number.isFinite(Number(age)) ||
        Number(age) <= 0 || !department?.trim()) {
        return res.status(400).json({
            message: "Valid name, positive age and department are required"
        });
    }

    const newStudent = {
        id: Date.now(),
        name: name.trim(),
        age: Number(age),
        department: department.trim()
    };

    students.push(newStudent);

    res.status(201).json({
        message: "Student added successfully",
        student: newStudent
    });
});

// UPDATE: Replace editable student fields
app.put("/api/students/:id", (req, res) => {
    const id = Number(req.params.id);
    const student = students.find((s) => s.id === id);

    if (!student) {
        return res.status(404).json({ message: "Student not found" });
    }

    const { name, age, department } = req.body;

    if (!name?.trim() || !Number.isFinite(Number(age)) ||
        Number(age) <= 0 || !department?.trim()) {
        return res.status(400).json({
            message: "Valid name, positive age and department are required"
        });
    }

    student.name = name.trim();
    student.age = Number(age);
    student.department = department.trim();

    res.json({
        message: "Student updated successfully",
        student
    });
});

// DELETE: Remove a student
app.delete("/api/students/:id", (req, res) => {
    const id = Number(req.params.id);
    const exists = students.some((s) => s.id === id);

    if (!exists) {
        return res.status(404).json({ message: "Student not found" });
    }

    students = students.filter((s) => s.id !== id);

    res.json({ message: "Student deleted successfully" });
});

const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
```

### Run the no-database backend

``` powershell
cd backend
npm run dev
```

Test this endpoint in a browser:

``` text
http://localhost:5000/api/students
```

**Remember:** the array is stored in server memory. Restarting the
server resets it to the initial sample records.

------------------------------------------------------------------------

# Part B --- CRUD with MongoDB

## 5B. Install MongoDB dependencies

In the `backend` folder:

``` powershell
npm install mongoose dotenv
```

You need a MongoDB connection string. You can use a local MongoDB server
or a MongoDB Atlas cluster.

Create `backend/.env`:

``` env
PORT=5000
MONGO_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/student_management
```

Replace the example connection string with your real MongoDB URI. Do not
publish `.env` or commit database credentials to GitHub.

Add `.env` to `backend/.gitignore`:

``` gitignore
node_modules/
.env
```

## 5C. `backend/server.js` --- MongoDB storage

This version uses Mongoose to store student documents in MongoDB. It
keeps exactly the same API routes as the array version.

``` javascript
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// Student model
const studentSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        age: {
            type: Number,
            required: true,
            min: 1
        },
        department: {
            type: String,
            required: true,
            trim: true
        }
    },
    { timestamps: true }
);

const Student = mongoose.model("Student", studentSchema);

// READ: Get all students
app.get("/api/students", async (req, res) => {
    try {
        const students = await Student.find().sort({ createdAt: -1 });
        res.json(students);
    } catch (error) {
        res.status(500).json({ message: "Could not get students" });
    }
});

// READ: Get one student
app.get("/api/students/:id", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid student ID" });
        }

        const student = await Student.findById(req.params.id);

        if (!student) {
            return res.status(404).json({ message: "Student not found" });
        }

        res.json(student);
    } catch (error) {
        res.status(500).json({ message: "Could not get student" });
    }
});

// CREATE: Add a student
app.post("/api/students", async (req, res) => {
    try {
        const { name, age, department } = req.body;

        if (!name?.trim() || !Number.isFinite(Number(age)) ||
            Number(age) <= 0 || !department?.trim()) {
            return res.status(400).json({
                message: "Valid name, positive age and department are required"
            });
        }

        const student = await Student.create({
            name: name.trim(),
            age: Number(age),
            department: department.trim()
        });

        res.status(201).json({
            message: "Student added successfully",
            student
        });
    } catch (error) {
        res.status(500).json({ message: "Could not add student" });
    }
});

// UPDATE: Update a student
app.put("/api/students/:id", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid student ID" });
        }

        const { name, age, department } = req.body;

        if (!name?.trim() || !Number.isFinite(Number(age)) ||
            Number(age) <= 0 || !department?.trim()) {
            return res.status(400).json({
                message: "Valid name, positive age and department are required"
            });
        }

        const student = await Student.findByIdAndUpdate(
            req.params.id,
            {
                name: name.trim(),
                age: Number(age),
                department: department.trim()
            },
            { new: true, runValidators: true }
        );

        if (!student) {
            return res.status(404).json({ message: "Student not found" });
        }

        res.json({
            message: "Student updated successfully",
            student
        });
    } catch (error) {
        res.status(500).json({ message: "Could not update student" });
    }
});

// DELETE: Delete a student
app.delete("/api/students/:id", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid student ID" });
        }

        const student = await Student.findByIdAndDelete(req.params.id);

        if (!student) {
            return res.status(404).json({ message: "Student not found" });
        }

        res.json({ message: "Student deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Could not delete student" });
    }
});

// Connect to MongoDB, then start the server
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected successfully");

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    });
```

### Run the MongoDB backend

``` powershell
cd backend
npm run dev
```

Expected terminal messages:

``` text
MongoDB connected successfully
Server running at http://localhost:5000
```

**Important:** Do not run both backend versions at the same time on port
5000. Use the array version for Part A or the MongoDB version for Part
B.

------------------------------------------------------------------------

# 6. React frontend --- `frontend/src/App.jsx`

Use this **same React file for both backend versions**. The API URL and
response structure are compatible.

Features: - Add student - Display students - Edit student - Delete
student - Search by name - Loading and error messages - Basic form
validation

``` jsx
import { useEffect, useState } from "react";

const API = "http://localhost:5000/api/students";

function App() {
    const [students, setStudents] = useState([]);
    const [name, setName] = useState("");
    const [age, setAge] = useState("");
    const [department, setDepartment] = useState("");
    const [editId, setEditId] = useState(null);
    const [search, setSearch] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // GET: Read all students
    const getStudents = async () => {
        try {
            setLoading(true);
            setError("");

            const res = await fetch(API);

            if (!res.ok) {
                throw new Error("Could not load students");
            }

            const data = await res.json();
            setStudents(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Load students when the page opens
    useEffect(() => {
        getStudents();
    }, []);

    // POST or PUT: Add or update a student
    const saveStudent = async (e) => {
        e.preventDefault();

        if (!name.trim() || !age || Number(age) <= 0 ||
            !department.trim()) {
            alert("Please enter valid details in all fields");
            return;
        }

        const student = {
            name: name.trim(),
            age: Number(age),
            department: department.trim()
        };

        try {
            const isEditing = editId !== null;

            const res = await fetch(
                isEditing ? `${API}/${editId}` : API,
                {
                    method: isEditing ? "PUT" : "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(student)
                }
            );

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || "Save failed");
            }

            clearForm();
            getStudents();
        } catch (err) {
            alert(err.message);
        }
    };

    // Fill the form for editing
    const editStudent = (student) => {
        setEditId(student._id || student.id);
        setName(student.name);
        setAge(student.age);
        setDepartment(student.department);
    };

    // Clear the form
    const clearForm = () => {
        setEditId(null);
        setName("");
        setAge("");
        setDepartment("");
    };

    // DELETE: Remove a student
    const deleteStudent = async (id) => {
        if (!window.confirm("Delete this student?")) {
            return;
        }

        try {
            const res = await fetch(`${API}/${id}`, {
                method: "DELETE"
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || "Delete failed");
            }

            getStudents();
        } catch (err) {
            alert(err.message);
        }
    };

    // Search students by name
    const filteredStudents = students.filter((student) =>
        student.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div style={{ maxWidth: "850px", margin: "30px auto",
                      padding: "20px", fontFamily: "Arial" }}>

            <h1>Student Management System</h1>

            <h3>Total Students: {students.length}</h3>

            <form onSubmit={saveStudent}>
                <input
                    placeholder="Student name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                />

                <input
                    type="number"
                    placeholder="Age"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    min="1"
                    required
                />

                <input
                    placeholder="Department"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    required
                />

                <button type="submit">
                    {editId !== null ? "Update Student" : "Add Student"}
                </button>

                {editId !== null && (
                    <button type="button" onClick={clearForm}>
                        Cancel
                    </button>
                )}
            </form>

            <hr />

            <input
                placeholder="Search by name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />

            <h2>Students List</h2>

            {loading && <p>Loading...</p>}
            {error && <p style={{ color: "red" }}>{error}</p>}

            {!loading && !error && (
                <table border="1" cellPadding="10" width="100%">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Age</th>
                            <th>Department</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {filteredStudents.length === 0 ? (
                            <tr>
                                <td colSpan="4">No students found</td>
                            </tr>
                        ) : (
                            filteredStudents.map((student) => {
                                const id = student._id || student.id;

                                return (
                                    <tr key={id}>
                                        <td>{student.name}</td>
                                        <td>{student.age}</td>
                                        <td>{student.department}</td>
                                        <td>
                                            <button
                                                onClick={() => editStudent(student)}
                                            >
                                                Edit
                                            </button>

                                            <button
                                                onClick={() => deleteStudent(id)}
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            )}
        </div>
    );
}

export default App;
```

------------------------------------------------------------------------

## 7. API routes --- memorize this table

Both backend versions use the same endpoints.

  Method   Endpoint              Work
  -------- --------------------- ------------------
  GET      `/api/students`       Get all students
  GET      `/api/students/:id`   Get one student
  POST     `/api/students`       Add student
  PUT      `/api/students/:id`   Update student
  DELETE   `/api/students/:id`   Delete student

## 8. How frontend and backend communicate

``` text
React Frontend (localhost:5173)
          |
          | fetch()
          | HTTP request + JSON
          v
Express Backend (localhost:5000)
          |
          v
    CRUD API route
          |
          v
   Array OR MongoDB
          |
          v
    JSON response
          |
          v
   React state updates
          |
          v
      UI refreshes
```

## 9. Test the application

Keep two terminals open.

**Terminal 1 --- Backend**

For the no-database version:

``` powershell
cd backend
npm run dev
```

For the MongoDB version, use the same command after configuring `.env`.

**Terminal 2 --- Frontend**

``` powershell
cd frontend
npm run dev
```

Open:

``` text
http://localhost:5173
```

### Test these operations

-   [ ] Add a student named Ali, age 20, department CS.
-   [ ] Check that Ali appears in the table.
-   [ ] Edit Ali's department to IT.
-   [ ] Search for Ali.
-   [ ] Delete Ali.
-   [ ] Confirm that Ali disappears from the table.

### Test with Postman

  Test      Method   URL
  --------- -------- ----------------------------------------
  Get all   GET      `http://localhost:5000/api/students`
  Get one   GET      `http://localhost:5000/api/students/1`
  Add       POST     `http://localhost:5000/api/students`
  Update    PUT      `http://localhost:5000/api/students/1`
  Delete    DELETE   `http://localhost:5000/api/students/1`

For POST and PUT, select **Body → raw → JSON** and send:

``` json
{
    "name": "Talha",
    "age": 22,
    "department": "BSCS"
}
```

For MongoDB, use the actual `_id` returned by MongoDB rather than `1`.

------------------------------------------------------------------------

## 10. Important code to remember for exams

### Backend --- Express

``` javascript
app.get("/students", (req, res) => {});
app.post("/students", (req, res) => {});
app.put("/students/:id", (req, res) => {});
app.delete("/students/:id", (req, res) => {});
```

### Frontend --- React

``` javascript
const [students, setStudents] = useState([]);

const getStudents = async () => {
    const res = await fetch(API);
    const data = await res.json();
    setStudents(data);
};
```

For POST:

``` javascript
fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(student)
});
```

For PUT:

``` javascript
fetch(`${API}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(student)
});
```

For DELETE:

``` javascript
fetch(`${API}/${id}`, {
    method: "DELETE"
});
```

### Easy memory trick

-   **GET:** fetch → JSON → setState
-   **POST:** fetch → POST → JSON.stringify
-   **PUT:** fetch → PUT → JSON.stringify → ID
-   **DELETE:** fetch → DELETE → ID

------------------------------------------------------------------------

## 11. Difference between with DB and without DB

  Feature              Without DB                 With MongoDB
  -------------------- -------------------------- -----------------------
  Storage              JavaScript array           MongoDB collection
  Add                  `students.push()`          `Student.create()`
  Read                 Array / `find()`           `Student.find()`
  Update               Change object properties   `findByIdAndUpdate()`
  Delete               `filter()`                 `findByIdAndDelete()`
  Data after restart   Resets                     Remains saved
  ID                   Manually generated         MongoDB `_id`

**The most important lesson:** React frontend does not need to change
when you switch from array storage to MongoDB, as long as the API routes
and response structure stay compatible.

## 12. Common errors

  -----------------------------------------------------------------------
  Error                               Possible solution
  ----------------------------------- -----------------------------------
  Failed to fetch                     Check whether Express is running

  CORS error                          Ensure `app.use(cors())` is enabled

  `req.body` is undefined             Add `app.use(express.json())`

  404 Not Found                       Check API URL and route

  MongoDB connection failed           Check `MONGO_URI`, network access
                                      and credentials

  Student not updating                Check the correct student ID

  Port already in use                 Stop the other server or change the
                                      port
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## Final revision

To build any basic CRUD website, remember:

1.  Create Express server.
2.  Add `cors` and `express.json()`.
3.  Create an array or MongoDB model.
4.  Write four routes: GET, POST, PUT, DELETE.
5.  In React, create states using `useState`.
6.  Use `useEffect` to load records.
7.  Use `fetch()` to call APIs.
8.  Display records using `.map()`.
9.  Use Edit and Delete buttons.
10. Refresh the list after each operation.

You can reuse this same structure for **Employees, Products, Books,
Teachers, Courses and other CRUD applications** by changing the entity
name and fields.
