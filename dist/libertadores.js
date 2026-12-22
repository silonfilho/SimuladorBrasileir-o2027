'use strict';
// Simulador da Libertadores 2027: seleção dos clubes por país, fases preliminares,
// fase de grupos e mata-mata, seguindo o regulamento da CONMEBOL.
(() => {
const el = id => document.getElementById(id);

// ---------- Clubes ----------
// [nome, sigla, posição aproximada no ranking de clubes da CONMEBOL]
// Os 47 classificados de 2027 usam a posição informada na página da competição;
// os demais têm uma posição estimada, usada só para formar os potes do sorteio.
const brazilRank = {FLA: 2, PAL: 1, CRU: 25, FLU: 8, CAP: 19, BAH: 67, SAN: 24, CAM: 7, RBB: 43, VAS: 75,
  COR: 20, SAO: 9, GRE: 18, CFC: 140, VIT: 160, MIR: 220, NOV: 250, JUV: 180, VNO: 260, FOR: 28};
const COUNTRIES = [
  {id: 'ARG', name: 'Argentina', berths: 'GGGGGC', clubs: [
    ['Boca Juniors', 'BOC', 3], ['Rosario Central', 'ROS', 40], ['Argentinos Juniors', 'ARG', 54],
    ['Gimnasia (LP)', 'GLP', 120], ['Independiente Rivadavia', 'IRI', 69], ['Vélez Sarsfield', 'VEL', 27],
    ['Instituto', 'INS', 170], ['River Plate', 'RIV', 4], ['Lanús', 'LAN', 29], ['Belgrano', 'BEL', 118],
    ['Defensa y Justicia', 'DYJ', 35], ['Independiente', 'IND', 38], ['Estudiantes (LP)', 'EST', 16],
    ['Barracas Central', 'BAR', 200], ['Huracán', 'HUR', 70], ['Unión', 'UNO', 150],
    ['Gimnasia (M)', 'GME', 260], ['San Lorenzo', 'SLO', 31], ['Sarmiento', 'SAR', 210], ['Platense', 'PLA', 66]]},
  {id: 'BRA', name: 'Brasil', berths: 'GGGGGCC', clubs: null},
  {id: 'BOL', name: 'Bolívia', berths: 'GGCE', clubs: [
    ['Always Ready', 'ALW', 62], ['Bolívar', 'BOL', 21], ['The Strongest', 'STR', 46], ['Real Potosí', 'RPO', 206],
    ['Oriente Petrolero', 'ORI', 145], ['Aurora', 'AUR', 230], ['Nacional Potosí', 'NPO', 175], ['Guabirá', 'GBR', 220],
    ['Independiente Petrolero', 'IPE', 210], ['Blooming', 'BLO', 150], ['Universitario de Vinto', 'UVI', 300],
    ['Real Oruro', 'ROR', 300], ['San Antonio Bulo Bulo', 'SAB', 280], ['Real Tomayapo', 'RTO', 220],
    ['ABB', 'ABB', 300], ['GV San José', 'GVS', 250]]},
  {id: 'CHI', name: 'Chile', berths: 'GGCC', clubs: [
    ['Colo-Colo', 'COL', 26], ['Universidad de Chile', 'UCH', 42], ['Universidad Católica', 'UCA', 50],
    ['Everton', 'EVE', 128], ['Coquimbo Unido', 'COQ', 61], ['Deportes Limache', 'LIM', 280],
    ['Deportes La Serena', 'LSE', 260], ['Ñublense', 'NUB', 150], ['Deportes Concepción', 'DCO', 290],
    ['Palestino', 'PTN', 85], ['Huachipato', 'HUA', 110], ["O'Higgins", 'OHI', 155], ['Audax Italiano', 'AUD', 130],
    ['Cobresal', 'COB', 160], ['Unión La Calera', 'ULC', 175], ['Universidad de Concepción', 'UDC', 230]]},
  {id: 'COL', name: 'Colômbia', berths: 'GGCC', clubs: [
    ['Atlético Nacional', 'ATN', 30], ['Santa Fe', 'SFE', 45], ['América de Cali', 'AME', 33],
    ['Atlético Bucaramanga', 'BUC', 100], ['Once Caldas', 'ONC', 95], ['Independiente Medellín', 'DIM', 48],
    ['Deportivo Cali', 'CAL', 80], ['Junior', 'JUN', 36], ['Millonarios', 'MIL', 37], ['Deportes Tolima', 'TOL', 60],
    ['Águilas Doradas', 'AGU', 170], ['Internacional de Bogotá', 'IDB', 240], ['Deportivo Pasto', 'PAS', 190],
    ['Llaneros', 'LLA', 300], ['Cúcuta Deportivo', 'CUC', 280], ['Boyacá Chicó', 'BOY', 260],
    ['Alianza (COL)', 'ALZ', 230], ['Fortaleza (COL)', 'FTZ', 270], ['Jaguares', 'JAG', 270],
    ['Deportivo Pereira', 'PEI', 140]]},
  {id: 'ECU', name: 'Equador', berths: 'GGCE', clubs: [
    ['Independiente del Valle', 'IDV', 13], ['Macará', 'MAC', 104], ['Aucas', 'AUC', 114], ['LDU Quito', 'LDU', 15],
    ['Barcelona', 'BSC', 22], ['Universidad Católica (EQU)', 'UCE', 65], ['Libertad (EQU)', 'LIE', 200],
    ['Guayaquil City', 'GYC', 190], ['Leones', 'LEO', 300], ['Emelec', 'EME', 52], ['Deportivo Cuenca', 'CUE', 160],
    ['Mushuc Runa', 'MUS', 180], ['Técnico Universitario', 'TEC', 210], ['Orense', 'ORE', 175],
    ['Delfín', 'DEL', 105], ['Manta', 'MAN', 290]]},
  {id: 'PAR', name: 'Paraguai', berths: 'GGCE', clubs: [
    ['Olimpia', 'OLI', 14], ['Nacional (PAR)', 'NAP', 102], ['Libertad', 'LIB', 23], ['Cerro Porteño', 'CCP', 17],
    ['Sportivo Trinidense', 'TRI', 150], ['Guaraní', 'GUA', 77], ['Sportivo Ameliano', 'AML', 140],
    ['2 de Mayo', 'DDM', 260], ['Recoleta', 'REC', 116], ['Sportivo Luqueño', 'LUQ', 125], ['Rubio Ñu', 'RUB', 230],
    ['San Lorenzo (PAR)', 'SLP', 280]]},
  {id: 'PER', name: 'Peru', berths: 'GGCE', clubs: [
    ['Alianza Lima', 'ALI', 41], ['Universitario', 'UNV', 32], ['Melgar', 'MEL', 57], ['Deportivo Garcilaso', 'GAR', 200],
    ['Sporting Cristal', 'SCR', 34], ['Sport Huancayo', 'SHU', 161], ['Cusco', 'CUS', 145], ['Cienciano', 'CIE', 135],
    ['Alianza Atlético', 'AAS', 220], ['Los Chankas', 'CHA', 190], ['Sport Boys', 'SBA', 230],
    ['Juan Pablo II College', 'JPA', 300], ['Comerciantes Unidos', 'COM', 300], ['Atlético Grau', 'GRA', 210],
    ['Deportivo Moquegua', 'MOQ', 300], ['ADT', 'ADT', 250], ['Cajamarca', 'CAJ', 300], ['UTC', 'UTC', 230]]},
  {id: 'URU', name: 'Uruguai', berths: 'GGCE', clubs: [
    ['Peñarol', 'PEN', 6], ['Montevideo City Torque', 'MCT', 59], ['Racing (URU)', 'RAC', 115],
    ['Deportivo Maldonado', 'DMA', 140], ['Liverpool', 'LIV', 94], ['Nacional', 'NAC', 10],
    ['Montevideo Wanderers', 'WAN', 100], ['Albion', 'ALB', 300], ['Central Español', 'CES', 280],
    ['Defensor Sporting', 'DEF', 55], ['Cerro', 'CER', 130], ['Juventud', 'JUU', 220], ['Boston River', 'BOR', 110],
    ['Cerro Largo', 'CRL', 200], ['Progreso', 'PRO', 250], ['Danubio', 'DAN', 85]]},
  {id: 'VEN', name: 'Venezuela', berths: 'GGCE', clubs: [
    ['Metropolitanos', 'MET', 106], ['Deportivo Táchira', 'TAC', 56], ['Deportivo La Guaira', 'DLG', 90],
    ['Carabobo', 'CBO', 89], ['Academia Puerto Cabello', 'APC', 160], ['Portuguesa', 'POR', 260],
    ['Universidad Central', 'UCV', 140], ['Estudiantes de Mérida', 'ESM', 170], ['Caracas', 'CAR', 92],
    ['Monagas', 'MON', 180], ['Zamora', 'ZAM', 150], ['Rayo Zuliano', 'RAY', 230], ['Trujillanos', 'TRU', 260],
    ['Anzoátegui', 'ANZ', 290]]},
];
// Os brasileiros são os 20 clubes da Série A 2027, com os escudos do Brasileirão.
COUNTRIES[1].clubs = clubs.map(([name, abbr, tableName = name], i) => [tableName, abbr, brazilRank[abbr], crests[i]])
  .sort((a, b) => a[2] - b[2]);

const CLUBS = {};
COUNTRIES.forEach((country, ci) => country.clubs.forEach(([name, abbr, rank, crest], i) => {
  CLUBS[country.id + ':' + i] = {key: country.id + ':' + i, country: country.id, name, abbr, rank, crest, order: ci * 100 + i};
}));
const clubByName = (country, name) => Object.values(CLUBS).find(c => c.country === country && c.name === name).key;
const stageNames = {G: 'Grupos', C: '2ª fase', E: '1ª fase'};

// Vagas: os dois campeões de 2026 e as vagas de cada país, na ordem do regulamento.
const BERTHS = [
  {id: 'LIB', label: 'Campeão da Libertadores 2026', stage: 'G'},
  {id: 'SUD', label: 'Campeão da Sul-Americana 2026', stage: 'G'},
  ...COUNTRIES.flatMap(country => [...country.berths].map((stage, i) =>
    ({id: country.id + ':' + i, country: country.id, label: country.id + ' ' + (i + 1), stage}))),
];
// Classificados reais da Libertadores 2027.
const REAL = {
  LIB: ['BRA', 'Palmeiras'], SUD: ['ARG', 'Boca Juniors'],
  ARG: ['Belgrano', 'River Plate', 'Platense', 'Rosario Central', 'Argentinos Juniors', 'Independiente Rivadavia'],
  BRA: ['Flamengo', 'Cruzeiro', 'Fluminense', 'Bahia', 'Grêmio', 'Athletico-PR', 'Santos'],
  BOL: ['Always Ready', 'Bolívar', 'The Strongest', 'Real Potosí'],
  CHI: ['Colo-Colo', 'Universidad de Chile', 'Coquimbo Unido', 'Everton'],
  COL: ['Junior', 'Santa Fe', 'Atlético Nacional', 'América de Cali'],
  ECU: ['Independiente del Valle', 'Macará', 'Aucas', 'Universidad Católica (EQU)'],
  PAR: ['Olimpia', 'Nacional (PAR)', 'Libertad', 'Recoleta'],
  PER: ['Alianza Lima', 'Universitario', 'Sport Huancayo', 'Melgar'],
  URU: ['Peñarol', 'Liverpool', 'Montevideo City Torque', 'Nacional'],
  VEN: ['Carabobo', 'Metropolitanos', 'Deportivo Táchira', 'Deportivo La Guaira'],
};
function realSelection() {
  const selection = {LIB: clubByName(...REAL.LIB), SUD: clubByName(...REAL.SUD)};
  COUNTRIES.forEach(country => REAL[country.id].forEach((name, i) => {
    selection[country.id + ':' + i] = clubByName(country.id, name);
  }));
  return selection;
}

// ---------- Estado ----------
const L = {selection: realSelection(), started: false, step: 'sel', scores: {}, pens: {}, lots: {},
  e: [], c: [], groups: [], r16: null};
const GROUPS = 'ABCDEFGH';
const shuffle = list => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};
const byRank = (a, b) => CLUBS[a].rank - CLUBS[b].rank || CLUBS[a].order - CLUBS[b].order;
const isGoal = value => typeof value === 'string' && /^\d+$/.test(value);
const complete = pair => Array.isArray(pair) && pair.length === 2 && pair.every(isGoal);
const isPlaceholder = ref => ref.startsWith('W:') || ref.startsWith('GR:');
const countryOf = ref => isPlaceholder(ref) ? null : CLUBS[ref].country;

// ---------- Sorteios ----------
// Emparelha cada clube do pote 1 com um do pote 2, respeitando `allowed`, com retrocesso.
function drawPairs(pot1, pot2, allowed) {
  const order = shuffle(pot2);
  const used = new Set(), pairs = [];
  const place = i => {
    if (i === order.length) return true;
    for (const top of shuffle(pot1)) {
      if (used.has(top) || !allowed(top, order[i])) continue;
      used.add(top); pairs.push([top, order[i]]);
      if (place(i + 1)) return true;
      used.delete(top); pairs.pop();
    }
    return false;
  };
  if (!place(0)) throw new Error('Sorteio impossível');
  return pairs;
}
const berthsAt = stage => BERTHS.filter(b => b.stage === stage).map(b => L.selection[b.id]);
function drawFirstStage() {
  const teams = berthsAt('E').sort(byRank);
  // Pote 1: os 3 mais bem ranqueados, que decidem em casa.
  L.e = drawPairs(teams.slice(0, 3), teams.slice(3), () => true).map(([top, other]) => ({first: other, second: top}));
}
function drawSecondStage() {
  const teams = berthsAt('C').sort(byRank);
  const pot2 = [...teams.slice(8), 'W:E1', 'W:E2', 'W:E3'];
  // Clubes do mesmo país não se enfrentam, exceto os que vêm da 1ª fase.
  L.c = drawPairs(teams.slice(0, 8), pot2, (a, b) => isPlaceholder(b) || countryOf(a) !== countryOf(b))
    .map(([top, other]) => ({first: other, second: top}));
}
function drawGroups() {
  const direct = BERTHS.filter(b => b.stage === 'G' && b.id !== 'LIB' && b.id !== 'SUD')
    .map(b => L.selection[b.id]).sort(byRank);
  const pots = [
    [L.selection.LIB, ...direct.slice(0, 7)],
    [L.selection.SUD, ...direct.slice(7, 14)],
    direct.slice(14, 22),
    [...direct.slice(22, 26), 'W:G1', 'W:G2', 'W:G3', 'W:G4'],
  ];
  const groups = GROUPS.split('').map(() => []);
  const fits = (team, group) => isPlaceholder(team) || !group.some(other => countryOf(other) === countryOf(team));
  const teams = pots.flatMap((pot, p) => (p === 0 ? [pot[0], ...shuffle(pot.slice(1))] : shuffle(pot)).map(team => [team, p]));
  const place = i => {
    if (i === teams.length) return true;
    const [team, pot] = teams[i];
    // O campeão da Libertadores é o cabeça do Grupo A.
    const options = i === 0 ? [0] : shuffle([...groups.keys()]);
    for (const g of options) {
      if (groups[g].length !== pot || !fits(team, groups[g])) continue;
      groups[g].push(team);
      if (place(i + 1)) return true;
      groups[g].pop();
    }
    return false;
  };
  if (!place(0)) throw new Error('Sorteio impossível');
  L.groups = groups;
}
function drawRoundOf16() {
  // Pote 1: líderes; pote 2: segundos. Times do mesmo grupo não se enfrentam (novidade de 2027).
  const pot1 = GROUPS.split('').map(g => 'GR:' + g + '1');
  const pot2 = GROUPS.split('').map(g => 'GR:' + g + '2');
  L.r16 = drawPairs(pot1, pot2, (a, b) => a[3] !== b[3]).map(([top, other]) => ({first: other, second: top}));
}

// ---------- Fase de grupos ----------
// Cada grupo: rodadas com [mandante, visitante] pelas posições do sorteio (potes 1 a 4).
const GROUP_ROUNDS = [[[0, 1], [2, 3]], [[3, 0], [1, 2]], [[0, 2], [3, 1]], [[1, 0], [3, 2]], [[0, 3], [2, 1]], [[2, 0], [1, 3]]];
const groupKey = (g, round, match) => 'GR:' + GROUPS[g] + ':' + round + ':' + match;
function groupTable(g) {
  const refs = L.groups[g];
  const rows = refs.map(ref => ({ref, club: resolve(ref), p: 0, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0}));
  const games = [];
  GROUP_ROUNDS.forEach((round, r) => round.forEach(([h, a], m) => {
    const score = L.scores[groupKey(g, r, m)];
    if (!complete(score) || !rows[h].club || !rows[a].club) return;
    const [x, y] = score.map(Number);
    games.push([h, a, x, y]);
    for (const [i, gf, ga] of [[h, x, y], [a, y, x]]) {
      const row = rows[i];
      row.j++; row.gp += gf; row.gc += ga;
      if (gf > ga) { row.v++; row.p += 3; } else if (gf === ga) { row.e++; row.p++; } else row.d++;
    }
  }));
  rows.forEach((row, i) => { row.index = i; row.sg = row.gp - row.gc; });
  // Desempate: pontos; entre os empatados, confronto direto (pontos, saldo, gols);
  // depois saldo e gols no grupo; por fim, sorteio.
  const headToHead = tied => {
    const ids = new Set(tied.map(row => row.index));
    const mini = new Map(tied.map(row => [row.index, {p: 0, sg: 0, gp: 0}]));
    games.forEach(([h, a, x, y]) => {
      if (!ids.has(h) || !ids.has(a)) return;
      const home = mini.get(h), away = mini.get(a);
      home.gp += x; away.gp += y; home.sg += x - y; away.sg += y - x;
      if (x > y) home.p += 3; else if (x < y) away.p += 3; else { home.p++; away.p++; }
    });
    return mini;
  };
  const lot = row => row.club ? L.lots[row.club] : 1 + row.index;
  rows.sort((a, b) => b.p - a.p);
  const sorted = [];
  for (let i = 0; i < rows.length;) {
    let end = i + 1;
    while (end < rows.length && rows[end].p === rows[i].p) end++;
    const tied = rows.slice(i, end);
    const mini = headToHead(tied);
    tied.sort((a, b) => {
      const x = mini.get(a.index), y = mini.get(b.index);
      return y.p - x.p || y.sg - x.sg || y.gp - x.gp || b.sg - a.sg || b.gp - a.gp || lot(a) - lot(b);
    });
    sorted.push(...tied);
    i = end;
  }
  const done = GROUP_ROUNDS.every((round, r) => round.every((_, m) => complete(L.scores[groupKey(g, r, m)])))
    && rows.every(row => row.club);
  return {rows: sorted, done};
}
// Classificação geral dos 16 classificados (1 a 8 líderes, 9 a 16 segundos), que define o mando.
function overallSeeds() {
  const tables = L.groups.map((_, g) => groupTable(g));
  if (!tables.every(t => t.done)) return null;
  const order = (a, b) => b.p - a.p || b.sg - a.sg || b.gp - a.gp || L.lots[a.club] - L.lots[b.club];
  const winners = tables.map(t => t.rows[0]).sort(order);
  const runners = tables.map(t => t.rows[1]).sort(order);
  const seeds = {};
  [...winners, ...runners].forEach((row, i) => { seeds[row.club] = i + 1; });
  return seeds;
}

// ---------- Confrontos ----------
const ties = {};
function buildTies() {
  for (const k of Object.keys(ties)) delete ties[k];
  L.e.forEach((tie, i) => { ties['E' + (i + 1)] = {...tie, id: 'E' + (i + 1)}; });
  L.c.forEach((tie, i) => { ties['C' + (i + 1)] = {...tie, id: 'C' + (i + 1)}; });
  // 3ª fase: chaveamento fixo C1 x C8, C2 x C7, C3 x C6, C4 x C5; decide em casa o mais bem ranqueado.
  [[1, 8], [2, 7], [3, 6], [4, 5]].forEach(([a, b], i) => {
    ties['G' + (i + 1)] = {id: 'G' + (i + 1), pair: ['W:C' + a, 'W:C' + b], host: 'rank'};
  });
  if (L.r16) L.r16.forEach((tie, i) => { ties['O' + (i + 1)] = {...tie, id: 'O' + (i + 1)}; });
  // A chave das oitavas já define o caminho até a final.
  for (let i = 1; i <= 4; i++) ties['Q' + i] = {id: 'Q' + i, pair: ['W:O' + (2 * i - 1), 'W:O' + 2 * i], host: 'seed'};
  for (let i = 1; i <= 2; i++) ties['S' + i] = {id: 'S' + i, pair: ['W:Q' + (2 * i - 1), 'W:Q' + 2 * i], host: 'seed'};
  ties.F = {id: 'F', pair: ['W:S1', 'W:S2'], single: true};
}
// Retorna {first, second} já resolvidos (chaves de clube ou null) e as referências originais.
function tieSides(tie) {
  if (tie.pair) {
    const [a, b] = tie.pair.map(resolve);
    if (tie.single || !a || !b) return {first: a, second: b, refs: tie.pair};
    const seeds = tie.host === 'seed' ? overallSeeds() : null;
    const better = tie.host === 'seed' ? (seeds[a] < seeds[b] ? a : b) : (byRank(a, b) < 0 ? a : b);
    return better === a ? {first: b, second: a, refs: [tie.pair[1], tie.pair[0]]} : {first: a, second: b, refs: tie.pair};
  }
  return {first: resolve(tie.first), second: resolve(tie.second), refs: [tie.first, tie.second]};
}
// Resultado do confronto: agregado e vencedor (pênaltis se o agregado empatar).
function tieResult(id) {
  const tie = ties[id];
  if (!tie) return {winner: null};
  const {first, second} = tieSides(tie);
  if (!first || !second) return {first, second, winner: null};
  const pens = L.pens[id];
  if (tie.single) {
    const score = L.scores[id];
    if (!complete(score)) return {first, second, winner: null};
    const [x, y] = score.map(Number);
    const level = x === y;
    let winner = x > y ? first : x < y ? second : null;
    if (level && complete(pens) && pens[0] !== pens[1]) winner = Number(pens[0]) > Number(pens[1]) ? first : second;
    return {first, second, agg: [x, y], level, winner};
  }
  const leg1 = L.scores[id + ':1'], leg2 = L.scores[id + ':2'];
  const agg = [0, 0];
  if (complete(leg1)) { agg[0] += Number(leg1[0]); agg[1] += Number(leg1[1]); }
  if (complete(leg2)) { agg[0] += Number(leg2[1]); agg[1] += Number(leg2[0]); }
  if (!complete(leg1) || !complete(leg2)) return {first, second, agg, partial: complete(leg1) || complete(leg2), winner: null};
  const level = agg[0] === agg[1];
  let winner = agg[0] > agg[1] ? first : agg[0] < agg[1] ? second : null;
  // Pênaltis ficam guardados na ordem do jogo de volta: [mandante da volta, visitante].
  if (level && complete(pens) && pens[0] !== pens[1]) winner = Number(pens[0]) > Number(pens[1]) ? second : first;
  return {first, second, agg, level, winner};
}
function resolve(ref) {
  if (!ref) return null;
  if (ref.startsWith('W:')) return tieResult(ref.slice(2)).winner;
  if (ref.startsWith('GR:')) {
    const g = GROUPS.indexOf(ref[3]);
    const table = groupTable(g);
    return table.done ? table.rows[Number(ref[4]) - 1].club : null;
  }
  return ref;
}
const refLabel = ref => {
  if (ref.startsWith('W:')) return 'Venc. ' + ref.slice(2);
  if (ref.startsWith('GR:')) return ref[4] + 'º ' + ref[3];
  return CLUBS[ref].abbr;
};

// ---------- Etapas ----------
const STEPS = [
  ['sel', 'Seleção de clubes'],
  ['E:1', '1ª fase · Ida'], ['E:2', '1ª fase · Volta'],
  ['C:1', '2ª fase · Ida'], ['C:2', '2ª fase · Volta'],
  ['G:1', '3ª fase · Ida'], ['G:2', '3ª fase · Volta'],
  ...[1, 2, 3, 4, 5, 6].map(r => ['R:' + r, 'Grupos · ' + r + 'ª rodada']),
  ['O:1', 'Oitavas · Ida'], ['O:2', 'Oitavas · Volta'],
  ['Q:1', 'Quartas · Ida'], ['Q:2', 'Quartas · Volta'],
  ['S:1', 'Semifinal · Ida'], ['S:2', 'Semifinal · Volta'],
  ['F', 'Final'],
];
const tieCount = {E: 3, C: 8, G: 4, O: 8, Q: 4, S: 2};
const tieIds = prefix => Array.from({length: tieCount[prefix]}, (_, i) => prefix + (i + 1));
// Ordem das fases, para saber se um sorteio ainda pode ser refeito.
const stageScoreKeys = {
  E: () => tieIds('E').flatMap(id => [id + ':1', id + ':2']),
  C: () => tieIds('C').flatMap(id => [id + ':1', id + ':2']),
  G: () => tieIds('G').flatMap(id => [id + ':1', id + ':2']),
  R: () => GROUPS.split('').flatMap((_, g) => GROUP_ROUNDS.flatMap((round, r) => round.map((__, m) => groupKey(g, r, m)))),
  O: () => ['O', 'Q', 'S'].flatMap(p => tieIds(p).flatMap(id => [id + ':1', id + ':2'])).concat('F'),
};
const hasScores = keys => keys.some(key => (L.scores[key] ?? []).some(value => value !== ''));
const laterStages = {E: 'ECGRO', C: 'CGRO', R: 'RO', O: 'O'};
const canRedraw = stage => ![...laterStages[stage]].some(s => hasScores(stageScoreKeys[s]()));

// ---------- Desenho ----------
const shield = '<svg class="crest-generic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 4.5 5.3v5.5c0 4.8 3.2 8.9 7.5 10.7 4.3-1.8 7.5-5.9 7.5-10.7V5.3Z"/></svg>';
const crest = key => key && CLUBS[key].crest ? '<img src="' + CLUBS[key].crest + '" alt="">' : shield;
const esc = text => String(text).replace(/[&<>"]/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[ch]));
const clubTitle = key => CLUBS[key].name + ' (' + COUNTRIES.find(c => c.id === CLUBS[key].country).name + ')';

function setupMarkup() {
  const counts = {};
  Object.values(L.selection).forEach(key => { counts[key] = (counts[key] ?? 0) + 1; });
  const option = (key, selected) => '<option value="' + key + '"' + (key === selected ? ' selected' : '') + '>' + esc(CLUBS[key].name) + '</option>';
  const select = (berth, keys) => {
    const value = L.selection[berth.id];
    const dup = counts[value] > 1;
    return '<label class="lib-berth' + (dup ? ' is-duplicate' : '') + '"><span>' + esc(berth.label.replace(/^[A-Z]{3} /, 'Vaga ')) +
      ' <small>' + stageNames[berth.stage] + '</small></span><select data-berth="' + berth.id + '"' + (L.started ? ' disabled' : '') + '>' +
      keys.map(key => option(key, value)).join('') + '</select></label>';
  };
  const allGrouped = COUNTRIES.map(country => '<optgroup label="' + country.name + '">' +
    Object.values(CLUBS).filter(c => c.country === country.id).map(c => option(c.key, null)).join('') + '</optgroup>');
  const champion = berth => {
    const value = L.selection[berth.id];
    const dup = counts[value] > 1;
    return '<label class="lib-berth' + (dup ? ' is-duplicate' : '') + '"><span>' + berth.label + '</span><select data-berth="' + berth.id + '"' +
      (L.started ? ' disabled' : '') + '>' + allGrouped.join('').replace('value="' + value + '"', 'value="' + value + '" selected') + '</select></label>';
  };
  const duplicates = Object.keys(counts).filter(key => counts[key] > 1);
  return '<div class="lib-setup">' +
    '<p class="lib-intro">' + (L.started
      ? 'A simulação já começou com estes clubes. Para trocar, clique em <strong>Nova simulação</strong>.'
      : 'Escolha quem ocupa cada vaga. A lista já vem com os 47 classificados reais da Libertadores 2027.') + '</p>' +
    '<div class="lib-countries">' +
    '<fieldset class="lib-country"><legend>Campeões 2026</legend>' + champion(BERTHS[0]) + champion(BERTHS[1]) + '</fieldset>' +
    COUNTRIES.map(country => '<fieldset class="lib-country"><legend>' + country.name + '</legend>' +
      BERTHS.filter(b => b.country === country.id).map(b => select(b, Object.keys(CLUBS).filter(k => CLUBS[k].country === country.id))).join('') +
      '</fieldset>').join('') +
    '</div>' +
    (duplicates.length ? '<p class="lib-error" role="alert">' + duplicates.map(k => esc(CLUBS[k].name)).join(', ') +
      (duplicates.length > 1 ? ' estão' : ' está') + ' em mais de uma vaga.</p>' : '') +
    '<div class="lib-setup-actions">' +
    (L.started ? '<button type="button" id="lib-new">Nova simulação</button><button type="button" class="lib-primary" data-go="E:1">Ir para a 1ª fase</button>'
      : '<button type="button" id="lib-real">Restaurar classificados reais</button><button type="button" class="lib-primary" id="lib-start"' +
        (duplicates.length ? ' disabled' : '') + '>Começar simulação</button>') +
    '</div></div>';
}

function clubCell(ref, key, home) {
  const label = key ? CLUBS[key].abbr : refLabel(ref);
  const title = key ? clubTitle(key) : label;
  const icon = crest(key);
  return '<span class="club ' + (home ? 'home' : 'away') + (key ? '' : ' is-pending') + '" title="' + esc(title) + '">' +
    (home ? esc(label) + icon : icon + esc(label)) + '</span>';
}
function fixtureCard({key, homeRef, awayRef, home, away, top, pens}) {
  const score = L.scores[key] ?? ['', ''];
  const ready = home && away;
  const field = side => '<input class="goal" type="text" inputmode="numeric" pattern="[0-9]+" autocomplete="off" data-k="' + key +
    '" data-s="' + side + '" value="' + score[side] + '"' + (ready ? '' : ' disabled') +
    ' aria-label="Gols de ' + esc(ready ? CLUBS[side ? away : home].name : refLabel(side ? awayRef : homeRef)) + '">';
  let penRow = '';
  if (pens) {
    const value = L.pens[pens] ?? ['', ''];
    const pf = side => '<input class="goal" type="text" inputmode="numeric" pattern="[0-9]+" autocomplete="off" data-pen="' + pens +
      '" data-s="' + side + '" value="' + value[side] + '" aria-label="Pênaltis de ' + esc(CLUBS[side ? away : home].name) + '">';
    penRow = '<span class="fixture-pens">Pênaltis</span>' + pf(0) + '<span class="versus">x</span>' + pf(1) + '<span></span>';
  }
  return '<div class="fixture lib-fixture"><span class="fixture-date"><span>' + top[0] + '</span><span>' + top[1] + '</span><span>' + (top[2] ?? '') + '</span></span>' +
    clubCell(homeRef, home, true) + field(0) + '<span class="versus" aria-hidden="true">x</span>' + field(1) + clubCell(awayRef, away, false) +
    penRow + '</div>';
}

function fixturesFor(step) {
  if (step === 'F') {
    const tie = ties.F, result = tieResult('F');
    const {first, second} = tieSides(tie);
    const showPens = result.level;
    return fixtureCard({key: 'F', homeRef: tie.pair[0], awayRef: tie.pair[1], home: first, away: second,
      top: ['Final', 'Jogo único', '27/11/2027'], pens: showPens ? 'F' : null});
  }
  const [prefix, part] = step.split(':');
  if (prefix === 'R') {
    const r = Number(part) - 1;
    return L.groups.map((group, g) => GROUP_ROUNDS[r].map(([h, a], m) => fixtureCard({
      key: groupKey(g, r, m), homeRef: group[h], awayRef: group[a], home: resolve(group[h]), away: resolve(group[a]),
      top: ['Grupo ' + GROUPS[g], part + 'ª rodada', ''],
    })).join('')).join('');
  }
  if (prefix === 'O' && !L.r16) return '<p class="lib-note">O sorteio das oitavas acontece quando a fase de grupos terminar.</p>';
  const leg = Number(part);
  return tieIds(prefix).map(id => {
    const {first, second, refs} = tieSides(ties[id]);
    const result = tieResult(id);
    const [homeRef, awayRef] = leg === 1 ? refs : [refs[1], refs[0]];
    const [home, away] = leg === 1 ? [first, second] : [second, first];
    return fixtureCard({key: id + ':' + leg, homeRef, awayRef, home, away,
      top: [id, leg === 1 ? 'Ida' : 'Volta', leg === 2 && result.agg && complete(L.scores[id + ':1']) ? 'Agregado ' + result.agg[1] + '-' + result.agg[0] : ''],
      pens: leg === 2 && result.level ? id : null});
  }).join('');
}

function tieListMarkup(prefix, title) {
  const rows = tieIds(prefix).map(id => {
    const tie = ties[id];
    if (!tie) return '';
    const {first, second, refs} = tieSides(tie);
    const result = tieResult(id);
    const side = (ref, key) => '<span class="lib-tie-club' + (result.winner && result.winner === key ? ' is-winner' : '') + '" title="' +
      esc(key ? clubTitle(key) : refLabel(ref)) + '">' + crest(key) + '<span>' + esc(key ? CLUBS[key].name : refLabel(ref)) + '</span></span>';
    const pens = L.pens[id];
    const score = result.agg && (result.partial || result.winner || result.level)
      ? result.agg[0] + ' - ' + result.agg[1] + (result.level && complete(pens) ? ' <small>(pên. ' + pens[1] + '-' + pens[0] + ')</small>' : '')
      : 'x';
    return '<li><span class="lib-tie-id">' + id + '</span>' + side(refs[0], first) + '<span class="lib-tie-score">' + score + '</span>' + side(refs[1], second) + '</li>';
  }).join('');
  return '<h2 class="lib-heading">' + title + '</h2><ol class="lib-ties">' + rows + '</ol>';
}
function groupsMarkup() {
  return '<div class="lib-groups">' + L.groups.map((group, g) => {
    const {rows} = groupTable(g);
    return '<table class="lib-group"><colgroup><col class="lib-col-pos"><col><col class="lib-col-n"><col class="lib-col-n"><col class="lib-col-n"></colgroup><thead><tr><th colspan="2" scope="colgroup">Grupo ' + GROUPS[g] + '</th><th>P</th><th>J</th><th>SG</th></tr></thead><tbody>' +
      rows.map((row, i) => {
        const zone = i < 2 ? 'accent' : i === 2 ? 'sulamericana' : 'none';
        const label = i < 2 ? 'Oitavas de final' : i === 2 ? 'Playoffs da Sul-Americana' : 'Eliminado';
        const name = row.club ? CLUBS[row.club].name : refLabel(row.ref);
        return '<tr><td class="pos" style="--zone:var(--' + zone + ')" title="' + label + '">' + (i + 1) + '</td><th scope="row"><span class="team-name">' +
          crest(row.club) + '<span title="' + esc(row.club ? clubTitle(row.club) : name) + '">' + esc(name) + '</span></span></th><td>' + row.p + '</td><td>' + row.j + '</td><td>' + row.sg + '</td></tr>';
      }).join('') + '</tbody></table>';
  }).join('') + '</div><div class="legend"><span class="legend-oitavas">Oitavas de final</span><span class="legend-sulamericana">Playoffs da Sul-Americana</span></div>';
}
function bracketMarkup() {
  if (!L.r16) {
    return '<h2 class="lib-heading">Mata-mata</h2><p class="lib-note">O sorteio das oitavas acontece quando os 8 grupos terminarem. ' +
      'Líderes e segundos colocados se cruzam, e times do mesmo grupo não podem se enfrentar.</p>';
  }
  const final = tieResult('F');
  const champion = final.winner ? '<p class="lib-champion">' + crest(final.winner) + '<span>Campeão da Libertadores 2027<strong>' +
    esc(CLUBS[final.winner].name) + '</strong></span></p>' : '';
  const finalRow = (() => {
    const {first, second} = tieSides(ties.F);
    const score = L.scores.F;
    const pens = L.pens.F;
    const side = (ref, key) => '<span class="lib-tie-club' + (final.winner && final.winner === key ? ' is-winner' : '') + '">' + crest(key) +
      '<span>' + esc(key ? CLUBS[key].name : refLabel(ref)) + '</span></span>';
    const text = complete(score) ? score[0] + ' - ' + score[1] + (final.level && complete(pens) ? ' <small>(pên. ' + pens[0] + '-' + pens[1] + ')</small>' : '') : 'x';
    return '<h2 class="lib-heading">Final</h2><ol class="lib-ties"><li><span class="lib-tie-id">F</span>' + side('W:S1', first) +
      '<span class="lib-tie-score">' + text + '</span>' + side('W:S2', second) + '</li></ol>';
  })();
  return champion + tieListMarkup('O', 'Oitavas de final') + tieListMarkup('Q', 'Quartas de final') + tieListMarkup('S', 'Semifinais') + finalRow;
}

function sidePanel(step) {
  const prefix = step.split(':')[0];
  const redraw = (stage, text) => L.started && canRedraw(stage)
    ? '<button type="button" class="lib-redraw" data-redraw="' + stage + '">' + text + '</button>' : '';
  if (prefix === 'E') return tieListMarkup('E', '1ª fase') + redraw('E', 'Sortear de novo');
  if (prefix === 'C') return tieListMarkup('C', '2ª fase') + redraw('C', 'Sortear de novo');
  if (prefix === 'G') return tieListMarkup('G', '3ª fase') +
    '<p class="lib-note">Chaveamento fixo: C1 x C8, C2 x C7, C3 x C6 e C4 x C5. Os perdedores vão para a fase de grupos da Sul-Americana.</p>';
  if (prefix === 'R') return groupsMarkup() + redraw('R', 'Sortear os grupos de novo');
  return bracketMarkup() + (L.r16 ? redraw('O', 'Sortear as oitavas de novo') : '');
}

function stepNav() {
  const index = STEPS.findIndex(([id]) => id === L.step);
  const arrow = (offset, label, path) => {
    const target = STEPS[index + offset];
    const disabled = !target || (!L.started && target[0] !== 'sel');
    return '<button type="button" data-step="' + (target ? target[0] : '') + '" aria-label="' + label + '"' + (disabled ? ' disabled' : '') +
      '><svg viewBox="0 0 12 16" aria-hidden="true"><path d="' + path + '"/></svg></button>';
  };
  return arrow(-1, 'Etapa anterior', 'M9 1 L2 8 L9 15') +
    '<select id="lib-step" aria-label="Escolher etapa">' + STEPS.map(([id, label]) =>
      '<option value="' + id + '"' + (id === L.step ? ' selected' : '') + (!L.started && id !== 'sel' ? ' disabled' : '') + '>' + label + '</option>').join('') +
    '</select>' + arrow(1, 'Próxima etapa', 'M3 1 L10 8 L3 15');
}

let lastFixturesShape = '';
function render(focus) {
  if (L.started) {
    buildTies();
    // Quando os grupos terminam, sorteia as oitavas.
    if (!L.r16 && overallSeeds()) { drawRoundOf16(); buildTies(); }
  }
  el('lib-nav').innerHTML = stepNav();
  const setup = L.step === 'sel';
  el('lib-setup-view').hidden = !setup;
  el('lib-play-view').hidden = setup;
  if (setup) { el('lib-setup-view').innerHTML = setupMarkup(); lastFixturesShape = ''; return; }
  el('lib-side').innerHTML = sidePanel(L.step);
  // Só redesenha os jogos se algo além dos próprios placares mudou (pênaltis, agregado, clubes).
  const html = fixturesFor(L.step);
  const shape = L.step + html.replace(/ value="[^"]*"/g, '');
  if (shape === lastFixturesShape) return;
  lastFixturesShape = shape;
  el('lib-fixtures').innerHTML = html;
  if (focus) {
    const field = el('lib-fixtures').querySelector(focus);
    if (field) { field.focus(); const end = field.value.length; field.setSelectionRange(end, end); }
  }
}

// ---------- Ações ----------
function start() {
  lastFixturesShape = '';
  L.lots = {};
  shuffle(Object.keys(CLUBS)).forEach((key, i) => { L.lots[key] = i; });
  L.scores = {}; L.pens = {}; L.r16 = null;
  drawFirstStage(); drawSecondStage(); drawGroups();
  L.started = true;
  L.step = 'E:1';
  render();
}
function go(step) {
  if (!step || (!L.started && step !== 'sel')) return;
  L.step = step;
  render();
  el('lib-nav').querySelector('select').focus();
}
el('lib-view').addEventListener('change', event => {
  const target = event.target;
  if (target.matches('select[data-berth]')) { L.selection[target.dataset.berth] = target.value; render(); }
  if (target.id === 'lib-step') go(target.value);
});
el('lib-view').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  if (button.id === 'lib-start') start();
  else if (button.id === 'lib-real') { L.selection = realSelection(); render(); }
  else if (button.id === 'lib-new') {
    if (!confirm('Começar uma nova simulação? Os placares e sorteios atuais serão apagados.')) return;
    L.started = false; L.scores = {}; L.pens = {}; L.r16 = null; L.e = []; L.c = []; L.groups = [];
    render();
  } else if (button.dataset.go) go(button.dataset.go);
  else if (button.dataset.step !== undefined && button.closest('#lib-nav')) go(button.dataset.step);
  else if (button.dataset.redraw) {
    const stage = button.dataset.redraw;
    if (stage === 'E') drawFirstStage(); else if (stage === 'C') drawSecondStage();
    else if (stage === 'R') { drawGroups(); L.r16 = null; } else if (stage === 'O') drawRoundOf16();
    render();
  } else if (button.id === 'lib-clear-step') {
    lastFixturesShape = '';
    el('lib-fixtures').querySelectorAll('input.goal').forEach(field => {
      if (field.dataset.k) delete L.scores[field.dataset.k];
      if (field.dataset.pen) delete L.pens[field.dataset.pen];
    });
    if (L.step.startsWith('R:') || L.step.startsWith('O:')) {
      if (!overallSeeds() && !hasScores(stageScoreKeys.O())) L.r16 = null;
    }
    render();
  }
});
el('lib-scores').addEventListener('input', event => {
  const field = event.target;
  if (!field.matches('input.goal')) return;
  const store = field.dataset.pen ? L.pens : L.scores;
  const key = field.dataset.pen ?? field.dataset.k;
  const pair = store[key] ?? ['', ''];
  if (field.value !== '' && !isGoal(field.value)) { field.value = pair[field.dataset.s]; return; }
  pair[field.dataset.s] = field.value;
  store[key] = pair;
  render(field.dataset.pen ? 'input[data-pen="' + key + '"][data-s="' + field.dataset.s + '"]'
    : 'input[data-k="' + key + '"][data-s="' + field.dataset.s + '"]');
});
// Enter no placar do visitante passa para o próximo campo; no fim, para a próxima etapa.
el('lib-scores').addEventListener('keydown', event => {
  const field = event.target;
  if (event.key !== 'Enter' || event.isComposing || !field.matches('input.goal[data-s="1"]')) return;
  event.preventDefault();
  if (event.repeat) return;
  const fields = [...el('lib-fixtures').querySelectorAll('input.goal:not(:disabled)')];
  const next = fields[fields.indexOf(field) + 1];
  if (next) { next.focus(); next.select(); return; }
  const index = STEPS.findIndex(([id]) => id === L.step);
  if (!STEPS[index + 1]) return;
  L.step = STEPS[index + 1][0];
  render();
  const first = el('lib-fixtures').querySelector('input.goal:not(:disabled)');
  if (first) { first.focus(); first.select(); }
});
el('lib-scores').addEventListener('submit', event => event.preventDefault());

// Troca entre Brasileirão e Libertadores.
function showCompetition(name) {
  const lib = name === 'lib';
  el('tab-brasileirao').setAttribute('aria-pressed', String(!lib));
  el('tab-libertadores').setAttribute('aria-pressed', String(lib));
  el('brasileirao-view').hidden = lib;
  el('lib-view').hidden = !lib;
  if (lib) render();
}
el('tab-brasileirao').onclick = () => showCompetition('br');
el('tab-libertadores').onclick = () => showCompetition('lib');

// Usado pelos testes.
window.__libertadores = {L, CLUBS, BERTHS, COUNTRIES, ties, tieResult, groupTable, overallSeeds, tieSides, resolve, render, start,
  drawGroups, drawSecondStage, drawFirstStage, drawRoundOf16, GROUPS, GROUP_ROUNDS, groupKey, buildTies};
})();
