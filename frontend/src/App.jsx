
import { useEffect, useState } from "react";
import StudentForm from "./components/StudentForm";
import StudentTable from "./components/StudentTable";
import "./App.css";

const API_URL = "http://localhost:5000/api/students";

function App() {

    const [students, setStudents] = useState([]);
    const [editingStudent, setEditingStudent] = useState(null);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // READ: Get all students
    const fetchStudents = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(API_URL);

            if (!response.ok) {
                throw new Error("Failed to fetch students");
            }

            const data = await response.json();

            setStudents(data);

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    // Fetch students when component loads
    useEffect(() => {
        fetchStudents();
    }, []);

    // CREATE / UPDATE
    const saveStudent = async (studentData) => {

        try {
            const isEditing = editingStudent !== null;

            const url = isEditing
                ? `${API_URL}/${editingStudent.id}`
                : API_URL;

            const method = isEditing ? "PUT" : "POST";

            const response = await fetch(url, {
                method: method,
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(studentData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Operation failed");
            }

            setEditingStudent(null);

            await fetchStudents();

        } catch (error) {
            alert(error.message);
        }
    };

    // EDIT
    const editStudent = (student) => {
        setEditingStudent(student);
    };

    // DELETE
    const deleteStudent = async (id) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this student?"
        );

        if (!confirmDelete) return;

        try {
            const response = await fetch(`${API_URL}/${id}`, {
                method: "DELETE"
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Delete failed");
            }

            await fetchStudents();

        } catch (error) {
            alert(error.message);
        }
    };

    // SEARCH
    const filteredStudents = students.filter((student) =>
        student.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="container">

            <header className="header">
                <h1>Student Management System</h1>
                <p>Manage your student records</p>
            </header>

            <div className="dashboard">

                <div className="stat-card">
                    <h3>Total Students</h3>
                    <h2>{students.length}</h2>
                </div>

            </div>

            <StudentForm
                onSave={saveStudent}
                editingStudent={editingStudent}
                onCancel={() => setEditingStudent(null)}
            />

            <div className="list-header">
                <h2>Students List</h2>

                <input
                    type="text"
                    placeholder="Search students..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {loading && <p>Loading students...</p>}

            {error && <p className="error">{error}</p>}

            {!loading && !error && (
                <StudentTable
                    students={filteredStudents}
                    onEdit={editStudent}
                    onDelete={deleteStudent}
                />
            )}

        </div>
    );
}

export default App;
