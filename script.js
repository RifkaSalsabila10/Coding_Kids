// ===== GLOBAL STATE =====
let totalStars = 0;
const puzzleDone = {};

function showPanel(id) {
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  const panels = ['home', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6'];
  const idx = panels.indexOf(id);
  if (idx >= 0) document.querySelectorAll('.nav-btn')[idx].classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (id === 'p4') initP4();
}

function showFB(id, ok, msg) {
  const el = document.getElementById(id + '-fb');
  el.textContent = msg;
  el.className = 'feedback show ' + (ok ? 'ok' : 'err');
}

function finishPuzzle(id, stars) {
  if (!puzzleDone[id]) {
    puzzleDone[id] = true;
    totalStars += stars;
    document.getElementById('total-stars-display').textContent = totalStars + ' ⭐';
  }
  launchConfetti();
  setTimeout(() => showPanel('home'), 1800);
}

// ===== CONFETTI =====
function launchConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  canvas.style.display = 'block';
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const pieces = Array.from({ length: 120 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height - canvas.height,
    r: Math.random() * 8 + 4,
    c: `hsl(${Math.random() * 360},90%,60%)`,
    s: Math.random() * 3 + 1,
    a: Math.random() * Math.PI * 2,
    ra: (Math.random() - .5) * .2
  }));
  let f = 0;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach(p => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.a);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r);
      ctx.restore();
      p.y += p.s;
      p.a += p.ra;
      if (p.y > canvas.height) p.y = -10;
    });
    f++;
    if (f < 120) requestAnimationFrame(draw);
    else canvas.style.display = 'none';
  }
  draw();
}

// ===== P1: MATCH FACES =====
const faces  = ['😊', '😢', '😠', '😲', '😴'];
const facesR = ['😲', '😊', '😢', '😴', '😠'];
// left[0]=😊 -> right[1]=😊 | left[1]=😢 -> right[2]=😢
// left[2]=😠 -> right[4]=😠 | left[3]=😲 -> right[0]=😲 | left[4]=😴 -> right[3]=😴
const p1Ans = { 0: 1, 1: 2, 2: 4, 3: 0, 4: 3 };
let p1Sel = null, p1Matched = {};

(function initP1() {
  const lc = document.getElementById('p1-left');
  const rc = document.getElementById('p1-right');
  faces.forEach((f, i) => {
    const d = document.createElement('div');
    d.className = 'm-item'; d.textContent = f; d.dataset.idx = i; d.dataset.side = 'left';
    d.onclick = () => selectMatch('left', i, d);
    lc.appendChild(d);
  });
  facesR.forEach((f, i) => {
    const d = document.createElement('div');
    d.className = 'm-item'; d.textContent = f; d.dataset.idx = i; d.dataset.side = 'right';
    d.onclick = () => selectMatch('right', i, d);
    rc.appendChild(d);
  });
})();

function selectMatch(side, idx, el) {
  if (el.classList.contains('ok')) return;
  if (p1Sel === null) {
    document.querySelectorAll('#p1-left .m-item, #p1-right .m-item').forEach(e => e.classList.remove('sel'));
    el.classList.add('sel');
    p1Sel = { side, idx, el };
  } else {
    if (p1Sel.side === side) {
      document.querySelectorAll('#p1-left .m-item, #p1-right .m-item').forEach(e => e.classList.remove('sel'));
      el.classList.add('sel');
      p1Sel = { side, idx, el };
      return;
    }
    const li   = side === 'right' ? p1Sel.idx : idx;
    const ri   = side === 'right' ? idx : p1Sel.idx;
    const lEl  = side === 'right' ? p1Sel.el : el;
    const rEl  = side === 'right' ? el : p1Sel.el;
    const correct = p1Ans[li] === ri;
    if (correct) {
      lEl.classList.remove('sel'); lEl.classList.add('ok');
      rEl.classList.remove('sel'); rEl.classList.add('ok');
      p1Matched[li] = ri;
      const cnt = Object.keys(p1Matched).length;
      document.getElementById('p1-score').textContent = cnt + ' / 5 ⭐';
      document.getElementById('p1-prog').style.width = (cnt / 5 * 100) + '%';
      if (cnt === 5) {
        showFB('p1', true, 'Semua cocok! Kamu hebat! 🎉');
        document.getElementById('p1-next').disabled = false;
      }
    } else {
      lEl.classList.add('ng'); rEl.classList.add('ng');
      setTimeout(() => { lEl.classList.remove('ng', 'sel'); rEl.classList.remove('ng', 'sel'); }, 500);
      showFB('p1', false, 'Belum cocok, coba lagi! 💪');
    }
    p1Sel = null;
  }
}

// ===== P2: COLOR NUMBER =====
const p2Colors = ['#E24B4A', '#FAC775', '#639922', '#378ADD', '#8B5E3C'];
const p2Grid   = [[1,2,3,4,5],[2,4,5,1,3],[1,5,3,4,2],[5,2,1,3,4],[3,1,4,2,5]];
let p2SelColor = p2Colors[0];
let p2Painted  = {};

(function initP2() {
  const pal = document.getElementById('p2-palette');
  p2Colors.forEach((c, i) => {
    const d = document.createElement('div');
    d.className = 'pal-dot' + (i === 0 ? ' sel' : '');
    d.style.background = c;
    d.onclick = () => {
      document.querySelectorAll('.pal-dot').forEach(e => e.classList.remove('sel'));
      d.classList.add('sel');
      p2SelColor = c;
    };
    pal.appendChild(d);
  });

  const grid = document.getElementById('p2-grid');
  p2Grid.forEach((row, ri) => {
    const rowDiv = document.createElement('div');
    rowDiv.className = 'num-row';
    row.forEach((n, ci) => {
      const cell = document.createElement('div');
      cell.className = 'num-cell';
      cell.textContent = n;
      cell.id = `c${ri}-${ci}`;
      cell.dataset.n = n;
      cell.onclick = () => {
        cell.style.background = p2SelColor;
        cell.style.color = '#fff';
        cell.classList.add('painted');
        p2Painted[`${ri}-${ci}`] = { color: p2SelColor, n };
        // Update score realtime
        let correct = 0, total = 0;
        p2Grid.forEach((r2, r2i) => r2.forEach((n2, c2i) => {
          total++;
          const entry = p2Painted[`${r2i}-${c2i}`];
          if (entry && entry.color === p2Colors[n2 - 1]) correct++;
        }));
        document.getElementById('p2-score').textContent = correct + ' ⭐';
      };
      rowDiv.appendChild(cell);
    });
    grid.appendChild(rowDiv);
  });
})();

function checkColors() {
  let correct = 0, total = 0;
  p2Grid.forEach((row, ri) => row.forEach((n, ci) => {
    total++;
    const entry = p2Painted[`${ri}-${ci}`];
    if (entry && entry.color === p2Colors[n - 1]) correct++;
  }));
  if (correct === total) {
    showFB('p2', true, 'Warna semua tepat! Luar biasa! 🌈');
    if (!puzzleDone['p2']) {
      puzzleDone['p2'] = true;
      totalStars += 8;
      document.getElementById('total-stars-display').textContent = totalStars + ' ⭐';
    }
    launchConfetti();
  } else {
    showFB('p2', false, `${correct} dari ${total} benar. Coba yang salah lagi! 💪`);
  }
}

// ===== P3: ANIMAL FOOD =====
const p3Animals = [
  { a: '🐭', opts: ['🥩', '🧀', '🌿'], ans: 1 },
  { a: '🐰', opts: ['🥕', '🍖', '🐟'], ans: 0 },
  { a: '🐯', opts: ['🌾', '🥕', '🍖'], ans: 2 },
  { a: '🐶', opts: ['🌿', '🍖', '🍎'], ans: 1 },
  { a: '🐒', opts: ['🍖', '🍎', '🐟'], ans: 1 },
  { a: '🐧', opts: ['🌿', '🥕', '🐟'], ans: 2 },
];
let p3Done = {}, p3Count = 0;

(function initP3() {
  const grid = document.getElementById('p3-grid');
  p3Animals.forEach((item, i) => {
    const row = document.createElement('div');
    row.className = 'animal-row';
    const face = document.createElement('div');
    face.className = 'animal-face';
    face.textContent = item.a;
    const opts = document.createElement('div');
    opts.className = 'food-opts';
    item.opts.forEach((f, j) => {
      const btn = document.createElement('div');
      btn.className = 'food-btn';
      btn.textContent = f;
      btn.id = `af-${i}-${j}`;
      btn.onclick = () => {
        if (p3Done[i]) return;
        if (j === item.ans) {
          btn.classList.add('ok');
          p3Done[i] = true;
          p3Count++;
          document.getElementById('p3-score').textContent = p3Count + ' / 6 ⭐';
          document.getElementById('p3-prog').style.width = (p3Count / 6 * 100) + '%';
          if (p3Count === 6) {
            showFB('p3', true, 'Semua hewan kenyang! 🎊');
            document.getElementById('p3-next').disabled = false;
          }
        } else {
          btn.classList.add('ng');
          showFB('p3', false, 'Bukan makanannya itu! Coba lagi! 🤔');
          setTimeout(() => btn.classList.remove('ng'), 500);
        }
      };
      opts.appendChild(btn);
    });
    row.appendChild(face);
    row.appendChild(opts);
    grid.appendChild(row);
  });
})();

// ===== P4: CIRCLE COLOR CONNECT =====
const p4Pairs = [
  { color: '#E24B4A', label: 'Merah' },
  { color: '#FAC775', label: 'Kuning' },
  { color: '#639922', label: 'Hijau' },
  { color: '#378ADD', label: 'Biru' },
  { color: '#A855F7', label: 'Ungu' },
  { color: '#FF6B9D', label: 'Pink' },
  { color: '#FF8C42', label: 'Oranye' },
  { color: '#4ECDC4', label: 'Tosca' },
];

function getCirclePos(i, total, cx, cy, r) {
  const angle = (i / total) * Math.PI * 2 - Math.PI / 2;
  return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
}

let p4Circles = [], p4Sel = null, p4Connected = {}, p4ConnCount = 0, p4Lines = [];
let p4CanvasListener = null; // FIX: track listener to prevent stacking

function initP4() {
  const canvas = document.getElementById('p4-canvas');
  const ctx = canvas.getContext('2d');

  // FIX: Remove old listener before adding new one
  if (p4CanvasListener) {
    canvas.removeEventListener('click', p4CanvasListener);
  }

  const total = p4Pairs.length * 2;
  const cx = 160, cy = 160, r = 120;
  const positions = Array.from({ length: total }, (_, i) => getCirclePos(i, total, cx, cy, r));
  const allPairs = [
    ...p4Pairs.map((p, i) => ({ ...p, pairIdx: i, id: 'a' + i })),
    ...p4Pairs.map((p, i) => ({ ...p, pairIdx: i, id: 'b' + i }))
  ];
  // Shuffle
  for (let i = allPairs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [allPairs[i], allPairs[j]] = [allPairs[j], allPairs[i]];
  }
  p4Circles   = allPairs.map((item, i) => ({ ...item, x: positions[i].x, y: positions[i].y, radius: 14 }));
  p4Lines     = [];
  p4Connected = {};
  p4ConnCount = 0;
  p4Sel       = null;

  renderP4(canvas, ctx);

  p4CanvasListener = (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (canvas.width / rect.width);
    const my = (e.clientY - rect.top)  * (canvas.height / rect.height);
    let hit = null;
    p4Circles.forEach((c, i) => {
      const dx = mx - c.x, dy = my - c.y;
      if (Math.sqrt(dx * dx + dy * dy) < c.radius + 4 && !p4Connected[c.id]) hit = i;
    });
    if (hit === null) return;
    if (p4Sel === null) {
      p4Sel = hit;
    } else if (p4Sel === hit) {
      p4Sel = null;
    } else {
      const a = p4Circles[p4Sel], b = p4Circles[hit];
      if (a.pairIdx === b.pairIdx && a.id !== b.id) {
        p4Connected[a.id] = true;
        p4Connected[b.id] = true;
        p4Lines.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, color: a.color });
        p4ConnCount++;
        document.getElementById('p4-score').textContent = p4ConnCount + ' / 8 ⭐';
        document.getElementById('p4-prog').style.width = (p4ConnCount / 8 * 100) + '%';
        if (p4ConnCount === 8) {
          showFB('p4', true, 'Semua terhubung! Kamu keren! 🌟');
          document.getElementById('p4-next').disabled = false;
        } else {
          showFB('p4', true, 'Cocok! Cari pasangan lainnya! 👍');
        }
        p4Sel = null;
      } else {
        showFB('p4', false, 'Bukan pasangannya! Coba warna yang sama! 🎨');
        p4Sel = null;
      }
    }
    renderP4(canvas, ctx);
  };

  canvas.addEventListener('click', p4CanvasListener);
}

function renderP4(canvas, ctx) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  // Draw lines
  p4Lines.forEach(l => {
    ctx.beginPath();
    ctx.moveTo(l.x1, l.y1);
    ctx.lineTo(l.x2, l.y2);
    ctx.strokeStyle = l.color;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.stroke();
  });
  // FIX: Draw circles with correct index reference
  p4Circles.forEach((c, i) => {
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.radius, 0, Math.PI * 2);
    ctx.fillStyle = p4Connected[c.id] ? c.color + 'cc' : c.color;
    ctx.fill();
    if (p4Sel === i) {
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
    } else if (p4Connected[c.id]) {
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2; ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 1.5; ctx.stroke();
    }
  });
}

// ===== P5: ARROW DIRECTION =====
const arrowColors  = ['#378ADD', '#E24B4A', '#639922', '#FAC775', '#888'];
const arrowSymbols = ['↑', '↓', '←', '→', '✗'];
const arrowLabels  = ['Atas', 'Bawah', 'Kiri', 'Kanan', 'Tidak Ada'];
const p5Rows = [
  { circles: [0, 3, 2, 1, 0, 3], answers: ['↑', '→', '←', '↓', '↑', '→'] },
  { circles: [2, 0, 3, 4, 1, 2], answers: ['←', '↑', '→', '✗', '↓', '←'] },
  { circles: [1, 2, 4, 0, 3, 1], answers: ['↓', '←', '✗', '↑', '→', '↓'] },
  { circles: [3, 1, 0, 2, 4, 3], answers: ['→', '↓', '↑', '←', '✗', '→'] },
];
let p5UserAnswers = {};

(function initP5() {
  const grid = document.getElementById('p5-grid');
  p5Rows.forEach((row, ri) => {
    const wrap = document.createElement('div');
    wrap.className = 'arr-row-wrap';
    const circDiv = document.createElement('div');
    circDiv.className = 'arr-circles';
    row.circles.forEach(ci => {
      const c = document.createElement('div');
      c.className = 'arr-c';
      c.style.background = arrowColors[ci];
      c.title = arrowLabels[ci];
      circDiv.appendChild(c);
    });
    const cellDiv = document.createElement('div');
    cellDiv.className = 'arr-cells';
    row.circles.forEach((_, ci) => {
      const cell = document.createElement('div');
      cell.className = 'arr-cell';
      cell.id = `arr-${ri}-${ci}`;
      cell.onclick = () => {
        const syms = ['↑', '↓', '←', '→', '✗', ''];
        const cur  = cell.textContent;
        const next = syms[(syms.indexOf(cur) + 1) % syms.length];
        cell.textContent = next;
        cell.classList.toggle('filled', next !== '');
        if (!p5UserAnswers[ri]) p5UserAnswers[ri] = {};
        p5UserAnswers[ri][ci] = next;
      };
      cellDiv.appendChild(cell);
    });
    wrap.appendChild(circDiv);
    wrap.appendChild(cellDiv);
    grid.appendChild(wrap);
    const sp = document.createElement('div');
    sp.style.height = '6px';
    grid.appendChild(sp);
  });
})();

function checkArrows() {
  let correct = 0;
  p5Rows.forEach((row, ri) => {
    let rowOk = true;
    row.answers.forEach((ans, ci) => {
      if ((p5UserAnswers[ri]?.[ci] || '') !== ans) rowOk = false;
    });
    if (rowOk) correct++;
  });
  document.getElementById('p5-score').textContent = correct + ' / 4 ⭐';
  if (correct === p5Rows.length) {
    showFB('p5', true, 'Semua panah benar! Kamu jago coding! 🚀');
    if (!puzzleDone['p5']) {
      puzzleDone['p5'] = true;
      totalStars += 10;
      document.getElementById('total-stars-display').textContent = totalStars + ' ⭐';
    }
    launchConfetti();
  } else {
    showFB('p5', false, `${correct} dari ${p5Rows.length} baris benar. Klik kotak untuk ganti arah! 💪`);
  }
}

// ===== P6: COORDINATE GRID =====
const p6Items = [
  { emoji: '🐸', col: 'C', row: 2 },
  { emoji: '⚽', col: 'G', row: 5 },
  { emoji: '🌺', col: 'B', row: 7 },
  { emoji: '🦋', col: 'E', row: 3 },
  { emoji: '🏠', col: 'H', row: 8 },
  { emoji: '🌟', col: 'D', row: 6 },
];
const cols = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];

(function initP6() {
  const table = document.getElementById('p6-table');
  // Header row
  const hr = document.createElement('tr');
  const th0 = document.createElement('th');
  th0.textContent = '';
  hr.appendChild(th0);
  cols.forEach(c => {
    const th = document.createElement('th');
    th.textContent = c;
    hr.appendChild(th);
  });
  table.appendChild(hr);
  // Data rows
  for (let r = 1; r <= 9; r++) {
    const tr = document.createElement('tr');
    const th = document.createElement('th');
    th.textContent = r;
    tr.appendChild(th);
    cols.forEach(c => {
      const td = document.createElement('td');
      const item = p6Items.find(i => i.col === c && i.row === r);
      if (item) { td.textContent = item.emoji; td.classList.add('placed'); }
      tr.appendChild(td);
    });
    table.appendChild(tr);
  }
  // Answer inputs
  const ans = document.getElementById('p6-answers');
  p6Items.forEach((item, i) => {
    const row = document.createElement('div');
    row.className = 'coord-q';
    row.innerHTML = `
      <span class="coord-emoji">${item.emoji}</span>
      <span style="flex:1;font-size:.85rem">Kolom & Baris:</span>
      <input class="coord-input" id="p6-col-${i}" placeholder="Kolom (A-I)" maxlength="1">
      <input class="coord-input" id="p6-row-${i}" placeholder="Baris (1-9)" maxlength="1">
    `;
    ans.appendChild(row);
  });
})();

function checkCoords() {
  let correct = 0;
  p6Items.forEach((item, i) => {
    const colIn = document.getElementById(`p6-col-${i}`);
    const rowIn = document.getElementById(`p6-row-${i}`);
    const cOk = colIn.value.toUpperCase() === item.col;
    const rOk = parseInt(rowIn.value) === item.row;
    colIn.className = 'coord-input ' + (cOk ? 'ok' : 'ng');
    rowIn.className = 'coord-input ' + (rOk ? 'ok' : 'ng');
    if (cOk && rOk) correct++;
  });
  document.getElementById('p6-score').textContent = correct + ' / 6 ⭐';
  if (correct === 6) {
    showFB('p6', true, 'Semua koordinat benar! Kamu bisa jadi navigator! 🗺️');
    if (!puzzleDone['p6']) {
      puzzleDone['p6'] = true;
      totalStars += 10;
      document.getElementById('total-stars-display').textContent = totalStars + ' ⭐';
    }
    launchConfetti();
  } else {
    showFB('p6', false, `${correct} dari 6 benar. Perhatikan kolom (huruf) dan baris (angka)! 🤓`);
  }
}