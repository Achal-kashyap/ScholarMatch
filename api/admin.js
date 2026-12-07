/* ==========================================================================
   ScholarMatch — Admin API (/api/admin.js)
   STRICTLY ADMIN ONLY. Returns 403 Forbidden for students.
   ========================================================================== */

const { requireAdmin, readDb, writeDb, parseBody } = require('./_lib/store');

module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'GET, POST, DELETE, OPTIONS');
    return res.status(204).end();
  }

  const admin = requireAdmin(req, res);
  if (!admin) return;

  const db = readDb();
  const url = new URL(req.url, 'http://localhost');
  const resource = url.searchParams.get('resource') || 'stats';

  if (req.method === 'POST' && resource === 'announcements') {
    const body = parseBody(req);
    if (!body || !body.title || !body.message) {
      return res.status(400).json({ error: 'Title and message are required.' });
    }
    if (!Array.isArray(db.announcements)) db.announcements = [];
    const item = {
      id: 'ann-' + Date.now(),
      title: String(body.title).trim().slice(0, 140),
      category: String(body.category || 'General').trim(),
      message: String(body.message).trim().slice(0, 1000),
      createdAt: new Date().toISOString(),
      createdBy: admin.name || admin.email
    };
    db.announcements.unshift(item);
    writeDb(db);
    return res.status(201).json({ announcement: item });
  }

  if (req.method === 'DELETE' && resource === 'announcements') {
    const id = url.searchParams.get('id');
    if (!id) return res.status(400).json({ error: 'Announcement id is required.' });
    db.announcements = (db.announcements || []).filter((a) => a.id !== id);
    writeDb(db);
    return res.status(200).json({ ok: true });
  }

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET, POST, DELETE, OPTIONS');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  if (resource === 'announcements') {
    return res.status(200).json({ announcements: db.announcements || [] });
  }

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
