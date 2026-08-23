// 抽豬 (pg-gongzhu) - 完整可玩遊戲
// 規則：抽到 1-4 得 1 分並繼續，抽到 5（豬）得 2 分但遊戲結束

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

// KV 金鑰
const HIGHSCORE_KEY = 'pg-gongzhu-highscore';

// 遊戲狀態
const state = {
  score: 0,
  highScore: 0,
  history: [],
  gameOver: false,
};

// 卡片數據（數字 1-5）
const cards = [
  { id: 1, number: 1, label: '1', type: 'number' },
  { id: 2, number: 2, label: '2', type: 'number' },
  { id: 3, number: 3, label: '3', type: 'number' },
  { id: 4, number: 4, label: '4', type: 'number' },
  { id: 5, number: 5, label: '🐷', type: 'pig' }, // 豬
];

// 音效資源（從 game-assets 使用）
const audio = {
  click: new Audio('https://cdn.jsdelivr.net/gh/sampot/playgrounds@main/game-assets/sfx/ui-audio/xylophone_coins_00.ogg'),
  pig: new Audio('https://cdn.jsdelivr.net/gh/sampot/playgrounds@main/game-assets/sfx/ui-audio/grab_grunt_00.ogg'),
  win: new Audio('https://cdn.jsdelivr.net/gh/sampot/playgrounds@main/game-assets/music/music-jingles/jingle_win_00.ogg'),
};

// 預先載入音效（靜音）
Object.values(audio).forEach(a => {
  a.volume = 0.5;
  a.load();
});

// 播放音效
function playSound(key) {
  const s = audio[key];
  if (s) {
    s.currentTime = 0;
    s.play().catch(() => {}); // 忽略自動播放錯誤
  }
}

// 取得宿主注入的 PG.kv（無宿主環境時回 null；最高分僅本局顯示）
async function pgKv() {
  try {
    if (window.PG) {
      if (window.PG.ready) await window.PG.ready;
      return window.PG.kv || null;
    }
  } catch (e) { /* ignore */ }
  return null;
}

// 從 KV 載入最高分
async function loadHighScore() {
  const kv = await pgKv();
  if (!kv) {
    state.highScore = 0;
    return;
  }
  try {
    const raw = await kv.get(HIGHSCORE_KEY);
    state.highScore = Math.max(0, parseInt(raw || '0', 10) || 0);
  } catch (e) {
    // 若 KV 無資料，使用 0
    state.highScore = 0;
  }
}

// 儲存最高分到 KV
async function saveHighScore() {
  if (state.score > state.highScore) {
    state.highScore = state.score;
    const kv = await pgKv();
    if (!kv) return;
    try {
      await kv.put(HIGHSCORE_KEY, String(state.highScore));
    } catch (e) {
      // KV 寫入失敗不影響遊戲
      console.warn('KV write failed:', e);
    }
  }
}

// 抽卡
async function drawCard() {
  if (state.gameOver) return;

  // 隨機抽一張卡
  const card = cards[Math.floor(Math.random() * cards.length)];

  // 計分
  if (card.type === 'pig') {
    // 抽到豬：得 2 分 + 遊戲結束
    state.score += 2;
    state.gameOver = true;
    playSound('pig');
    setTimeout(() => playSound('win'), 200);
  } else {
    // 抽到數字：得 1 分 + 繼續
    state.score += 1;
    playSound('click');
  }

  // 記錄歷史
  state.history.unshift(card);
  if (state.history.length > 10) state.history.pop();

  await saveHighScore();
  render();
}

// 開始新遊戲
function startNewGame() {
  state.score = 0;
  state.history = [];
  state.gameOver = false;

  // 淡出動畫
  const cardsEl = $('.cards');
  if (cardsEl) {
    cardsEl.style.opacity = '0';
    setTimeout(() => {
      render();
      if (cardsEl) cardsEl.style.opacity = '1';
    }, 300);
  } else {
    render();
  }
}

// 渲染 UI
async function render() {
  // 確保高分已載入（首次）
  if (state.history.length === 0 && state.highScore === 0) {
    await loadHighScore();
  }

  const gameDiv = $('#game');

  // 遊戲控制區（重新開始按鈕）
  const restartBtn = document.createElement('button');
  restartBtn.className = 'restart-btn';
  restartBtn.textContent = state.gameOver ? '再玩一次' : '重新開始';
  restartBtn.onclick = startNewGame;

  // 分數面板
  const scoreBoard = document.createElement('div');
  scoreBoard.className = 'score-board';

  const currentScore = document.createElement('div');
  currentScore.className = 'current-score';
  currentScore.innerHTML = `
    <span>目前分數</span>
    <strong>${state.score}</strong>
  `;

  const highScore = document.createElement('div');
  highScore.className = 'high-score';
  highScore.innerHTML = `
    <span>最高分</span>
    <strong>${state.highScore}</strong>
  `;

  scoreBoard.append(currentScore, highScore);

  // 卡片區域
  const cardsContainer = document.createElement('div');
  cardsContainer.className = 'cards';

  // 抽卡按鈕（未結束時顯示）
  if (!state.gameOver) {
    const drawBtn = document.createElement('button');
    drawBtn.className = 'draw-btn';
    drawBtn.innerHTML = '<span>抽一張卡片</span>';
    drawBtn.onclick = drawCard;

    cardsContainer.appendChild(drawBtn);
  }

  // 已抽卡片顯示
  const historyDiv = document.createElement('div');
  historyDiv.className = 'history';

  if (state.history.length > 0) {
    state.history.forEach(card => {
      const cardEl = document.createElement('div');
      cardEl.className = `card ${card.type === 'pig' ? 'pig-card' : ''}`;
      cardEl.innerHTML = `
        <div class="card-inner">
          <div class="card-front">${card.label}</div>
        </div>
      `;
      historyDiv.appendChild(cardEl);
    });
  } else {
    historyDiv.innerHTML = '<p class="empty-msg">點擊抽卡開始遊戲</p>';
  }

  // 遊戲結束狀態
  const statusMsg = document.createElement('div');
  statusMsg.className = 'status-msg';
  if (state.gameOver) {
    statusMsg.innerHTML = `
      <span>遊戲結束</span>
      <p>${state.score >= 10 ? '太神了！' : state.score >= 5 ? '表現不错！' : '再接再厲！'}</p>
    `;
  }

  // 許可宣告（遊戲內 credits）
  const attribution = document.createElement('div');
  attribution.className = 'attribution';
  attribution.innerHTML = '<small>音效來源：Kenney.nl（CC0）</small>';

  gameDiv.innerHTML = '';
  gameDiv.append(restartBtn, scoreBoard, cardsContainer, historyDiv, statusMsg, attribution);
}

// 初始化
render();
