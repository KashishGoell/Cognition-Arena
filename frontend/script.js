// ═══════════════════════════════════════════
//  AI DEBATE CHAMPIONSHIP — script.js
// ═══════════════════════════════════════════

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

// ─── Markdown → clean HTML ─────────────────────
function renderMarkdown(text) {
  if (!text) return '';
  var result = text;
  // ## Heading
  result = result.replace(/^#{1,3}[ \t]+(.+)$/gm, '<div class="md-heading">$1</div>');
  // **bold**
  result = result.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  // Bullet lines: lines starting with "* " or "- "
  result = result.replace(/^[ \t]*[\*\-][ \t]+(.+)$/gm,
    '<div class="md-bullet"><span class="md-dot"></span><span>$1</span></div>');
  // Double newline → gap
  result = result.replace(/\n\n/g, '<div class="md-gap"></div>');
  // Single newline → br
  result = result.replace(/\n/g, '<br>');
  return result;
}



// ─── Chat Countdown Helper ───────────────────
function showChatCountdown(label, seconds) {
  return new Promise(resolve => {
    const box = document.getElementById('chat-box');
    const div = document.createElement('div');
    div.className = 'chat-countdown';
    div.innerHTML = `
      <span class="cd-label">${label}</span>
      <div class="cd-timer">
        <svg viewBox="0 0 40 40">
          <circle class="cd-ring-bg" cx="20" cy="20" r="16"/>
          <circle class="cd-ring-fill" cx="20" cy="20" r="16"
            style="stroke-dasharray:100.5; stroke-dashoffset:0;
                   animation: cd-drain ${seconds}s linear forwards;"/>
        </svg>
        <span class="cd-num">${seconds}</span>
      </div>
    `;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;

    let remaining = seconds;
    const tick = setInterval(() => {
      remaining--;
      const numEl = div.querySelector('.cd-num');
      if (numEl) numEl.textContent = remaining;
      if (remaining <= 0) {
        clearInterval(tick);
        div.classList.add('cd-done');
        setTimeout(() => { div.remove(); resolve(); }, 300);
      }
    }, 1000);
  });
}

// ─── Screen Navigation ───────────────────────
function goToDebate() {
  document.getElementById('home-screen').classList.remove('active');
  document.getElementById('debate-screen').style.display = 'block';
  setTimeout(() => document.getElementById('topic').focus(), 100);
}

function goHome() {
  document.getElementById('debate-screen').style.display = 'none';
  document.getElementById('home-screen').classList.add('active');
  resetArena();
}

function resetArena() {
  document.getElementById('arena-floor').style.display = 'none';
  document.getElementById('topic-zone').style.display = 'block';
  document.getElementById('chat-box').innerHTML = `
    <div class="chat-placeholder" id="chat-ph">
      <span>⚔️</span><p>The debate will unfold here...</p>
    </div>`;
  document.getElementById('judge-zone').style.display = 'none';
  document.getElementById('winner-overlay').style.display = 'none';
  document.getElementById('stats').innerHTML = '';
  document.getElementById('topic').value = '';
  setMouth('mouth-a', 'neutral');
  setMouth('mouth-b', 'neutral');
  setMouth('j-mouth', 'neutral');
  setThinking('tb-a', false);
  setThinking('tb-b', false);
  setJudgeThinking(false);
  setAvatarState('av-a', 'idle');
  setAvatarState('av-b', 'idle');
}

function resetDebate() {
  document.getElementById('winner-overlay').style.display = 'none';
  document.getElementById('judge-zone').style.display = 'none';
  document.getElementById('verdict-box').style.display = 'none';

  // Reset countdown state
  const rematchBtn = document.querySelector('.rematch-btn');
  const countdownEl = document.getElementById('win-countdown');
  rematchBtn.style.display = 'inline-block';
  rematchBtn.classList.remove('btn-reveal');
  if (countdownEl) countdownEl.style.display = 'none';

  // Re-trigger ring animation on next open by replacing the element
  const ringFill = document.getElementById('countdown-ring-fill');
  if (ringFill) {
    const clone = ringFill.cloneNode(true);
    ringFill.parentNode.replaceChild(clone, ringFill);
  }
  document.getElementById('chat-box').innerHTML = `
    <div class="chat-placeholder" id="chat-ph">
      <span>⚔️</span><p>The debate will unfold here...</p>
    </div>`;
  document.getElementById('stats').innerHTML = '';
  document.getElementById('topic').value = '';
  document.getElementById('topic-banner').textContent = '';
  document.getElementById('topic-zone').style.display = 'block';
  document.getElementById('arena-floor').style.display = 'none';
  setMouth('mouth-a', 'neutral');
  setMouth('mouth-b', 'neutral');
  setMouth('j-mouth', 'neutral');
  setThinking('tb-a', false);
  setThinking('tb-b', false);
  setJudgeThinking(false);
  setAvatarState('av-a', 'idle');
  setAvatarState('av-b', 'idle');
}

// ─── Avatar Utilities ─────────────────────────
function setMouth(id, state) {
  const el = document.getElementById(id);
  if (!el) return;
  const mouths = {
    neutral:  '—',
    talking:  'ᗒ',
    smile:    '⌣',
    smirk:    '⌒',
    thinking: '○',
    judging:  '⌐',
    pleased:  '⌣',
    stern:    '⌐■',
  };
  el.textContent = mouths[state] || '—';
}

function setThinking(bubbleId, show) {
  const el = document.getElementById(bubbleId);
  if (!el) return;
  el.style.display = show ? 'flex' : 'none';
}

function setJudgeThinking(show) {
  const el = document.getElementById('j-think');
  if (!el) return;
  el.style.display = show ? 'flex' : 'none';
}

function setAvatarState(avatarId, state) {
  const el = document.getElementById(avatarId);
  if (!el) return;
  el.classList.remove('avatar-idle', 'avatar-active', 'avatar-speaking');
  el.classList.add(`avatar-${state}`);
}

function setJudgeSpeaking(active) {
  const av = document.getElementById('judge-av');
  if (!av) return;
  if (active) av.classList.add('judge-speaking');
  else av.classList.remove('judge-speaking');
}

// Animate mouth rapidly (talking effect)
function startTalking(mouthId, interval = 250) {
  const states = ['talking', 'smile', 'talking', 'neutral', 'talking'];
  let i = 0;
  return setInterval(() => {
    setMouth(mouthId, states[i % states.length]);
    i++;
  }, interval);
}

// ─── Add Chat Message ────────────────────────
function addMessage(side, text) {
  const box = document.getElementById('chat-box');
  const ph = document.getElementById('chat-ph');
  if (ph) ph.remove();

  const div = document.createElement('div');
  div.className = `msg msg-${side}`;
  div.innerHTML = `
    <div class="msg-header">${side === 'a' ? '🥊 MODEL A — PRO' : '🥊 MODEL B — CON'}</div>
    <div>${renderMarkdown(text)}</div>
  `;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

// Add typing indicator in chat
function addTypingIndicator(side) {
  const box = document.getElementById('chat-box');
  const div = document.createElement('div');
  div.className = `typing-msg type-${side}`;
  div.id = `typing-${side}`;
  div.innerHTML = `
    <span class="typing-label">${side === 'a' ? 'MODEL A' : 'MODEL B'} is typing</span>
    <div class="tdots"><i></i><i></i><i></i></div>
  `;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
  return div;
}

function removeTypingIndicator(side) {
  const el = document.getElementById(`typing-${side}`);
  if (el) el.remove();
}

// ─── Confetti ─────────────────────────────────
function launchConfetti() {
  const box = document.getElementById('confetti-box');
  if (!box) return;
  const colors = ['#ffd700', '#ff4560', '#3b9eff', '#fff', '#ff9500', '#00ff88'];
  for (let i = 0; i < 80; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.left = Math.random() * 100 + '%';
    piece.style.top = '-10px';
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.width = (6 + Math.random() * 8) + 'px';
    piece.style.height = (6 + Math.random() * 8) + 'px';
    piece.style.animationDuration = (1.5 + Math.random() * 2) + 's';
    piece.style.animationDelay = (Math.random() * 0.8) + 's';
    box.appendChild(piece);
  }
  setTimeout(() => { box.innerHTML = ''; }, 4000);
}

// ─── Main Debate Flow ────────────────────────
async function startDebate() {
  const topic = document.getElementById('topic').value.trim();
  if (!topic) { alert('Please enter a debate topic.'); return; }

  // Disable button
  const btn = document.querySelector('.start-btn');
  btn.disabled = true;

  // Show arena floor
  document.getElementById('topic-zone').style.display = 'none';
  document.getElementById('arena-floor').style.display = 'block';
  document.getElementById('topic-banner').textContent = `⚡  TOPIC: ${topic.toUpperCase()}  ⚡`;

  // Reset state
  setMouth('mouth-a', 'neutral');
  setMouth('mouth-b', 'neutral');
  setMouth('j-mouth', 'neutral');

  // ── Phase 1: Model A (PRO) Thinking ──
  setAvatarState('av-a', 'active');
  setThinking('tb-a', true);
  setMouth('mouth-a', 'thinking');
  addTypingIndicator('a');
  await sleep(400);

  let data;
  try {
    const res = await fetch('http://127.0.0.1:8000/start-debate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic, rounds: 1 })
    });
    data = await res.json();
  } catch (err) {
    alert('Could not connect to the backend. Make sure it\'s running at http://127.0.0.1:8000');
    btn.disabled = false;
    resetDebate();
    return;
  }

  // ── Phase 2: Show PRO message ──
  setThinking('tb-a', false);
  removeTypingIndicator('a');
  setAvatarState('av-a', 'speaking');

  const talkA = startTalking('mouth-a');
  addMessage('a', data.rounds[0].pro_text);
  await sleep(1200);
  clearInterval(talkA);
  setMouth('mouth-a', 'smile');
  setAvatarState('av-a', 'idle');

  // ── 5-second pause: CON preparing ──
  await showChatCountdown('CON is preparing response...', 5);

  // ── Phase 3: Model B (CON) Thinking ──
  setAvatarState('av-b', 'active');
  setThinking('tb-b', true);
  setMouth('mouth-b', 'thinking');
  addTypingIndicator('b');
  await sleep(800);

  // ── Phase 4: Show CON message ──
  setThinking('tb-b', false);
  removeTypingIndicator('b');
  setAvatarState('av-b', 'speaking');

  const talkB = startTalking('mouth-b');
  addMessage('b', data.rounds[0].con_text);
  await sleep(1200);
  clearInterval(talkB);
  setMouth('mouth-b', 'smirk');
  setAvatarState('av-b', 'idle');

  // ── 5-second pause: Judge reviewing ──
  await showChatCountdown('Judge is reviewing arguments...', 5);

  // ── Phase 5: Judge Enters ──
  document.getElementById('judge-zone').style.display = 'flex';
  setJudgeSpeaking(false);
  setJudgeThinking(true);
  setMouth('j-mouth', 'thinking');
  await sleep(2000);

  // ── Phase 6: Judge Delivers Verdict ──
  setJudgeThinking(false);
  setJudgeSpeaking(true);

  const talkJ = startTalking('j-mouth', 300);
  document.getElementById('verdict-box').style.display = 'block';
  document.getElementById('verdict-body').innerHTML = renderMarkdown(data.judge_result);
  await sleep(1800);
  clearInterval(talkJ);
  setMouth('j-mouth', 'judging');

  await sleep(1000);

  // ── Phase 7: Winner Declaration ──
  const winner = data.winner;
  const isModelA = winner.toLowerCase().includes('pro') || winner.toLowerCase().includes('a');
  const winnerName = isModelA ? 'MODEL A' : 'MODEL B';
  const winnerSub = isModelA
    ? 'PRO argument triumphed with superior logic!'
    : 'CON argument dominated with decisive counter-points!';

  document.getElementById('win-name').textContent = winnerName;
  document.getElementById('win-sub').textContent = winnerSub;

  // Hide the button and show countdown initially
  const rematchBtn = document.querySelector('.rematch-btn');
  const countdownEl = document.getElementById('win-countdown');
  rematchBtn.style.display = 'none';
  countdownEl.style.display = 'block';

  document.getElementById('winner-overlay').style.display = 'flex';

  // Flash winning fighter
  if (isModelA) {
    setAvatarState('av-a', 'active');
    setMouth('mouth-a', 'smile');
    setMouth('mouth-b', 'neutral');
  } else {
    setAvatarState('av-b', 'active');
    setMouth('mouth-b', 'smile');
    setMouth('mouth-a', 'neutral');
  }

  setJudgeSpeaking(false);
  setMouth('j-mouth', 'pleased');

  launchConfetti();

  // Load stats
  await loadStats();
  btn.disabled = false;

  // 10-second countdown then reveal button
  let seconds = 10;
  const countdownNum = document.getElementById('countdown-num');
  countdownNum.textContent = seconds;

  const ticker = setInterval(() => {
    seconds--;
    countdownNum.textContent = seconds;
    if (seconds <= 0) {
      clearInterval(ticker);
      countdownEl.style.display = 'none';
      rematchBtn.style.display = 'inline-block';
      rematchBtn.classList.add('btn-reveal');
    }
  }, 1000);
}

// ─── Load Stats ───────────────────────────────
async function loadStats() {
  try {
    const res = await fetch('http://127.0.0.1:8000/stats');
    const stats = await res.json();

    const total = (stats.Pro || 0) + (stats.Con || 0);
    const proRate = total ? ((stats.Pro / total) * 100).toFixed(1) : 0;
    const conRate = total ? ((stats.Con / total) * 100).toFixed(1) : 0;

    document.getElementById('stats').innerHTML = `
      <div class="stats-card">
        <div class="stats-title">📊 OVERALL WIN RATES</div>
        <div class="stats-bars">
          <div class="stat-row">
            <span class="stat-label blue-txt">MODEL A</span>
            <div class="stat-bar-wrap"><div class="stat-bar bar-a" style="width:${proRate}%"></div></div>
            <span class="stat-count blue-txt">${stats.Pro || 0} wins (${proRate}%)</span>
          </div>
          <div class="stat-row">
            <span class="stat-label red-txt">MODEL B</span>
            <div class="stat-bar-wrap"><div class="stat-bar bar-b" style="width:${conRate}%"></div></div>
            <span class="stat-count red-txt">${stats.Con || 0} wins (${conRate}%)</span>
          </div>
        </div>
        <div style="margin-top:12px; font-size:12px; color:var(--muted); letter-spacing:2px;">
          TOTAL BATTLES: ${total}
        </div>
      </div>
    `;
  } catch (e) {
    // stats endpoint not critical
  }
}

// ─── Enter key support ───────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('topic');
  if (input) {
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter') startDebate();
    });
  }
});