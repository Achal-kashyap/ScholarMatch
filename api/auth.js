/* ==========================================================================
   ScholarMatch — Authentication API (/api/auth.js)
   Handles student registration, student/admin login, and session verification.
   ========================================================================== */

const {
  hashPassword,
  verifyPassword,
  signToken,
  requireAuth,
  getAdminCredentials,
  readDb,
  writeDb,
  parseBody
} = require('./_lib/store');

module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'GET, POST, OPTIONS');
    return res.status(204).end();
  }

  if (req.method === 'GET') {
    const user = requireAuth(req, res);
    if (!user) return;
    return res.status(200).json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST, OPTIONS');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const body = parseBody(req);
  if (!body) {
    return res.status(400).json({ error: 'Invalid JSON request body.' });
  }

  const action = body.action || 'login';
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  if (action === 'register') {
    const name = String(body.name || '').trim();
    if (!name) {
      return res.status(400).json({ error: 'Full name is required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const admin = getAdminCredentials();
    if (email === admin.email) {
      return res.status(403).json({ error: 'This email is reserved.' });
    }

    const db = readDb();
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const newUser = {
      id: 'stu-' + Date.now(),
      name,
      email,
      passwordHash: hashPassword(password),
      role: 'student',
      profile: body.profile && typeof body.profile === 'object' ? body.profile : {},
      createdAt: new Date().toISOString()
    };

    db.users.push(newUser);
    writeDb(db);

    const token = signToken({
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: 'student'
    });

    return res.status(201).json({
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: 'student'
      }
    });
  }

  // Login flow
  const admin = getAdminCredentials();
  if (email === admin.email) {
    if (password !== admin.password) {
      return res.status(401).json({ error: 'Invalid admin credentials.' });
    }
    const token = signToken({
      id: 'admin-1',
      name: admin.name,
      email: admin.email,
      role: 'admin'
    });
    return res.status(200).json({
      token,
      user: {
        id: 'admin-1',
        name: admin.name,
        email: admin.email,
        role: 'admin'
      }
    });
  }

  const db = readDb();
  const user = db.users.find((u) => u.email.toLowerCase() === email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = signToken({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role
  });

  return res.status(200).json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  });
};
