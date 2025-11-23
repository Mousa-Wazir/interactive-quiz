/* ========== QUESTIONS ========== */
const QUESTIONS = [
  { q: "What does HTML stand for?", options: ["Hyperlinks and Text Markup Language","HyperText Markup Language","Home Tool Markup Language","HighText Machine Language"], a: 1 },
  { q: "Which tag is used to include JavaScript?", options: ["<script>", "<js>", "<javascript>", "<code>"], a: 0 },
  { q: "Which CSS property sets text color?", options: ["background-color","font-color","color","text-style"], a: 2 },
  { q: "Which attribute gives an element a unique ID?", options: ["class","id","name","data-id"], a: 1 },
  { q: "Which array method adds an item to the end?", options: ["push()","pop()","shift()","slice()"], a: 0 },
  { q: "How do you write a comment in CSS?", options: ["// comment","/* comment */","<!-- comment -->","# comment"], a: 1 },
  { q: "What does DOM mean?", options: ["Document Object Model","Data Object Model","Desktop Object Model","Document Oriented Model"], a: 0 }
];

/* ========== STATE ========== */
const total = QUESTIONS.length;
let current = 0;
let answers = new Array(total).fill(null);
let timerSeconds = 120; // 2 minutes
let timerInterval = null;

/* ========== ELEMENTS ========== */
const startScreen = document.getElementById('startScreen');
const startBtn = document.getElementById('startBtn');
const themeBtn = document.getElementById('themeBtn');
const quizEl = document.getElementById('quiz');
const qText = document.getElementById('qText');
const optionsList = document.getElementById('optionsList');
const currentNum = document.getElementById('currentNum');
const totalNum = document.getElementById('totalNum');
const progressBar = document.getElementById('progressBar');
const nextBtn = document.getElementById('nextBtn');
const prevBtn = document.getElementById('prevBtn');
const submitBtn = document.getElementById('submitBtn');
const resultEl = document.getElementById('result');
const scoreText = document.getElementById('scoreText');
const message = document.getElementById('message');
const restartBtn = document.getElementById('restartBtn');
const reviewBtn = document.getElementById('reviewBtn');
const timerEl = document.getElementById('timer');

/* init counts */
totalNum.textContent = total;

/* ========== RENDER ========== */
function renderQuestion(idx){
  const item = QUESTIONS[idx];
  qText.textContent = item.q;
  optionsList.innerHTML = '';
  item.options.forEach((opt, i) => {
    const el = document.createElement('div');
    el.className = 'option';
    el.tabIndex = 0;
    if (answers[idx] === i) el.classList.add('selected');
    el.innerHTML = `<div class="letter">${String.fromCharCode(65+i)}</div><div class="text">${opt}</div>`;
    el.addEventListener('click', () => selectOption(idx, i));
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') selectOption(idx, i); });
    optionsList.appendChild(el);
    // a small entrance animation
    el.style.animation = `floatIn .42s ease ${0.06 * i}s both`;
  });

  currentNum.textContent = idx + 1;
  const pct = Math.round((idx / total) * 100);
  progressBar.style.width = pct + '%';

  prevBtn.style.display = idx === 0 ? 'none' : 'inline-block';
  nextBtn.style.display = idx === total - 1 ? 'none' : 'inline-block';
  submitBtn.style.display = idx === total - 1 ? 'inline-block' : 'none';
}

/* ========== SELECT ========== */
function selectOption(qIdx, optIdx){
  answers[qIdx] = optIdx;
  // visually toggle selected
  const children = optionsList.children;
  for (let i=0;i<children.length;i++){
    children[i].classList.toggle('selected', Number(children[i].querySelector('.letter').textContent.charCodeAt(0) - 65) === optIdx);
  }
}

/* ========== TIMER ========== */
function startTimer(){
  clearInterval(timerInterval);
  let t = timerSeconds;
  function tick(){
    const mm = String(Math.floor(t/60)).padStart(2,'0');
    const ss = String(t%60).padStart(2,'0');
    timerEl.textContent = `${mm}:${ss}`;
    if (t <= 0){
      clearInterval(timerInterval);
      finishQuiz();
    }
    t--;
  }
  tick();
  timerInterval = setInterval(tick,1000);
}

/* ========== FINISH ========== */
function finishQuiz(){
  clearInterval(timerInterval);
  let score = 0;
  const review = [];
  for (let i=0;i<total;i++){
    if (answers[i] === QUESTIONS[i].a) score++;
    review.push({ q: QUESTIONS[i].q, chosen: answers[i], correct: QUESTIONS[i].a });
  }

  quizEl.style.display = 'none';
  resultEl.style.display = 'block';
  scoreText.textContent = `${score} / ${total}`;
  const pct = Math.round((score/total)*100);
  if (pct === 100) message.textContent = "Perfect! Zabardast!";
  else if (pct >= 75) message.textContent = "Great job!";
  else if (pct >= 50) message.textContent = "Good attempt — keep practicing!";
  else message.textContent = "Try again — you can do it!";

  reviewBtn.dataset.review = JSON.stringify(review);
}

/* ========== RESTART ========== */
function restartQuiz(){
  clearInterval(timerInterval);
  answers = new Array(total).fill(null);
  current = 0;
  timerSeconds = 120;
  resultEl.style.display = 'none';
  quizEl.style.display = 'none';
  startScreen.style.display = 'flex';
  progressBar.style.width = '0%';
  timerEl.textContent = '02:00';
}

/* ========== EVENTS ========== */
startBtn.addEventListener('click', () => {
  startScreen.style.display = 'none';
  quizEl.style.display = 'block';
  current = 0;
  renderQuestion(current);
  startTimer();
});

themeBtn.addEventListener('click', () => {
  // Toggle accent between purple-cyan and pink-green
  const root = document.documentElement;
  const cur = getComputedStyle(root).getPropertyValue('--accent1').trim();
  if (cur === '#7c3aed'){
    root.style.setProperty('--accent1','#ec4899'); // pink
    root.style.setProperty('--accent2','#10b981'); // green
  } else {
    root.style.setProperty('--accent1','#7c3aed');
    root.style.setProperty('--accent2','#06b6d4');
  }
});

nextBtn.addEventListener('click', () => {
  if (current < total - 1){ current++; renderQuestion(current); }
});
prevBtn.addEventListener('click', () => {
  if (current > 0){ current--; renderQuestion(current); }
});
submitBtn.addEventListener('click', finishQuiz);
restartBtn.addEventListener('click', () => { restartQuiz(); });
reviewBtn.addEventListener('click', () => {
  const r = JSON.parse(reviewBtn.dataset.review || '[]');
  let text = 'Review:\n\n';
  r.forEach((it, idx) => {
    const chosen = it.chosen === null ? 'No Answer' : String.fromCharCode(65 + it.chosen) + '. ' + (QUESTIONS[idx].options[it.chosen] || '');
    const correct = String.fromCharCode(65 + it.correct) + '. ' + QUESTIONS[idx].options[it.correct];
    text += `Q${idx+1}: ${it.q}\nYour: ${chosen}\nCorrect: ${correct}\n\n`;
  });
  alert(text);
});

/* keyboard nav */
document.addEventListener('keydown', (e) => {
  if (quizEl.style.display !== 'block') return;
  if (e.key === 'ArrowRight') nextBtn.click();
  if (e.key === 'ArrowLeft') prevBtn.click();
});

/* initial render (hidden state) */
renderQuestion(0);
