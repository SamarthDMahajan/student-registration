import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import {
  COURSES,
  EMPTY_STUDENT_FORM,
  GENDERS,
  type Course,
  type Gender,
  type Student,
  type StudentFormData,
  type ValidationErrors,
} from '../types/student';
import { validateStudentForm } from '../utils/validation';
import './StudentForm.css';

interface StudentFormProps {
  editingStudent: Student | null;
  onSave: (studentData: Omit<Student, 'id'>, existingId?: string) => void;
  onCancelEdit: () => void;
  successMessage: string | null;
}

export function StudentForm({
  editingStudent,
  onSave,
  onCancelEdit,
  successMessage,
}: StudentFormProps) {
  const [formData, setFormData] = useState<StudentFormData>(EMPTY_STUDENT_FORM);
  const [errors, setErrors] = useState<ValidationErrors>({});

  // Sync local form inputs whenever the user switches between create mode
  // (editingStudent === null) and edit mode (editingStudent has a record).
  // Why: Keeping draft input state inside StudentForm avoids re-rendering
  // the entire App and StudentList table on every keystroke, while this effect
  // ensures the form still populates cleanly when an "Edit" button is clicked.
  useEffect(() => {
    if (editingStudent) {
      setFormData({
        fullName: editingStudent.fullName,
        email: editingStudent.email,
        mobile: editingStudent.mobile,
        dob: editingStudent.dob,
        gender: editingStudent.gender,
        course: editingStudent.course,
        address: editingStudent.address,
        city: editingStudent.city,
        state: editingStudent.state,
        pincode: editingStudent.pincode,
      });
    } else {
      setFormData(EMPTY_STUDENT_FORM);
    }
    // Clear stale validation errors from a previous attempt when switching modes.
    setErrors({});
  }, [editingStudent]);

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Validation runs strictly on submit (not per keystroke) so the user can
    // type freely without premature error noise.
    const validationErrors = validateStudentForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    // At this point validation guarantees gender and course are non-empty,
    // so narrowing them to Gender and Course is type-safe.
    const cleanedPayload: Omit<Student, 'id'> = {
      fullName: formData.fullName.trim(),
      email: formData.email.trim(),
      mobile: formData.mobile.trim(),
      dob: formData.dob,
      gender: formData.gender as Gender,
      course: formData.course as Course,
      address: formData.address.trim(),
      city: formData.city.trim(),
      state: formData.state.trim(),
      pincode: formData.pincode.trim(),
    };

    // Pass editingStudent?.id so App.tsx knows whether to update an existing
    // record in place or append a brand-new student with a fresh ID.
    onSave(cleanedPayload, editingStudent?.id);

    // Reset inputs and errors immediately on successful save.
    // Why: In create mode editingStudent is already null, so the useEffect above
    // won't re-run; resetting here guarantees the form clears in both modes.
    setFormData(EMPTY_STUDENT_FORM);
    setErrors({});
  };

  const handleCancel = () => {
    setFormData(EMPTY_STUDENT_FORM);
    setErrors({});
    onCancelEdit();
  };

  const isEditMode = editingStudent !== null;

  return (
    <section
      id="student-form-section"
      className="form-card"
      aria-label="Student Registration Form"
    >
      {successMessage && (
        <div className="success-banner" role="status" aria-live="polite">
          {successMessage}
        </div>
      )}

      {/* noValidate disables native browser tooltips so our custom validation
          controls error wording and inline placement consistently. */}
      <form onSubmit={handleSubmit} noValidate>
        {/* Section 1: Personal Details */}
        <div className="form-section">
          <h2 className="section-label">Personal Details</h2>
          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="fullName">Full Name</label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="e.g., Aarav Sharma"
                className={errors.fullName ? 'input-error' : ''}
              />
              {errors.fullName && (
                <p className="error-text" role="alert">
                  {errors.fullName}
                </p>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="e.g., aarav@example.com"
                className={errors.email ? 'input-error' : ''}
              />
              {errors.email && (
                <p className="error-text" role="alert">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="mobile">Mobile</label>
              <input
                id="mobile"
                name="mobile"
                type="tel"
                value={formData.mobile}
                onChange={handleChange}
                placeholder="10-digit number"
                className={errors.mobile ? 'input-error' : ''}
              />
              {errors.mobile && (
                <p className="error-text" role="alert">
                  {errors.mobile}
                </p>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="dob">Date of Birth</label>
              <input
                id="dob"
                name="dob"
                type="date"
                value={formData.dob}
                onChange={handleChange}
                className={errors.dob ? 'input-error' : ''}
              />
              {errors.dob && (
                <p className="error-text" role="alert">
                  {errors.dob}
                </p>
              )}
            </div>

            <div className="form-field form-field-full">
              <span className="field-label" id="gender-group-label">
                Gender
              </span>
              <div
                className="radio-group"
                role="radiogroup"
                aria-labelledby="gender-group-label"
              >
                {GENDERS.map((option) => (
                  <label key={option} className="radio-option">
                    <input
                      type="radio"
                      name="gender"
                      value={option}
                      checked={formData.gender === option}
                      onChange={handleChange}
                    />
                    <span>{option}</span>
                  </label>
                ))}
              </div>
              {errors.gender && (
                <p className="error-text" role="alert">
                  {errors.gender}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Section 2: Course */}
        <div className="form-section">
          <h2 className="section-label">Course</h2>
          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="course">Course Selection</label>
              <select
                id="course"
                name="course"
                value={formData.course}
                onChange={handleChange}
                className={errors.course ? 'input-error' : ''}
              >
                <option value="">Select a course</option>
                {COURSES.map((courseOption) => (
                  <option key={courseOption} value={courseOption}>
                    {courseOption}
                  </option>
                ))}
              </select>
              {errors.course && (
                <p className="error-text" role="alert">
                  {errors.course}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Section 3: Address */}
        <div className="form-section">
          <h2 className="section-label">Address</h2>
          <div className="form-grid">
            <div className="form-field form-field-full">
              <label htmlFor="address">Address</label>
              <input
                id="address"
                name="address"
                type="text"
                value={formData.address}
                onChange={handleChange}
                placeholder="Street address, apartment, landmark"
                className={errors.address ? 'input-error' : ''}
              />
              {errors.address && (
                <p className="error-text" role="alert">
                  {errors.address}
                </p>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="city">City</label>
              <input
                id="city"
                name="city"
                type="text"
                value={formData.city}
                onChange={handleChange}
                placeholder="e.g., Bengaluru"
                className={errors.city ? 'input-error' : ''}
              />
              {errors.city && (
                <p className="error-text" role="alert">
                  {errors.city}
                </p>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="state">State</label>
              <input
                id="state"
                name="state"
                type="text"
                value={formData.state}
                onChange={handleChange}
                placeholder="e.g., Karnataka"
                className={errors.state ? 'input-error' : ''}
              />
              {errors.state && (
                <p className="error-text" role="alert">
                  {errors.state}
                </p>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="pincode">Pin Code</label>
              <input
                id="pincode"
                name="pincode"
                type="text"
                inputMode="numeric"
                value={formData.pincode}
                onChange={handleChange}
                placeholder="6-digit pin code"
                className={errors.pincode ? 'input-error' : ''}
              />
              {errors.pincode && (
                <p className="error-text" role="alert">
                  {errors.pincode}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-submit">
            {isEditMode ? 'Update Student' : 'Register Student'}
          </button>

          {isEditMode && (
            <button
              type="button"
              className="btn-cancel-link"
              onClick={handleCancel}
            >
              Cancel edit
            </button>
          )}
        </div>
      </form>
    </section>
  );
}