/* ==========================================================================
   ScholarMatch — Applications API (/api/applications.js)
   - GET: Students see only their own applications; Admins see all.
   - POST: Students can submit a new application (status forced to 'Submitted').
   - PATCH/PUT: STRICTLY ADMIN ONLY. Students receive 403 Forbidden.
   ========================================================================== */

const {
  ALLOWED_STATUSES,
  requireAuth,
  requireAdmin,
  readDb,
  writeDb,
  parseBody
} = require('./_lib/store');

module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'GET, POST, PATCH, OPTIONS');
    return res.status(204).end();
  }

  if (req.method === 'GET') {
    const user = requireAuth(req, res);
    if (!user) return;

    const db = readDb();
    if (user.role === 'admin') {
      return res.status(200).json({ applications: db.applications });
    }

    const mine = db.applications.filter(
      (a) => a.studentId === user.id || (a.studentEmail && a.studentEmail.toLowerCase() === user.email.toLowerCase())
    );
    return res.status(200).json({ applications: mine });
  }

  if (req.method === 'POST') {
    const user = requireAuth(req, res);
    if (!user) return;

    if (user.role !== 'student') {
      return res.status(403).json({ error: 'Only students can submit applications.' });
    }

    const body = parseBody(req);
    if (!body || !body.scholarshipId || !body.scholarshipName) {
      return res.status(400).json({ error: 'scholarshipId and scholarshipName are required.' });
    }

    const db = readDb();
    const duplicate = db.applications.find(
      (a) =>
        a.scholarshipId === body.scholarshipId &&
        (a.studentId === user.id || a.studentEmail.toLowerCase() === user.email.toLowerCase())
    );
    if (duplicate) {
      return res.status(409).json({ error: 'You have already submitted an application for this scholarship.' });
    }

    const now = new Date().toISOString();
    const newApp = {
      id: 'app-' + Date.now(),
      studentId: user.id,
      enrollmentNo: user.enrollmentNo || 'N/A',
      studentName: user.name,
      studentEmail: user.email,
      scholarshipId: String(body.scholarshipId),
      scholarshipName: String(body.scholarshipName),
      status: 'Submitted',
      submittedAt: now,
      updatedAt: now,
      updatedBy: user.name,
      adminRemarks: '',
      history: [
        {
          status: 'Submitted',
          timestamp: now,
          updatedBy: user.name,
          remarks: 'Application submitted by student.'
        }
      ]
    };

    db.applications.unshift(newApp);
    writeDb(db);
    return res.status(201).json({ application: newApp });
  }

  if (req.method === 'PATCH' || req.method === 'PUT') {
    // STRICT RBAC: Only authenticated admins can update application status or remarks
    const admin = requireAdmin(req, res);
    if (!admin) return;

    const body = parseBody(req);
    if (!body || !body.id || !body.status) {
      return res.status(400).json({ error: 'Application id and status are required.' });
    }

    if (!ALLOWED_STATUSES.includes(body.status)) {
      return res.status(400).json({
        error: `Invalid status. Allowed values: ${ALLOWED_STATUSES.join(', ')}`
      });
    }

    const db = readDb();
    const app = db.applications.find((a) => a.id === body.id);
    if (!app) {
      return res.status(404).json({ error: 'Application not found.' });
    }

    const now = new Date().toISOString();
    const remarks = typeof body.adminRemarks === 'string' ? body.adminRemarks.trim().slice(0, 1000) : app.adminRemarks;

    app.status = body.status;
    app.adminRemarks = remarks;
    app.updatedAt = now;
    app.updatedBy = admin.name || admin.email;
    if (!Array.isArray(app.history)) app.history = [];
    app.history.push({
      status: body.status,
      timestamp: now,
      updatedBy: admin.name || admin.email,
      remarks: remarks || `Status updated to ${body.status}`
    });

    writeDb(db);
    return res.status(200).json({ application: app });
  }

  res.setHeader('Allow', 'GET, POST, PATCH, OPTIONS');
  return res.status(405).json({ error: 'Method not allowed.' });
};
