import type { StudentFormData, ValidationErrors } from '../types/student';

/**
 * Validates standard email structure (local@domain.tld).
 * Why: We trim whitespace before testing so accidental trailing spaces from
 * copy-pasting don't produce confusing "invalid email" errors, while still
 * rejecting spaces inside the address itself via [^\s@].
 */
export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) {
    return 'Email is required.';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmed)) {
    return 'Enter a valid email address (e.g., name@example.com).';
  }

  return null;
}

/**
 * Validates a 10-digit numeric-only mobile number.
 * Why: Anchoring with ^ and $ ensures the entire string is strictly 10 digits—
 * without anchors, a 12-digit number or text containing 10 digits would falsely pass.
 */
export function validateMobile(mobile: string): string | null {
  const trimmed = mobile.trim();
  if (!trimmed) {
    return 'Mobile number is required.';
  }

  if (!/^\d{10}$/.test(trimmed)) {
    return 'Mobile number must be exactly 10 numeric digits.';
  }

  return null;
}

/**
 * Validates a 6-digit numeric-only postal pin code.
 * Why: We store and validate pincode as a string rather than a number because
 * numeric types strip leading zeros and can accept scientific notation like "1e5".
 */
export function validatePincode(pincode: string): string | null {
  const trimmed = pincode.trim();
  if (!trimmed) {
    return 'Pin code is required.';
  }

  if (!/^\d{6}$/.test(trimmed)) {
    return 'Pin code must be exactly 6 numeric digits.';
  }

  return null;
}

/**
 * Validates that Date of Birth is present and not in the future.
 * Why: Passing "YYYY-MM-DD" directly to `new Date(dob)` parses it as UTC midnight,
 * which can shift to the previous calendar day in negative UTC offsets. Splitting
 * the string and constructing a local Date ensures an apples-to-apples comparison
 * against the user's local "today" regardless of timezone.
 */
export function validateDOB(dob: string): string | null {
  if (!dob.trim()) {
    return 'Date of birth is required.';
  }

  const parts = dob.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return 'Enter a valid date of birth.';
  }

  const [year, month, day] = parts;
  const inputDate = new Date(year, month - 1, day);

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (inputDate > today) {
    return 'Date of birth cannot be in the future.';
  }

  return null;
}

/**
 * Runs all field checks in one pass on form submission.
 * Why: Returning a map of all errors at once lets the form highlight every
 * invalid field simultaneously instead of forcing the user to fix errors one by one.
 */
export function validateStudentForm(data: StudentFormData): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!data.fullName.trim()) {
    errors.fullName = 'Full name is required.';
  }

  const emailError = validateEmail(data.email);
  if (emailError) {
    errors.email = emailError;
  }

  const mobileError = validateMobile(data.mobile);
  if (mobileError) {
    errors.mobile = mobileError;
  }

  const dobError = validateDOB(data.dob);
  if (dobError) {
    errors.dob = dobError;
  }

  if (!data.gender) {
    errors.gender = 'Please select a gender.';
  }

  if (!data.course) {
    errors.course = 'Please select a course.';
  }

  if (!data.address.trim()) {
    errors.address = 'Address is required.';
  }

  if (!data.city.trim()) {
    errors.city = 'City is required.';
  }

  if (!data.state.trim()) {
    errors.state = 'State is required.';
  }

  const pincodeError = validatePincode(data.pincode);
  if (pincodeError) {
    errors.pincode = pincodeError;
  }

  return errors;
}