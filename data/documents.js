/* ==========================================================================
   ScholarMatch — Sample Documents Dataset (data/documents.js)
   Global array used by student and admin pages without XMLHttpRequest/fetch.
   ========================================================================== */

var sampleDocuments = [
  {
    id: 'doc-10th-marksheet',
    name: 'Class 10th Marksheet',
    category: 'Academic',
    note: 'Official board marksheet or DigiLocker-verified PDF copy.',
    validity: 'Permanent record'
  },
  {
    id: 'doc-12th-marksheet',
    name: 'Class 12th Marksheet',
    category: 'Academic',
    note: 'Required for checking higher secondary eligibility percentage.',
    validity: 'Permanent record'
  },
  {
    id: 'doc-prev-marksheet',
    name: 'Previous Semester / Year Marksheet',
    category: 'Academic',
    note: 'Most recent university transcript or attested grade card.',
    validity: 'Current academic year'
  },
  {
    id: 'doc-income-cert',
    name: 'Annual Family Income Certificate',
    category: 'Financial',
    note: 'Issued by the competent local revenue authority (Tehsildar / e-District).',
    validity: 'Check validity period (commonly 1 financial year)'
  },
  {
    id: 'doc-domicile-cert',
    name: 'State Domicile / Residence Certificate',
    category: 'Identity',
    note: 'Confirms permanent state residency where required by state or central schemes.',
    validity: 'Verify state portal rules'
  },
  {
    id: 'doc-caste-cert',
    name: 'Category / Caste Certificate',
    category: 'Identity',
    note: 'Only required when applying under reserved category quotas (with validity/NCL if applicable).',
    validity: 'Check Non-Creamy Layer renewal if OBC'
  },
  {
    id: 'doc-identity',
    name: 'Government Photo Identity Document',
    category: 'Identity',
    note: 'Ensure spelling of full name and date of birth match your academic marksheets. Do not enter ID numbers here.',
    validity: 'Keep details consistent across records'
  },
  {
    id: 'doc-bonafide',
    name: 'College Bonafide Certificate',
    category: 'Academic',
    note: 'Signed and stamped by your institute confirming current enrollment and year.',
    validity: 'Current academic year'
  },
  {
    id: 'doc-bank-passbook',
    name: 'Student Bank Passbook / Account Proof',
    category: 'Banking',
    note: "Confirm account is active and held in the student's own name. Never enter account numbers or passwords here.",
    validity: 'Active account status'
  },
  {
    id: 'doc-fee-receipt',
    name: 'Current Year Fee Receipt',
    category: 'Financial',
    note: 'Official tuition payment receipt issued by your college accounts office.',
    validity: 'Current semester / academic year'
  },
  {
    id: 'doc-sop',
    name: 'Statement of Purpose / Short Essay',
    category: 'Supporting',
    note: 'Brief personal statement covering educational goals and project focus.',
    validity: 'Tailor to each scholarship'
  }
];
