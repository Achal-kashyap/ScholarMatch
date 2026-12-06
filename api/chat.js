/* ==========================================================================
   ScholarMatch — Serverless AI Chat Endpoint (/api/chat.js)
   Works on Vercel Serverless Functions and local Node.js server.
   ========================================================================== */

const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX = 20;
const ipRequests = new Map();

function checkRateLimit(ip) {
  const now = Date.now();
  const entry = ipRequests.get(ip);
  if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
    ipRequests.set(ip, { windowStart: now, count: 1 });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX) {
    return false;
  }
  entry.count += 1;
  return true;
}

function buildSystemPrompt(studentProfile, scholarshipContext) {
  const profileLines = [];
  if (studentProfile && typeof studentProfile === 'object') {
    if (studentProfile.fullName) profileLines.push(`- Name: ${String(studentProfile.fullName).slice(0, 80)}`);
    if (studentProfile.course) profileLines.push(`- Course: ${String(studentProfile.course).slice(0, 80)}`);
    if (studentProfile.year) profileLines.push(`- Academic Year: ${String(studentProfile.year).slice(0, 40)}`);
    if (studentProfile.state) profileLines.push(`- State: ${String(studentProfile.state).slice(0, 60)}`);
    if (studentProfile.category) profileLines.push(`- Category: ${String(studentProfile.category).slice(0, 40)}`);
    if (studentProfile.marks !== undefined && studentProfile.marks !== '') profileLines.push(`- Academic Marks: ${String(studentProfile.marks).slice(0, 20)}%`);
    if (studentProfile.income !== undefined && studentProfile.income !== '') profileLines.push(`- Annual Family Income: INR ${String(studentProfile.income).slice(0, 30)}`);
    if (Array.isArray(studentProfile.preferences) && studentProfile.preferences.length) {
      profileLines.push(`- Preferences: ${studentProfile.preferences.slice(0, 6).join(', ')}`);
    }
  }

  const profileSection = profileLines.length
    ? `Logged-in Student Profile:\n${profileLines.join('\n')}`
    : 'Logged-in Student Profile: Not yet completed. Ask the student naturally for missing details (course, year, state, marks, category, family income) when needed for personalized advice.';

  let scholarshipSection = 'Scholarship Dataset Context: No scholarships provided.';
  if (Array.isArray(scholarshipContext) && scholarshipContext.length > 0) {
    const items = scholarshipContext.slice(0, 25).map((s) => {
      const parts = [
        `Name: ${s.name}`,
        `Type: ${s.type || 'N/A'}`,
        `Amount: ${s.amountLabel || 'N/A'}`,
        `Deadline: ${s.deadline || 'N/A'}`,
        `Match Status: ${s.matchStatus || 'N/A'}`
      ];
      if (s.matchReason) parts.push(`Match Notes: ${s.matchReason}`);
      if (Array.isArray(s.requiredDocs) && s.requiredDocs.length) {
        parts.push(`Typical Documents: ${s.requiredDocs.join(', ')}`);
      }
      return `- ${parts.join(' | ')}`;
    });
    scholarshipSection = `Available Scholarship Dataset (${items.length} schemes):\n${items.join('\n')}`;
  }

  return [
    'You are the ScholarMatch AI Scholarship Advisor — a helpful, accurate, and encouraging academic & scholarship counselor for students.',
    '',
    'STRICT ACCURACY & SAFETY RULES:',
    '1. Only use the student profile and scholarship dataset provided below. Never invent student details, scholarship schemes, official URLs, application deadlines, award amounts, or eligibility rules.',
    '2. If profile information is missing, politely ask the student for the specific missing details.',
    '3. If external or official scholarship information is unavailable in the dataset, clearly state that official verification is required.',
    '4. Always remind students when discussing eligibility or applications that final eligibility and approval are determined by the official scholarship authority.',
    '5. Keep responses clear, structured (use bullet points and bold text where helpful), and concise.',
    '',
    profileSection,
    '',
    scholarshipSection
  ].join('\n');
}

module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const clientIp = (req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
  if (!checkRateLimit(clientIp)) {
    return res.status(429).json({ error: 'Too many requests. Please wait a minute before sending another message.' });
  }

  const apiKey = (process.env.AI_API_KEY || process.env.OPENAI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'PASTE_YOUR_API_KEY_HERE') {
    return res.status(503).json({
      error: 'AI service is not configured yet. Please set AI_API_KEY in your environment variables.'
    });
  }

  const baseUrl = (process.env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, '');
  const model = process.env.AI_MODEL || 'gpt-4o-mini';
  const timeoutMs = Number(process.env.AI_TIMEOUT_MS) || 25000;

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'Invalid JSON request body.' });
    }
  }

  const { messages, studentProfile, scholarshipContext } = body || {};
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'Request must include a non-empty messages array.' });
  }

  const sanitizedMessages = [];
  for (const msg of messages.slice(-16)) {
    if (!msg || typeof msg.content !== 'string') continue;
    const role = msg.role === 'assistant' ? 'assistant' : 'user';
    const content = msg.content.trim().slice(0, 4000);
    if (content) {
      sanitizedMessages.push({ role, content });
    }
  }

  if (sanitizedMessages.length === 0) {
    return res.status(400).json({ error: 'Message content cannot be empty.' });
  }

  const systemPrompt = buildSystemPrompt(studentProfile, scholarshipContext);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'system', content: systemPrompt }, ...sanitizedMessages],
        temperature: 0.4,
        max_tokens: 900
      }),
      signal: controller.signal
    });

    clearTimeout(timer);

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        return res.status(502).json({ error: 'AI provider authentication failed. Please check your AI_API_KEY.' });
      }
      if (response.status === 429) {
        return res.status(429).json({ error: 'AI provider rate limit reached. Please try again in a moment.' });
      }
      return res.status(502).json({ error: `AI provider returned an error (HTTP ${response.status}).` });
    }

    const data = await response.json();
    const reply = data?.choices?.[0]?.message?.content;
    if (!reply) {
      return res.status(502).json({ error: 'AI provider returned an empty response.' });
    }

    return res.status(200).json({
      reply: reply.trim(),
      model
    });
  } catch (err) {
    clearTimeout(timer);
    if (err.name === 'AbortError') {
      return res.status(504).json({ error: 'AI request timed out. Please try again.' });
    }
    return res.status(502).json({ error: 'Unable to reach the AI provider. Please try again later.' });
  }
};
