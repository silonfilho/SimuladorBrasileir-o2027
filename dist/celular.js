// Celular: botão "Simular" que abre uma aba de baixo para cima. A classificação continua
// visível em cima enquanto se simula, com os dois clubes do jogo destacados.
(() => {
'use strict';
const sheet = $('sheet'), openButton = $('sheet-open');
const mobile = matchMedia('(max-width: 700px)');
const motion = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;
let current = 0; // posição do jogo selecionado na ordem da rodada
let gameKey = '';
const arrowLeft = '<svg viewBox="0 0 12 16" aria-hidden="true"><path d="M9 1 L2 8 L9 15"/></svg>';
const arrowRight = '<svg viewBox="0 0 12 16" aria-hidden="true"><path d="M3 1 L10 8 L3 15"/></svg>';

const order = () => fixtureOrder[state.round];
const matchAt = position => order()[position];
const pairOf = match => roundValues()[match];
const shortDate = datetime => {
  const date = datetime.slice(0, 10);
  const weekday = weekdayNames[new Date(date).getUTCDay()];
  return weekday[0].toUpperCase() + weekday.slice(1) + ' ' + date.slice(8, 10) + '/' + date.slice(5, 7) +
    ' · ' + (datetime.length > 10 ? datetime.slice(11, 16) : 'horário a definir');
};

function setScore(match, pair) {
  const values = roundValues();
  values[match] = pair;
  state.results[state.round] = values;
  drawTable();
}

// ---------- Desenho ----------
function drawRound() {
  const round = state.round;
  $('sheet-round').innerHTML =
    '<button type="button" data-go="-1" aria-label="Rodada anterior"' + (round === 0 ? ' disabled' : '') + '>' + arrowLeft + '</button>' +
    '<span aria-current="true">' + (round + 1) + 'ª rodada</span>' +
    '<button type="button" data-go="1" aria-label="Próxima rodada"' + (round === schedule.length - 1 ? ' disabled' : '') + '>' + arrowRight + '</button>';
}
function drawChips() {
  const values = roundValues();
  $('sheet-chips').innerHTML = order().map((match, position) => {
    const [home, away] = schedule[state.round][match];
    const pair = values[match];
    const done = completeScore(pair);
    const score = done ? pair[0] + '-' + pair[1] : pair.some(v => v !== '') ? (pair[0] || '·') + '-' + (pair[1] || '·') : 'x';
    return '<button type="button" role="tab" class="sheet-chip' + (done ? ' is-done' : '') + '" data-pos="' + position + '" aria-selected="' +
      (position === current) + '" aria-label="' + clubs[home][0] + ' ' + score + ' ' + clubs[away][0] + '">' +
      '<img src="' + crests[home] + '" alt=""><b>' + score + '</b><img src="' + crests[away] + '" alt=""></button>';
  }).join('');
}
function side(id, slot, match, value) {
  return '<div class="sheet-team">' +
    '<button type="button" class="sheet-step" data-side="' + slot + '" data-delta="1" aria-label="Mais um gol do ' + clubs[id][0] + '">+</button>' +
    '<input class="goal sheet-goal" type="text" inputmode="numeric" pattern="[0-9]+" autocomplete="off" data-match="' + match + '" data-side="' + slot +
    '" enterkeyhint="next" value="' + value + '" aria-label="Gols do ' + clubs[id][0] + '">' +
    '<button type="button" class="sheet-step" data-side="' + slot + '" data-delta="-1" aria-label="Menos um gol do ' + clubs[id][0] + '">−</button></div>';
}
function drawGame() {
  const match = matchAt(current);
  const [home, away] = schedule[state.round][match];
  const pair = pairOf(match);
  const key = state.round + ':' + match;
  if (key !== gameKey) {
    gameKey = key;
    const club = id => '<div class="sheet-club"><img src="' + crests[id] + '" alt=""><span>' + (clubs[id][2] ?? clubs[id][0]) + '</span></div>';
    $('sheet-game').innerHTML =
      '<p class="sheet-date">' + shortDate(dates[state.round][match].datetime) + '</p>' +
      '<div class="sheet-match">' +
      '<button type="button" class="sheet-nav" data-move="-1" aria-label="Jogo anterior"' + (current === 0 ? ' disabled' : '') + '>' + arrowLeft + '</button>' +
      club(home) + side(home, 0, match, pair[0]) + '<span class="sheet-x" aria-hidden="true">–</span>' + side(away, 1, match, pair[1]) + club(away) +
      '<button type="button" class="sheet-nav" data-move="1" aria-label="Próximo jogo"' + (current === order().length - 1 ? ' disabled' : '') + '>' + arrowRight + '</button>' +
      '</div>';
    if (motion()) $('sheet-game').querySelector('.sheet-match').animate(
      [{opacity: 0, transform: 'translateX(' + (enterFrom * 24) + 'px)'}, {opacity: 1, transform: 'none'}], {duration: 260, easing: 'ease-out'});
  } else {
    // Mesmo jogo: só atualiza os números, sem tirar o foco de quem está digitando.
    $('sheet-game').querySelectorAll('input.sheet-goal').forEach(field => {
      if (field !== document.activeElement) field.value = pair[field.dataset.side];
    });
  }
  const done = completeScore(pair);
  $('sheet-quick').innerHTML =
    '<button type="button" class="sheet-clear" data-quick="clear" aria-label="Limpar este jogo"' + (pair.some(v => v !== '') ? '' : ' disabled') + '>' +
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v7m4-7v7"/></svg></button>' +
    ['1-0', '0-0', '0-1'].map(score => '<button type="button" data-quick="' + score + '"' +
      (done && pair.join('-') === score ? ' aria-pressed="true"' : '') + '>' + score + '</button>').join('') +
    '<span class="sheet-count">' + (current + 1) + '/' + order().length + '</span>';
}
// Classificação compacta enquanto a aba está aberta: só os clubes do jogo, cada um com
// quem está logo acima e logo abaixo. Quem entra no recorte aparece com animação.
let shownRows = new Set();
function compactTable() {
  const rows = [...$('table').querySelectorAll('tr[data-id]')];
  if (sheet.hidden) {
    rows.forEach(row => row.classList.remove('is-near', 'is-gap'));
    shownRows = new Set();
    return;
  }
  const teams = schedule[state.round][matchAt(current)].map(String);
  const near = new Set();
  rows.forEach((row, index) => {
    if (!teams.includes(row.dataset.id)) return;
    const start = Math.max(0, Math.min(rows.length - 3, index - 1));
    for (let k = start; k < start + 3; k++) near.add(k);
  });
  rows.forEach((row, index) => {
    const isNear = near.has(index);
    row.classList.toggle('is-near', isNear);
    // Linha separando os dois recortes quando eles não são vizinhos.
    row.classList.toggle('is-gap', isNear && index > 0 && !near.has(index - 1) && [...near].some(k => k < index));
    if (isNear && !shownRows.has(row.dataset.id) && shownRows.size && motion()) {
      row.animate([{opacity: 0, transform: 'translateY(-6px)'}, {opacity: 1, transform: 'none'}], {duration: 380, easing: 'ease-out'});
    }
  });
  shownRows = new Set(rows.filter(row => row.classList.contains('is-near')).map(row => row.dataset.id));
}
let enterFrom = 0;
function draw() {
  if (sheet.hidden) return;
  drawRound();
  drawChips();
  drawGame();
  compactTable();
  fit();
}
// Encaixa tudo na tela: a aba começa logo abaixo dos escudos das zonas e vai até o fim
// da tela, sem rolagem. Se faltar espaço, as linhas da classificação ficam mais baixas.
const root = document.documentElement;
function fit() {
  if (sheet.hidden) {
    sheet.style.top = '';
    sheet.classList.remove('is-roomy');
    root.style.removeProperty('--compact-row');
    root.classList.remove('sheet-lock');
    return;
  }
  root.classList.add('sheet-lock');
  window.scrollTo(0, 0);
  sheet.style.top = '';
  sheet.classList.remove('is-roomy');
  const natural = sheet.offsetHeight;
  const contentBottom = () => $('zone-summary').getBoundingClientRect().bottom + 8;
  const setRow = row => root.style.setProperty('--compact-row', row + 'px');
  setRow(27);
  const extra = window.innerHeight - natural - contentBottom();
  if (extra > 0) {
    // Sobra espaço: as linhas da classificação crescem (até um limite) para preencher.
    const rows = $('table').querySelectorAll('tr.is-near').length || 6;
    setRow(Math.min(46, 27 + Math.floor(extra / rows)));
  } else {
    for (const row of [24, 21, 19]) {
      setRow(row);
      if (contentBottom() + natural <= window.innerHeight) break;
    }
  }
  sheet.style.top = Math.min(contentBottom(), window.innerHeight - natural) + 'px';
  // Ainda sobrando espaço na aba: versão maior do jogo, com os blocos espaçados por igual.
  sheet.classList.toggle('is-roomy', sheet.offsetHeight - natural > 70);
}
addEventListener('resize', () => { if (!sheet.hidden) fit(); });
// Destaca os clubes do jogo na classificação, sem mexer na rolagem da página.
function markTable() {
  const [home, away] = schedule[state.round][matchAt(current)];
  highlighted = [String(home), String(away)];
  applyHighlight();
}
function select(position, direction = 0) {
  const total = order().length;
  current = Math.max(0, Math.min(total - 1, position));
  enterFrom = direction;
  draw();
  markTable();
  const chip = $('sheet-chips').querySelector('[data-pos="' + current + '"]');
  chip?.scrollIntoView({block: 'nearest', inline: 'center', behavior: motion() ? 'smooth' : 'auto'});
}

// ---------- Abrir e fechar ----------
function open() {
  if (!sheet.hidden) return;
  sheet.hidden = false;
  openButton.setAttribute('aria-expanded', 'true');
  document.body.classList.add('sheet-is-open');
  gameKey = '';
  enterFrom = 0;
  // Na primeira vez, começa no primeiro jogo sem placar; depois, volta onde parou.
  if (!opened || openedRound !== state.round) {
    const values = roundValues();
    const pending = order().findIndex(match => !completeScore(values[match]));
    current = pending === -1 ? 0 : pending;
  }
  opened = true;
  draw();
  if (motion()) sheet.animate([{transform: 'translateY(100%)'}, {transform: 'none'}], {duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)'});
  requestAnimationFrame(() => {
    markTable();
    $('sheet-chips').querySelector('[data-pos="' + current + '"]')?.scrollIntoView({block: 'nearest', inline: 'center'});
  });
  $('sheet-close').focus();
}
let closing = false;
let opened = false, openedRound = 0;
function close() {
  if (sheet.hidden || closing) return;
  closing = true;
  const finish = () => {
    closing = false;
    sheet.hidden = true;
    openedRound = state.round;
    sheet.style.transform = '';
    openButton.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('sheet-is-open');
    highlighted = [];
    applyHighlight();
    compactTable();
    fit();
    openButton.focus();
  };
  if (!motion()) { finish(); return; }
  const from = sheet.style.transform || 'none';
  sheet.animate([{transform: from}, {transform: 'translateY(100%)'}], {duration: 240, easing: 'ease-in'}).onfinish = finish;
}
openButton.onclick = open;
$('sheet-close').onclick = event => { if (event.detail === 0) close(); };
document.addEventListener('keydown', event => { if (event.key === 'Escape' && !sheet.hidden) close(); });
mobile.addEventListener('change', () => { if (!mobile.matches) close(); });

// Arrastar a alça para baixo fecha a aba.
let dragStart = null;
$('sheet-grip').addEventListener('pointerdown', event => {
  dragStart = {y: event.clientY, moved: 0};
  $('sheet-grip').setPointerCapture(event.pointerId);
});
$('sheet-grip').addEventListener('pointermove', event => {
  if (!dragStart) return;
  dragStart.moved = Math.max(0, event.clientY - dragStart.y);
  sheet.style.transform = 'translateY(' + dragStart.moved + 'px)';
});
const endDrag = () => {
  if (!dragStart) return;
  const {moved} = dragStart;
  dragStart = null;
  // Um toque na alça (sem arrastar) ou um arrasto longo fecha a aba.
  if (moved > 70 || moved < 4) { close(); return; }
  if (moved > 0 && motion()) sheet.animate([{transform: sheet.style.transform}, {transform: 'none'}], {duration: 180, easing: 'ease-out'});
  sheet.style.transform = '';
};
$('sheet-grip').addEventListener('pointerup', endDrag);
$('sheet-grip').addEventListener('pointercancel', endDrag);

// ---------- Ações ----------
sheet.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  if (button.dataset.go) {
    navigate(state.round + Number(button.dataset.go));
    gameKey = '';
    select(0, Number(button.dataset.go));
  } else if (button.dataset.pos) {
    const position = Number(button.dataset.pos);
    select(position, Math.sign(position - current));
  } else if (button.dataset.move) {
    select(current + Number(button.dataset.move), Number(button.dataset.move));
  } else if (button.dataset.delta) {
    const match = matchAt(current);
    const pair = pairOf(match).map(value => value === '' ? 0 : Number(value));
    pair[button.dataset.side] = Math.max(0, pair[button.dataset.side] + Number(button.dataset.delta));
    setScore(match, pair.map(String));
    const field = sheet.querySelector('input.sheet-goal[data-side="' + button.dataset.side + '"]');
    if (field && motion()) field.animate([{transform: 'scale(1.18)'}, {transform: 'none'}], {duration: 220, easing: 'ease-out'});
  } else if (button.dataset.quick) {
    const match = matchAt(current);
    if (button.dataset.quick === 'clear') { setScore(match, ['', '']); return; }
    setScore(match, button.dataset.quick.split('-'));
  }
});
// Enter (teclado do celular) ou setas: do mandante vai ao visitante; do visitante, ao
// próximo jogo, já com o campo do mandante pronto. No último jogo, vai para a próxima rodada.
sheet.addEventListener('keydown', event => {
  const field = event.target;
  if (event.isComposing || !field.matches('input.sheet-goal')) return;
  const forward = event.key === 'ArrowRight' || event.key === 'Enter';
  const back = event.key === 'ArrowLeft';
  if (!forward && !back) return;
  event.preventDefault();
  if (event.repeat && event.key === 'Enter') return;
  const sideNow = Number(field.dataset.side);
  const focusSide = slot => {
    const next = sheet.querySelector('input.sheet-goal[data-side="' + slot + '"]');
    next.focus();
    next.select();
  };
  if (forward && sideNow === 0) { focusSide(1); return; }
  if (back && sideNow === 1) { focusSide(0); return; }
  const step = forward ? 1 : -1;
  if (current + step >= 0 && current + step < order().length) {
    select(current + step, step);
  } else {
    if (forward ? state.round === schedule.length - 1 : state.round === 0) return;
    navigate(state.round + step);
    gameKey = '';
    select(forward ? 0 : order().length - 1, step);
  }
  focusSide(forward ? 0 : 1);
});
sheet.addEventListener('input', event => {
  const field = event.target;
  if (!field.matches('input.sheet-goal')) return;
  const pair = [...pairOf(Number(field.dataset.match))];
  if (field.value !== '' && !isGoal(field.value)) { field.value = pair[field.dataset.side]; return; }
  pair[field.dataset.side] = field.value;
  setScore(Number(field.dataset.match), pair);
});
// Mantém a aba em dia quando a tabela é redesenhada (placar, rodada, limpar tudo).
afterDraw.push(() => {
  if (sheet.hidden) return;
  if (current >= order().length) current = 0;
  draw();
  applyHighlight();
});
})();
