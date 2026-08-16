const ROLES = {
  STUDENT: 'student',
  ADMIN: 'admin',
  CONTENT_MANAGER: 'content_manager',
};

const MATERIAL_TYPES = {
  QUESTION_PAPER: 'question_paper',
  NOTES: 'notes',
  BOOK: 'book',
  GUIDE: 'guide',
  SYLLABUS: 'syllabus',
  STUDY_MATERIAL: 'study_material',
  ASSIGNMENT: 'assignment',
  SOLUTION: 'solution',
};

const EXAM_TYPES = {
  MID_SEM: 'Mid Sem',
  END_SEM: 'End Sem',
  BACKLOG: 'Backlog',
  UNIVERSITY_EXAM: 'University Exam',
  UNIT_TEST: 'Unit Test',
  OTHER: 'Other',
};

const REPORT_REASONS = {
  WRONG_SUBJECT: 'Wrong Subject',
  WRONG_YEAR: 'Wrong Year',
  WRONG_PDF: 'Wrong PDF',
  DUPLICATE: 'Duplicate',
  COPYRIGHT_ISSUE: 'Copyright Issue',
  CORRUPTED_FILE: 'Corrupted File',
  OTHER: 'Other',
};

const REPORT_STATUS = {
  PENDING: 'pending',
  REVIEWED: 'reviewed',
  RESOLVED: 'resolved',
  REJECTED: 'rejected',
};

const NOTIFICATION_TYPES = {
  GENERAL: 'general',
  MATERIAL: 'material',
  COLLEGE: 'college',
  COURSE: 'course',
  ANNOUNCEMENT: 'announcement',
};

const COLLEGE_TYPES = {
  STATE_UNIV: 'State Univ.',
  PRIVATE: 'Private',
  GOVT: 'Govt.',
  CENTRAL_UNIV: 'Central Univ.',
  DEEMED: 'Deemed',
  OTHER: 'Other',
};

module.exports = {
  ROLES,
  MATERIAL_TYPES,
  EXAM_TYPES,
  REPORT_REASONS,
  REPORT_STATUS,
  NOTIFICATION_TYPES,
  COLLEGE_TYPES,
};
