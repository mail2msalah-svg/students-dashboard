
function StudentCard({ student, onDelete, onEdit, canManage }) {
  const initial = student.name?.charAt(0).toUpperCase() || "?";

  return (
    <article className="student-card premium-student-card">

      <div className="student-card-top">
        <div className="avatar premium-avatar">
          {initial}
        </div>

        <span className="student-badge">STUDENT</span>
      </div>

      <div className="student-info">
        <h3>{student.name}</h3>

        <p className="student-id">
          Student ID: #{student.id}
        </p>
      </div>

      <div className="student-details">
        <div className="detail-row">
          <span className="detail-icon">▤</span>
          <div>
            <small>Department</small>
            <p>{student.department}</p>
          </div>
        </div>

        <div className="detail-row">
          <span className="detail-icon">✉</span>
          <div>
            <small>Email Address</small>
            <p className="student-email">{student.email}</p>
          </div>
        </div>
      </div>

      {canManage && (
        <div className="student-actions">
          <button
            className="edit-btn premium-edit-btn"
            onClick={() => onEdit(student)}
          >
            Edit
          </button>

          <button
            className="delete-btn premium-delete-btn"
            onClick={() => onDelete(student.id)}
          >
            Delete
          </button>
        </div>
      )}

    </article>
  );
}

export default StudentCard;



