export type Gender = 'Male' | 'Female' | 'Other';

export type Course = 'BCA' | 'B.Tech' | 'MCA' | 'MBA' | 'Other';

export interface Student {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  dob: string;
  gender: Gender;
  course: Course;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

// Separate form state type allows gender and course to start unselected ('')
// so required-field validation catches untouched fields instead of silently
// submitting a default option.
export interface StudentFormData {
  fullName: string;
  email: string;
  mobile: string;
  dob: string;
  gender: Gender | '';
  course: Course | '';
  address: string;
  city: string;
  state: string;
  pincode: string;
}

// Maps any invalid field key to its inline error message.
// Partial lets us return an empty object ({}) when the form is completely valid.
export type ValidationErrors = Partial<Record<keyof StudentFormData, string>>;

export const GENDERS: readonly Gender[] = ['Male', 'Female', 'Other'];

export const COURSES: readonly Course[] = [
  'BCA',
  'B.Tech',
  'MCA',
  'MBA',
  'Other',
];

export const EMPTY_STUDENT_FORM: StudentFormData = {
  fullName: '',
  email: '',
  mobile: '',
  dob: '',
  gender: '',
  course: '',
  address: '',
  city: '',
  state: '',
  pincode: '',
};