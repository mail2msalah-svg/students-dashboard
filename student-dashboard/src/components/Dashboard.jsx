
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
        setStudents(prev =>
          prev.map(student =>
            student.id === editingId ? result.data : student
          )
        );
        alert("Student updated successfully!");
      } else {
        setStudents(prev => [...prev, result.data]);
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

    window.scrollTo({ top: 0, behavior: "smooth" });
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

      setStudents(prev => prev.filter(student => student.id !== id));

      if (editingId === id) resetForm();

      alert("Student deleted successfully!");
    } catch (err) {
      setError(err.message);
    }
  }

  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(search.toLowerCase()) ||
    student.email.toLowerCase().includes(search.toLowerCase()) ||
    student.department.toLowerCase().includes(search.toLowerCase())
  );

  const departments = new Set(
    students.map(student => student.department)
  ).size;

  return (
    <main className="dashboard premium-dashboard">

      <section className="dashboard-hero">
        <div>
          <span className="eyebrow">STUDENT MANAGEMENT SYSTEM</span>
          <h1>Dashboard <span>Overview</span></h1>
          <p>
            {canManage
              ? "Welcome back! Manage your student records from one place."
              : "Explore student information and academic records."}
          </p>
        </div>

        <div className="dashboard-status">
          <span className="status-dot"></span>
          {canManage ? "Administrator Access" : "Guest Access"}
        </div>
      </section>

      <section className="stats premium-stats">

        <div className="stat-card premium-stat">
          <div className="stat-icon purple-icon">♙</div>
          <div>
            <p>Total Students</p>
            <h2>{students.length}</h2>
            <small>Registered student records</small>
          </div>
        </div>

        <div className="stat-card premium-stat">
          <div className="stat-icon blue-icon">▤</div>
          <div>
            <p>Departments</p>
            <h2>{departments}</h2>
            <small>Academic departments</small>
          </div>
        </div>

        <div className="stat-card premium-stat">
          <div className="stat-icon cyan-icon">⌕</div>
          <div>
            <p>Search Results</p>
            <h2>{filteredStudents.length}</h2>
            <small>Matching student records</small>
          </div>
        </div>

      </section>

      {canManage && (
        <section className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">
                {editingId !== null ? "UPDATE RECORD" : "STUDENT MANAGEMENT"}
              </span>
              <h2>
                {editingId !== null ? "Edit Student" : "Add New Student"}
              </h2>
              <p>Enter the student information below.</p>
            </div>
            <div className="panel-icon">✦</div>
          </div>

          <form className="student-form premium-form" onSubmit={handleSubmit}>
            <div className="form-field">
              <label>Full Name</label>
              <input
                type="text"
                placeholder="Enter student name"
                value={name}
                onChange={e => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="Enter student email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label>Department</label>
              <input
                type="text"
                placeholder="Enter department"
                value={department}
                onChange={e => setDepartment(e.target.value)}
                required
              />
            </div>

            <div className="form-actions">
              <button className="primary-action" type="submit">
                {editingId !== null ? "Update Student →" : "+ Add Student"}
              </button>

              {editingId !== null && (
                <button
                  className="secondary-action"
                  type="button"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>
      )}

      <section className="students-section" id="students">

        <div className="students-heading">
          <div>
            <span className="eyebrow">STUDENT DIRECTORY</span>
            <h2>Student Records</h2>
            <p>Browse and manage student information.</p>
          </div>

          <button
            className="view-toggle"
            onClick={() => setListView(!listView)}
          >
            {listView ? "▦ Grid View" : "☷ List View"}
          </button>
        </div>

        <div className="search-wrapper">
          <span>⌕</span>
          <input
            type="text"
            placeholder="Search by name, email or department..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <span className="search-count">
            {filteredStudents.length} records
          </span>
        </div>

        {loading && (
          <div className="dashboard-empty">
            <p>Loading student records...</p>
          </div>
        )}

        {error && (
          <div className="error-message">
            {error}
            <button onClick={fetchStudents}>Retry</button>
          </div>
        )}

        {!loading && !error && filteredStudents.length > 0 && (
          <div className={listView ? "student-list" : "student-grid"}>
            {filteredStudents.map(student => (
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
          <div className="dashboard-empty">
            <div className="empty-icon">⌕</div>
            <h3>No students found</h3>
            <p>Try another search or add a new student.</p>
          </div>
        )}

      </section>
    </main>
  );
}

export default Dashboard;







