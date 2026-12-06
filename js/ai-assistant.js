/* ==========================================================================
   ScholarMatch — AI Scholarship Advisor (ai-assistant.js)
   Connects to /api/chat with logged-in student profile & scholarship dataset.
   ========================================================================== */

var aiScholarships = [];
var chatHistory = [];
var isSending = false;

document.addEventListener('DOMContentLoaded', function () {
  Scholarly.renderWorkspaceSidebar('ai-assistant');

  Scholarly.loadAppData(function (data) {
    aiScholarships = data.scholarships || [];
    updateContextPanel();
    showWelcomeMessage();
  });

  var form = document.getElementById('chat-form');
  var input = document.getElementById('chat-input');
  var clearBtn = document.getElementById('chat-clear-btn');

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var text = input.value.trim();
    if (!text || isSending) return;
    input.value = '';
    sendQuestion(text);
  });

  var sugButtons = document.querySelectorAll('.suggestion-btn');
  for (var i = 0; i < sugButtons.length; i++) {
    sugButtons[i].addEventListener('click', function () {
      if (isSending) return;
      var q = this.getAttribute('data-q');
      if (q) sendQuestion(q);
    });
  }

  clearBtn.addEventListener('click', function () {
    if (isSending) return;
    chatHistory = [];
    document.getElementById('chat-messages').innerHTML = '';
    showWelcomeMessage();
  });
});

function updateContextPanel() {
  var profile = Scholarly.getProfile();
  var profileEl = document.getElementById('ai-ctx-profile');
  var profileStateEl = document.getElementById('ai-ctx-profile-state');
  var schemesEl = document.getElementById('ai-ctx-schemes');

  if (profileEl) {
    var parts = [];
    if (profile.fullName) parts.push(profile.fullName);
    if (profile.course) parts.push(profile.course);
    if (profile.state) parts.push(profile.state);
    profileEl.textContent = parts.length ? parts.join(' · ') : 'Profile incomplete — update in My Profile';
  }
  if (profileStateEl) {
    var comp = Scholarly.getProfileCompletion(profile);
    profileStateEl.textContent = comp.percent + '%';
  }
  if (schemesEl) {
    schemesEl.textContent = aiScholarships.length + ' schemes loaded';
  }
}

function showWelcomeMessage() {
  var profile = Scholarly.getProfile();
  var name = profile.fullName ? profile.fullName.trim().split(' ')[0] : 'there';
  appendMessage(
    'assistant',
    'Hi ' + name + '! I am your **ScholarMatch AI Scholarship Advisor**.\n\nI can help you:\n- Find scholarships that match your profile\n- Understand eligibility criteria and why you match or do not match\n- Track upcoming deadlines and required preparation\n\nAsk a question below or pick a suggested prompt to get started.',
    'AI Advisor · Ready'
  );
}

function buildScholarshipContext(profile) {
  var context = [];
  for (var i = 0; i < aiScholarships.length; i++) {
    var sch = aiScholarships[i];
    var ev = Scholarly.evaluateScholarship(sch, profile);
    var reasons = [];
    for (var c = 0; c < ev.conditions.length; c++) {
      if (ev.conditions[c].status === 'not-met') {
        reasons.push(ev.conditions[c].label);
      }
    }
    context.push({
      id: sch.id,
      name: sch.name,
      type: sch.type,
      amountLabel: sch.amountLabel,
      deadline: sch.deadline,
      matchStatus: ev.overallLabel,
      matchReason: reasons.length ? 'Unmet: ' + reasons.join('; ') : 'All checked rules passed or pending verification',
      requiredDocs: sch.documents || []
    });
  }
  return context;
}

async function sendQuestion(question) {
  isSending = true;
  setComposerDisabled(true);

  appendMessage('user', question, '');
  chatHistory.push({ role: 'user', content: question });

  var typingRow = appendTypingIndicator();

  try {
    var profile = Scholarly.getProfile();
    var scholarshipContext = buildScholarshipContext(profile);

    var response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: chatHistory,
        studentProfile: profile,
        scholarshipContext: scholarshipContext
      })
    });

    var data = await response.json().catch(function () {
      return {};
    });

    removeTypingIndicator(typingRow);

    if (!response.ok) {
      var errMsg = data.error || 'Unable to get a response from the AI Advisor (HTTP ' + response.status + ').';
      appendMessage('assistant', '**Notice:** ' + errMsg, 'Error · Please try again');
      chatHistory.pop();
    } else {
      var reply = data.reply || 'I received an empty response. Please try asking again.';
      chatHistory.push({ role: 'assistant', content: reply });
      appendMessage('assistant', reply, 'AI Advisor · ' + (data.model || 'Live'));
    }
  } catch (err) {
    removeTypingIndicator(typingRow);
    appendMessage(
      'assistant',
      '**Connection Error:** Could not reach the AI Advisor backend. Please check your connection and try again.',
      'Network Error'
    );
    chatHistory.pop();
  } finally {
    isSending = false;
    setComposerDisabled(false);
    var input = document.getElementById('chat-input');
    if (input) input.focus();
  }
}

function setComposerDisabled(disabled) {
  var sendBtn = document.getElementById('chat-send-btn');
  var input = document.getElementById('chat-input');
  if (sendBtn) {
    sendBtn.disabled = disabled;
    sendBtn.textContent = disabled ? 'Sending…' : 'Send';
  }
  if (input) input.disabled = disabled;
}

function removeTypingIndicator(typingRow) {
  if (typingRow && typingRow.parentNode) {
    typingRow.parentNode.removeChild(typingRow);
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatMarkdown(text) {
  var safe = escapeHtml(text);
  // Bold **text**
  safe = safe.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  // Italic *text*
  safe = safe.replace(/\*(.+?)\*/g, '<em>$1</em>');
  // Inline code `code`
  safe = safe.replace(/`([^`]+)`/g, '<code>$1</code>');
  // Line breaks
  safe = safe.replace(/\n/g, '<br />');
  return safe;
}

function appendMessage(role, text, meta) {
  var container = document.getElementById('chat-messages');
  var row = document.createElement('div');
  row.className = 'chat-row ' + (role === 'user' ? 'is-user' : 'is-assistant');

  var bubble = document.createElement('div');
  bubble.className = 'chat-bubble';
  if (role === 'assistant') {
    bubble.innerHTML = formatMarkdown(text);
  } else {
    bubble.textContent = text;
  }
  row.appendChild(bubble);

  if (meta) {
    var m = document.createElement('span');
    m.className = 'chat-meta';
    m.textContent = meta;
    row.appendChild(m);
  }

  container.appendChild(row);
  container.scrollTop = container.scrollHeight;
  return row;
}

function appendTypingIndicator() {
  var container = document.getElementById('chat-messages');
  var row = document.createElement('div');
  row.className = 'chat-row is-assistant';
  var bubble = document.createElement('div');
  bubble.className = 'chat-bubble typing-dots';
  bubble.innerHTML = '<span></span><span></span><span></span>';
  row.appendChild(bubble);
  container.appendChild(row);
  container.scrollTop = container.scrollHeight;
  return row;
}
