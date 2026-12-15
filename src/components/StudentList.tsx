import { useState } from 'react';
import type { Student } from '../types/student';
import { ConfirmDialog } from './ConfirmDialog';
import './StudentList.css';

interface StudentListProps {
  students: Student[];
  onEdit: (student: Student) => void;
  onDelete: (id: string) => void;
}

export function StudentList({ students, onEdit, onDelete }: StudentListProps) {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredStudents = students.filter((student) => {
    if (!normalizedQuery) return true;
    return (
      student.fullName.toLowerCase().includes(normalizedQuery) ||
      student.email.toLowerCase().includes(normalizedQuery)
    );
  });

  const handleConfirmDelete = () => {
    if (studentToDelete) {
      onDelete(studentToDelete.id);
      setStudentToDelete(null);
    }
  };

  return (
    <section className="list-card" aria-label="Registered Students">
      <div className="list-header">
        <h2 className="list-heading">
          Registered Students ({filteredStudents.length})
        </h2>
        <input
          type="search"
          className="search-input"
          placeholder="Search by name or email..."
          aria-label="Search students by name or email"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
        />
      </div>

      <div className="table-scroll">
        <table className="student-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Mobile</th>
              <th>Course</th>
              <th>City</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.length === 0 ? (
              <tr className="empty-row">
                <td colSpan={6}>
                  {students.length === 0
                    ? 'No students registered yet. Use the form above to add the first record.'
                    : `No students match "${searchQuery.trim()}".`}
                </td>
              </tr>
            ) : (
              filteredStudents.map((student) => (
                <tr key={student.id}>
                  <td>{student.fullName}</td>
                  <td>{student.email}</td>
                  <td>{student.mobile}</td>
                  <td>{student.course}</td>
                  <td>{student.city}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        type="button"
                        className="btn-edit"
                        onClick={() => onEdit(student)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn-delete"
                        onClick={() => setStudentToDelete(student)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        isOpen={studentToDelete !== null}
        message={
          studentToDelete
            ? `Delete ${studentToDelete.fullName}'s record? This can't be undone.`
            : ''
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => setStudentToDelete(null)}
      />
    </section>
  );
}