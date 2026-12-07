/* ==========================================================================
   ScholarMatch — Server-Side Store, Auth & RBAC Helper (api/_lib/store.js)
   ========================================================================== */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const ALLOWED_STATUSES = [
  'Submitted',
  'Under Review',
  'Documents Verification',
  'Approved',
  'Rejected',
  'Additional Information Required'
];

const AUTH_SECRET = process.env.AUTH_SECRET || 'scholarmatch-dev-secret-change-in-production';
const TOKEN_TTL_MS = 8 * 60 * 60 * 1000;

function getDbPath() {
  const localPath = path.join(process.cwd(), 'data', 'db.json');
  try {
    fs.accessSync(path.dirname(localPath), fs.constants.W_OK);
    return localPath;
  } catch {
    return '/tmp/scholarmatch-db.json';
  }
}

function hashPassword(password, salt) {
  const s = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password), s, 64).toString('hex');
  return `${s}:${hash}`;
}

function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, originalHash] = stored.split(':');
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(originalHash, 'hex'));
}

function signToken(payload) {
  const data = {
    ...payload,
    exp: Date.now() + TOKEN_TTL_MS
  };
  const encoded = Buffer.from(JSON.stringify(data)).toString('base64url');
  const sig = crypto.createHmac('sha256', AUTH_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  const expectedSig = crypto.createHmac('sha256', AUTH_SECRET).update(encoded).digest('base64url');
  if (sig.length !== expectedSig.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) return null;
  try {
    const data = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!data.exp || Date.now() > data.exp) return null;
    return data;
  } catch {
    return null;
  }
}

function extractUser(req) {
  const authHeader = req.headers.authorization || req.headers.Authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  return verifyToken(token);
}

function requireAuth(req, res) {
  const user = extractUser(req);
  if (!user) {
    res.status(401).json({ error: 'Authentication required. Please log in.' });
    return null;
  }
  return user;
}

function requireAdmin(req, res) {
  const user = requireAuth(req, res);
  if (!user) return null;
  if (user.role !== 'admin') {
    res.status(403).json({ error: 'Forbidden. Admin privileges required.' });
    return null;
  }
  return user;
}

function getAdminCredentials() {
  return {
    email: (process.env.ADMIN_EMAIL || 'admin@scholarmatch.in').toLowerCase(),
    password: process.env.ADMIN_PASSWORD || 'Admin@ScholarMatch2026',
    name: process.env.ADMIN_NAME || 'ScholarMatch Admin'
  };
}

function seedInitialDb() {
  const now = new Date().toISOString();
  return {
    users: [
      {
        id: 'stu-1',
        enrollmentNo: 'SM2026001',
        name: 'Aarav Sharma',
        email: 'aarav@student.in',
        passwordHash: hashPassword('Student@123'),
        role: 'student',
        profile: {
          course: 'B.Tech Computer Science',
          year: '2nd Year',
          state: 'Maharashtra',
          category: 'General',
          marks: '88',
          income: '450000'
        },
        createdAt: now
      }
    ],
    applications: [
      {
        id: 'app-1001',
        studentId: 'stu-1',
        enrollmentNo: 'SM2026001',
        studentName: 'Aarav Sharma',
        studentEmail: 'aarav@student.in',
        scholarshipId: 'nsp-post-matric',
        scholarshipName: 'NSP Post-Matric Scholarship',
        status: 'Under Review',
        submittedAt: '2026-11-18T10:15:00.000Z',
        updatedAt: '2026-11-25T14:30:00.000Z',
        updatedBy: 'ScholarMatch Admin',
        adminRemarks: 'Income certificate and academic marksheet received. Verification in progress.',
        history: [
          {
            status: 'Submitted',
            timestamp: '2026-11-18T10:15:00.000Z',
            updatedBy: 'Aarav Sharma',
            remarks: 'Application submitted by student.'
          },
          {
            status: 'Under Review',
            timestamp: '2026-11-25T14:30:00.000Z',
            updatedBy: 'ScholarMatch Admin',
            remarks: 'Income certificate and academic marksheet received. Verification in progress.'
          }
        ]
      }
    ],
    announcements: [
      {
        id: 'ann-1',
        title: 'NSP Post-Matric Verification Window Open',
        category: 'Deadline Alert',
        message: 'Students who applied for NSP Post-Matric Scholarship should ensure their income certificate is valid for the current academic year.',
        createdAt: now,
        createdBy: 'ScholarMatch Admin'
      }
    ]
  };
}

function readDb() {
  const dbPath = getDbPath();
  if (!fs.existsSync(dbPath)) {
    const initial = seedInitialDb();
    fs.writeFileSync(dbPath, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    return JSON.parse(fs.readFileSync(dbPath, 'utf8'));
  } catch {
    const initial = seedInitialDb();
    fs.writeFileSync(dbPath, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
}

function writeDb(db) {
  const dbPath = getDbPath();
  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf8');
}

function parseBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string' && req.body.trim()) {
    try {
      return JSON.parse(req.body);
    } catch {
      return null;
    }
  }
  return {};
}

module.exports = {
  ALLOWED_STATUSES,
  hashPassword,
  verifyPassword,
  signToken,
  verifyToken,
  requireAuth,
  requireAdmin,
  getAdminCredentials,
  readDb,
  writeDb,
  parseBody
};
