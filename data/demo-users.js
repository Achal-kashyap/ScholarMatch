/* ==========================================================================
   ScholarMatch — Demo Accounts (data/demo-users.js)
   Demo only, not real accounts or real security.
   Requires js/auth.js (makePasswordCode) to be loaded first.
   ========================================================================== */

var demoUsers = [
  {
    name: 'Ravi Patel',
    email: 'student@scholarmatch.demo',
    passCode: makePasswordCode('Student@123'),
    role: 'student'
  },
  {
    name: 'Admin Demo',
    email: 'admin@scholarmatch.demo',
    passCode: makePasswordCode('Admin@123'),
    role: 'admin'
  }
];
