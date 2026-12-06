/* ==========================================================================
   ScholarMatch — Admin API (/api/admin.js)
   STRICTLY ADMIN ONLY. Returns 403 Forbidden for students.
   ========================================================================== */

const { requireAdmin, readDb } = require('./_lib/store');

module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'GET, OPTIONS');
    return res.status(204).end();
  }

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET, OPTIONS');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const admin = requireAdmin(req, res);
  if (!admin) return;

  const db = readDb();
  const url = new URL(req.url, 'http://localhost');
  const resource = url.searchParams.get('resource') || 'stats';

  if (resource === 'stats') {
    const apps = db.applications || [];
    const students = (db.users || []).filter((u) => u.role === 'student');
    const counts = {
      totalStudents: students.length,
      totalApplications: apps.length,
      submitted: apps.filter((a) => a.status === 'Submitted').length,
      underReview: apps.filter((a) => a.status === 'Under Review').length,
      documentsVerification: apps.filter((a) => a.status === 'Documents Verification').length,
      approved: apps.filter((a) => a.status === 'Approved').length,
      rejected: apps.filter((a) => a.status === 'Rejected').length,
      additionalInfo: apps.filter((a) => a.status === 'Additional Information Required').length
    };
    return res.status(200).json({ stats: counts });
  }

  if (resource === 'students') {
    const apps = db.applications || [];
    const students = (db.users || [])
      .filter((u) => u.role === 'student')
      .map((u) => {
        const studentApps = apps.filter(
          (a) => a.studentId === u.id || (a.studentEmail && a.studentEmail.toLowerCase() === u.email.toLowerCase())
        );
        return {
          id: u.id,
          enrollmentNo: u.enrollmentNo || 'N/A',
          name: u.name,
          email: u.email,
          profile: u.profile || {},
          createdAt: u.createdAt,
          applications: studentApps
        };
      });
    return res.status(200).json({ students });
  }

  return res.status(400).json({ error: 'Unknown resource parameter.' });
};
