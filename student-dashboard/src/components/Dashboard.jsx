

import { useState, useEffect } from "react";
import StudentCard from "./StudentCard";

const API_URL = "https://students-dashboard-jriy.onrender.com/students";

function Dashboard({ canManage, accessToken }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [listView, setListView] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("");

  const [editingId, setEditingId] = useState(null);

  async function fetchStudents() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch students");
      }

      setStudents(result.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchStudents();
  }, []);

  function resetForm() {
    setName("");
    setEmail("");
    setDepartment("");
    setEditingId(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!canManage || !accessToken) return;

    try {
      setError("");

      const studentData = {
        name: name.trim(),
        email: email.trim(),
        department: department.trim()
      };

      const isEditing = editingId !== null;

      const response = await fetch(
        isEditing ? `${API_URL}/${editingId}` : API_URL,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`
          },
          body: JSON.stringify(studentData)
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Operation failed");
      }

      if (isEditing) {
        setStudents((prev) =>
          prev.map((student) =>
            student.id === editingId ? result.data : student
          )
        );

        alert("Student updated successfully!");
      } else {
        setStudents((prev) => [...prev, result.data]);
        alert("Student added successfully!");
      }

      resetForm();
    } catch (err) {
      setError(err.message);
    }
  }

  function editStudent(student) {
    if (!canManage) return;

    setEditingId(student.id);
    setName(student.name);
    setEmail(student.email);
    setDepartment(student.department);

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  async function deleteStudent(id) {
    if (!canManage || !accessToken) return;

    if (!window.confirm("Are you sure you want to delete this student?")) {
      return;
    }

    try {
      setError("");

      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete student");
      }

      setStudents((prev) =>
        prev.filter((student) => student.id !== id)
      );

      if (editingId === id) {
        resetForm();
      }

      alert("Student deleted successfully!");
    } catch (err) {
      setError(err.message);
    }
  }

  const filteredStudents = students.filter((student) =>
    student.name.toLowerCase().includes(search.toLowerCase()) ||
    student.email.toLowerCase().includes(search.toLowerCase()) ||
    student.department.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="dashboard">

      <h1>Student Dashboard</h1>
      <p>
        {canManage
          ? "Manage student information"
          : "View student information"}
      </p>

      <div className="stats">
        <div className="stat-card">
          <h3>Total Students</h3>
          <h2>{students.length}</h2>
        </div>
      </div>

      {canManage && (
        <>
          <h2>
            {editingId !== null ? "Edit Student" : "Add New Student"}
          </h2>

          <form className="student-form" onSubmit={handleSubmit}>

            <input
              type="text"
              placeholder="Enter student name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <input
              type="email"
              placeholder="Enter student email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <input
              type="text"
              placeholder="Enter department"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              required
            />

            <button type="submit">
              {editingId !== null ? "Update Student" : "Add Student"}
            </button>

            {editingId !== null && (
              <button type="button" onClick={resetForm}>
                Cancel
              </button>
            )}

          </form>
        </>
      )}

      <div className="controls">

        <input
          type="text"
          placeholder="Search students..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <button onClick={() => setListView(!listView)}>
          {listView ? "Grid View" : "List View"}
        </button>

      </div>

      <h2 id="students">Student Details</h2>

      {loading && <h3>Loading students...</h3>}

      {error && (
        <div className="error-message">
          {error}
          <button onClick={fetchStudents}>
            Retry
          </button>
        </div>
      )}

      {!loading && !error && (
        <div className={listView ? "student-list" : "student-grid"}>

          {filteredStudents.map((student) => (
            <StudentCard
              key={student.id}
              student={student}
              onDelete={deleteStudent}
              onEdit={editStudent}
              canManage={canManage}
            />
          ))}

        </div>
      )}

      {!loading && !error && filteredStudents.length === 0 && (
        <p>No students found.</p>
      )}

    </div>
  );
}

export default Dashboard;




