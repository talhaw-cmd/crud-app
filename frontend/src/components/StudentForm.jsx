
import { useEffect, useState } from "react";

function StudentForm({ onSave, editingStudent, onCancel }) {

    const [name, setName] = useState("");
    const [age, setAge] = useState("");
    const [department, setDepartment] = useState("");

    // Load existing student data when editing
    useEffect(() => {

        if (editingStudent) {
            setName(editingStudent.name);
            setAge(editingStudent.age);
            setDepartment(editingStudent.department);
        } else {
            setName("");
            setAge("");
            setDepartment("");
        }

    }, [editingStudent]);

    const handleSubmit = (e) => {

        e.preventDefault();

        if (!name.trim() || !age || !department.trim()) {
            alert("Please fill all fields");
            return;
        }

        if (Number(age) <= 0) {
            alert("Age must be greater than zero");
            return;
        }

        const studentData = {
            name: name.trim(),
            age: Number(age),
            department: department.trim()
        };

        onSave(studentData);

        setName("");
        setAge("");
        setDepartment("");
    };

    return (

        <div className="form-card">

            <h2>
                {editingStudent ? "Edit Student" : "Add New Student"}
            </h2>

            <form onSubmit={handleSubmit}>

                <input
                    type="text"
                    placeholder="Student Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />

                <input
                    type="number"
                    placeholder="Student Age"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                />

                <input
                    type="text"
                    placeholder="Department"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                />

                <button type="submit">
                    {editingStudent ? "Update Student" : "Add Student"}
                </button>

                {editingStudent && (
                    <button
                        type="button"
                        className="cancel-btn"
                        onClick={onCancel}
                    >
                        Cancel
                    </button>
                )}

            </form>

        </div>
    );
}

export default StudentForm;
