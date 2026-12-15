import { useEffect, useState } from 'react';
import { StudentForm } from './components/StudentForm';
import { StudentList } from './components/StudentList';
import type { Student } from './types/student';
import './App.css';

const STORAGE_KEY = 'studentRegistrationData';

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export default function App() {
  const [students, setStudents] = useState<Student[]>([]);
  // Tracks whether the initial localStorage read has completed.
  // Why: Without this guard, the write useEffect below would fire on the first
  // render with the initial empty array [] and wipe out existing saved records
  // before the read effect finishes populating state.
  const [hasLoaded, setHasLoaded] = useState<boolean>(false);

  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Effect 1: Hydrate students from localStorage once on mount.
  // Why: Wrapping JSON.parse in try/catch (and verifying Array.isArray) ensures
  // that manually edited, truncated, or corrupted localStorage data falls back
  // gracefully to an empty list instead of crashing the entire React tree.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setStudents(parsed as Student[]);
        }
      }
    } catch {
      // Ignore malformed JSON and start with an empty array.
      setStudents([]);
    } finally {
      setHasLoaded(true);
    }
  }, []);

  // Effect 2: Persist students to localStorage whenever the array changes.
  // Why: Separating read and write into two effects keeps App.tsx as the single
  // source of truth—every create, update, or delete automatically syncs to
  // storage without duplicating localStorage.setItem calls across handlers.
  useEffect(() => {
    if (!hasLoaded) {
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
    } catch {
      // Fail silently if storage quota is exceeded or disabled in private mode.
    }
  }, [students, hasLoaded]);

  // Unified save handler for both creating and updating a student.
  // Why: Branching on existingId keeps ID ownership inside App.tsx and avoids
  // accidental duplicate entries when updating—if an ID is present we replace
  // only that record via .map(), preserving list order; otherwise we prepend a
  // new record with a freshly generated ID.
  const handleSaveStudent = (
    studentData: Omit<Student, 'id'>,
    existingId?: string
  ) => {
    if (existingId) {
      setStudents((prev) =>
        prev.map((student) =>
          student.id === existingId
            ? { ...studentData, id: existingId }
            : student
        )
      );
      setEditingStudent(null);
      setSuccessMessage('Student updated successfully');
    } else {
      const newStudent: Student = {
        ...studentData,
        id: generateId(),
      };
      setStudents((prev) => [newStudent, ...prev]);
      setSuccessMessage('Student registered successfully');
    }
  };

  const handleEditRequest = (student: Student) => {
    setEditingStudent(student);
    setSuccessMessage(null);
    document
      .getElementById('student-form-section')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCancelEdit = () => {
    setEditingStudent(null);
  };

  const handleDeleteStudent = (id: string) => {
    setStudents((prev) => prev.filter((student) => student.id !== id));

    // If the deleted student was currently loaded in the form, exit edit mode
    // so the user cannot accidentally submit an update for a removed record.
    if (editingStudent?.id === id) {
      setEditingStudent(null);
    }
  };

  return (
    <main className="app-container">
      <header className="app-header">
        <h1 className="app-title">Student Registration System</h1>
      </header>

      <StudentForm
        editingStudent={editingStudent}
        onSave={handleSaveStudent}
        onCancelEdit={handleCancelEdit}
        successMessage={successMessage}
      />

      <StudentList
        students={students}
        onEdit={handleEditRequest}
        onDelete={handleDeleteStudent}
      />
    </main>
  );
}