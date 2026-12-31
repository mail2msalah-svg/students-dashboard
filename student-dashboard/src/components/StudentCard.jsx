

function StudentCard({ student, onDelete, onEdit, canManage }) {
  return (
    <div className="student-card">

      <div className="avatar">
        {student.name.charAt(0)}
      </div>

      <h3>{student.name}</h3>

      <p>ID: {student.id}</p>
      <p>Department: {student.department}</p>
      <p>Email: {student.email}</p>

      {canManage && (
        <>
          <button
            className="edit-btn"
            onClick={() => onEdit(student)}
          >
            Edit Student
          </button>

          <button
            className="delete-btn"
            onClick={() => onDelete(student.id)}
          >
            Delete Student
          </button>
        </>
      )}

    </div>
  );
}

export default StudentCard;

