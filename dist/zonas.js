// Resumo das zonas embaixo da classificação: os escudos de quem está em cada zona.
// Quando a tabela muda, quem entra numa zona aparece crescendo e quem sai some encolhendo.
(() => {
'use strict';
const groups = [
  ['liberta', 'Libertadores', 0, 4],
  ['preliberta', 'Pré-Libertadores', 4, 5],
  ['sulamericana', 'Sul-Americana', 5, 11],
  ['drop', 'Rebaixados', 16, 20],
];
const box = $('zone-summary');
box.innerHTML = groups.map(([color, label]) =>
  '<div class="zone-group" style="--zone:var(--' + color + ')"><span class="zone-title">' + label + '</span>' +
  '<span class="zone-crests" data-zone="' + color + '"></span></div>').join('');
const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
let first = true;

function crest(id) {
  const img = document.createElement('img');
  img.src = crests[id];
  img.alt = clubs[id][0];
  img.title = clubs[id][0];
  img.width = 26;
  img.height = 26;
  img.dataset.id = id;
  return img;
}
function leave(img) {
  img.removeAttribute('data-id');
  if (!motion) { img.remove(); return; }
  img.classList.add('is-leaving');
  img.animate([
    {opacity: 1, transform: 'scale(1)', width: img.offsetWidth + 'px'},
    {opacity: 0, transform: 'scale(.3)', width: '0px', marginInline: '-3px'},
  ], {duration: 380, easing: 'cubic-bezier(.4,0,.2,1)'}).onfinish = () => img.remove();
}
function enter(img) {
  if (!motion || first) return;
  img.animate([
    {opacity: 0, transform: 'translateY(6px) scale(.3)'},
    {opacity: 1, transform: 'translateY(-2px) scale(1.15)', offset: .7},
    {opacity: 1, transform: 'none'},
  ], {duration: 520, delay: 120, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards'});
}

afterDraw.push(rows => {
  groups.forEach(([color, , from, to]) => {
    const holder = box.querySelector('[data-zone="' + color + '"]');
    const wanted = rows.slice(from, to).map(row => String(row.id));
    const current = new Map([...holder.querySelectorAll('img[data-id]')].map(img => [img.dataset.id, img]));
    current.forEach((img, id) => { if (!wanted.includes(id)) leave(img); });
    // Põe os escudos na ordem da tabela, criando os que acabaram de entrar.
    let anchor = holder.firstChild;
    wanted.forEach(id => {
      let img = current.get(id);
      const isNew = !img;
      if (isNew) img = crest(id);
      while (anchor && anchor.classList?.contains('is-leaving')) anchor = anchor.nextSibling;
      if (img !== anchor) holder.insertBefore(img, anchor); else anchor = anchor.nextSibling;
      if (isNew) enter(img);
    });
  });
  first = false;
});
drawTable();
})();
