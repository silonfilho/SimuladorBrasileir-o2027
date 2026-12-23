// Campanha de cada clube (toque no time na classificação) e etiquetas "Campeão" e
// "Rebaixado" quando o resultado já é matemático.
(() => {
'use strict';
const dialog = $('team-dialog');
const relegationLine = zones.find(([, color]) => color === 'drop')[0] - 4; // 16
let openTeam = null;

const pointsOf = (scored, conceded) => scored > conceded ? 3 : scored === conceded ? 1 : 0;
const resultOf = (scored, conceded) => scored > conceded ? 'V' : scored === conceded ? 'E' : 'D';
const ordinal = n => n + 'º';
// Ícones usados no lugar do texto das etiquetas em telas estreitas.
const trophy = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 2.5h6v3.2a3 3 0 0 1-6 0zM5 3.5H3a2 2 0 0 0 2 2.6M11 3.5h2a2 2 0 0 1-2 2.6M8 8.7v2.3M5.5 13.5h5M6.5 11h3"/></svg>';
const down = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3.5v9M4.5 9 8 12.5 11.5 9"/></svg>';

// Jogos que faltam para cada clube.
function remainingGames() {
  const left = clubs.map(() => 0);
  schedule.forEach((round, r) => round.forEach(([home, away], m) => {
    if (completeScore(state.results[r]?.[m])) return;
    left[home]++;
    left[away]++;
  }));
  return left;
}

// Campeão: ninguém mais alcança o líder. Rebaixado: pelo menos 16 clubes já estão fora
// do alcance dele. Com o campeonato todo preenchido, vale a classificação final.
function clinched(rows) {
  const left = remainingGames();
  const done = left.every(n => n === 0);
  const tags = new Map();
  if (!rows[0].j) return tags;
  const leader = rows[0];
  if (done || rows.slice(1).every(row => row.p + 3 * left[row.id] < leader.p)) tags.set(leader.id, 'champion');
  rows.forEach((row, index) => {
    const best = row.p + 3 * left[row.id];
    const ahead = done ? index : rows.filter(other => other !== row && other.p > best).length;
    if (ahead >= relegationLine) tags.set(row.id, 'relegated');
  });
  return tags;
}

afterDraw.push(rows => {
  const tags = clinched(rows);
  $('table').querySelectorAll('tr[data-id]').forEach(tr => {
    const tag = tags.get(Number(tr.dataset.id));
    tr.querySelector('.team-name').insertAdjacentHTML('beforeend', tag === 'champion' ?
      '<span class="clinch is-champion" title="Campeão matemático">' + trophy + '<b>Campeão</b></span>' : tag === 'relegated' ?
      '<span class="clinch is-relegated" title="Rebaixado matematicamente">' + down + '<b>Rebaixado</b></span>' : '');
    tr.tabIndex = 0;
    tr.setAttribute('aria-label', 'Ver a campanha do ' + clubs[tr.dataset.id][0]);
  });
  if (openTeam !== null && dialog.open) fill(openTeam);
});

// ---- Campanha ----
function games(team) {
  const list = [];
  schedule.forEach((round, r) => round.forEach(([home, away], m) => {
    if (home !== team && away !== team) return;
    const score = state.results[r]?.[m];
    const atHome = home === team;
    const entry = {round: r, opponent: atHome ? away : home, atHome, played: completeScore(score)};
    if (entry.played) {
      [entry.scored, entry.conceded] = (atHome ? score : [score[1], score[0]]).map(Number);
      entry.result = resultOf(entry.scored, entry.conceded);
    }
    list.push(entry);
  }));
  return list;
}

function chart(team, played) {
  if (!played.length) return '<p class="team-empty">Preencha placares do ' + clubs[team][0] + ' para ver a campanha rodada a rodada.</p>';
  const last = played.at(-1).round;
  const points = [];
  for (let r = 0; r <= last; r++) points.push(standings(r + 1).findIndex(row => row.id === team) + 1);
  const W = 340, H = 168, left = 22, right = 10, top = 8, bottom = 18;
  const x = r => points.length === 1 ? (left + W - right) / 2 : left + (W - left - right) * r / (points.length - 1);
  const y = pos => top + (H - top - bottom) * (pos - 1) / 19;
  const band = (from, to, color) => '<rect x="' + left + '" y="' + (y(from) - 4) + '" width="' + (W - left - right) +
    '" height="' + (y(to) - y(from) + 8) + '" fill="var(--' + color + ')" opacity=".12"/>';
  const labels = [1, 5, 10, 15, 20].map(pos => '<text x="' + (left - 6) + '" y="' + (y(pos) + 3) + '" text-anchor="end">' + pos + '</text>').join('');
  const step = Math.max(1, Math.ceil(points.length / 8));
  const rounds = points.map((_, r) => (r % step === 0 || r === points.length - 1) ?
    '<text x="' + x(r) + '" y="' + (H - 3) + '" text-anchor="middle">' + (r + 1) + '</text>' : '').join('');
  const path = points.map((pos, r) => (r ? 'L' : 'M') + x(r).toFixed(1) + ' ' + y(pos).toFixed(1)).join(' ');
  const dots = points.map((pos, r) => '<circle cx="' + x(r).toFixed(1) + '" cy="' + y(pos).toFixed(1) + '" r="' + (r === points.length - 1 ? 4 : 2.4) + '"><title>' +
    (r + 1) + 'ª rodada: ' + ordinal(pos) + '</title></circle>').join('');
  const end = points.at(-1);
  const best = Math.min(...points), worst = Math.max(...points);
  return '<svg class="team-chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Posição rodada a rodada: ' +
    points.map((pos, r) => (r + 1) + 'ª ' + ordinal(pos)).join(', ') + '">' +
    band(1, 4, 'liberta') + band(5, 5, 'preliberta') + band(6, 11, 'sulamericana') + band(17, 20, 'drop') +
    labels + rounds + '<path d="' + path + '"/>' + dots +
    '<text class="team-chart-end" x="' + Math.min(x(points.length - 1) + 6, W - 2) + '" y="' + (y(end) - 7) + '" text-anchor="' + (points.length > 1 ? 'end' : 'middle') + '">' + ordinal(end) + '</text>' +
    '</svg><p class="team-chart-note">Melhor posição: <b>' + ordinal(best) + '</b> · Pior: <b>' + ordinal(worst) + '</b></p>';
}

function gameRow(game) {
  const score = game.played ? '<b class="team-score">' + game.scored + '–' + game.conceded + '</b>' +
    '<span class="form-dot" data-result="' + game.result + '">' + game.result + '</span>' :
    '<span class="team-score is-pending">a jogar</span>';
  return '<li class="team-game' + (game.played ? '' : ' is-pending') + '"><span class="team-round">' + (game.round + 1) + 'ª</span>' +
    '<span class="team-where" title="' + (game.atHome ? 'Em casa' : 'Fora de casa') + '">' + (game.atHome ? 'Casa' : 'Fora') + '</span>' +
    clubCrest(game.opponent, 18, 18) + '<span class="team-opponent">' + clubs[game.opponent][0] + '</span>' + score + '</li>';
}

function fill(team) {
  const rows = standings();
  const index = rows.findIndex(row => row.id === team);
  const row = rows[index];
  const all = games(team);
  const played = all.filter(game => game.played);
  const next = all.filter(game => !game.played).slice(0, 3);
  const tag = clinched(rows).get(team);
  const [, color, zoneLabel] = zone(index + 1);
  $('team-head').innerHTML = clubCrest(team, 40, 40) + '<div><h2 id="team-title">' + clubs[team][0] +
    (tag ? ' <span class="clinch ' + (tag === 'champion' ? 'is-champion">Campeão' : 'is-relegated">Rebaixado') + '</span>' : '') + '</h2>' +
    '<p><span class="team-pos" style="--zone:var(--' + color + ')">' + ordinal(index + 1) + '</span> · ' + row.p + ' pts · ' +
    row.j + 'J ' + row.v + 'V ' + row.e + 'E ' + row.d + 'D · SG ' + (row.sg > 0n ? '+' : '') + row.sg + '</p>' +
    (row.j ? '<p class="team-zone">' + zoneLabel + '</p>' : '') + '</div>';
  $('team-chart').innerHTML = chart(team, played);
  $('team-games').innerHTML =
    (next.length ? '<h3>Próximos jogos</h3><ol>' + next.map(gameRow).join('') + '</ol>' : '') +
    (played.length ? '<h3>Resultados</h3><ol>' + played.slice().reverse().map(gameRow).join('') + '</ol>' : '');
}

function show(team) {
  openTeam = team;
  fill(team);
  dialog.showModal();
  dialog.querySelector('.team-body').scrollTop = 0;
}

$('table').addEventListener('click', event => {
  const tr = event.target.closest('tr[data-id]');
  if (tr) show(Number(tr.dataset.id));
});
$('table').addEventListener('keydown', event => {
  const tr = event.target.closest('tr[data-id]');
  if (tr && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); show(Number(tr.dataset.id)); }
});
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener('close', () => { openTeam = null; });
drawTable();
})();
