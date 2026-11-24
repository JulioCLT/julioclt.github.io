const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
const save = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

// Tema claro/escuro: alterna e lembra a escolha.
document.getElementById('theme-toggle').addEventListener('click', () => {
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = dark ? 'light' : 'dark';
  save('theme', root.dataset.theme);
});

// Menu mobile.
const menuBtn = document.querySelector('.menu-btn');
const nav = document.getElementById('nav');
menuBtn.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', open);
});
nav.addEventListener('click', e => {
  if (e.target.closest('a')) { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
});

// Terminal do hero: digita o comando e mostra a saída.
const OUTPUT = [
  '',
  '<b>Julio Azevedo</b>, 20 anos',
  'Estudante de ADS · Fatec Itu',
  '',
  '  <b>foco</b>      Suporte técnico, redes e programação',
  '  <b>stack</b>     Python · Java · C# · MySQL',
  '  <b>local</b>     Sorocaba, SP',
  '  <b>status</b>    <span class="ok">● aberto a oportunidades em TI</span>',
  '',
  '<span class="ok">✓</span> role a página para me conhecer ↓',
];
(async () => {
  const cmdEl = document.getElementById('hero-cmd');
  const outEl = document.getElementById('hero-out');
  const caret = document.querySelector('.term .caret');
  if (reduced) { outEl.innerHTML = '\n' + OUTPUT.join('\n'); caret.remove(); return; }
  const cmd = cmdEl.textContent;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  cmdEl.textContent = '';
  await wait(600);
  for (const ch of cmd) { cmdEl.textContent += ch; await wait(70 + Math.random() * 70); }
  await wait(300);
  caret.remove();
  for (const line of OUTPUT) { outEl.innerHTML += '\n' + line; await wait(80); }
})();

// Arte ASCII gerada para as capas dos projetos.
const SHADES = ' ░▒▓█';
document.querySelectorAll('.media[data-art]').forEach(el => {
  const k = Number(el.dataset.art) + 1;
  const rows = [];
  for (let y = 0; y < 14; y++) {
    let row = '';
    for (let x = 0; x < 44; x++) {
      const v = Math.sin(x / (3 + k) + k) * Math.cos(y / (1.6 + k / 3)) + Math.sin((x + y * k) / 7);
      row += SHADES[Math.max(0, Math.min(4, Math.floor((v + 2) * 1.25)))];
    }
    rows.push(row);
  }
  el.textContent = rows.join('\n');
});

// Destaca o link da seção visível e revela blocos ao rolar.
const links = [...nav.querySelectorAll('a')];
const spy = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-40% 0px -55% 0px' });
document.querySelectorAll('main section[id], #contato').forEach(s => spy.observe(s));

if (!reduced) {
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('.section, .prefooter').forEach(el => { el.classList.add('reveal'); io.observe(el); });
}

document.getElementById('year').textContent = new Date().getFullYear();

// Cursor: caret de terminal + cantos em L que se encaixam em links e botões.
if (matchMedia('(pointer: fine)').matches) {
  const frame = Object.assign(document.createElement('div'), { className: 'cursor', innerHTML: '<i></i><i></i><i></i><i></i>' });
  const dot = Object.assign(document.createElement('div'), { className: 'cursor-dot' });
  frame.setAttribute('aria-hidden', 'true'); dot.setAttribute('aria-hidden', 'true');
  document.body.append(frame, dot);
  root.classList.add('has-cursor');
  let last = null;
  const place = (l, t, w, h) => {
    frame.style.setProperty('--x', l + 'px'); frame.style.setProperty('--y', t + 'px');
    frame.style.width = w + 'px'; frame.style.height = h + 'px';
  };
  // Clique: os próprios cantos se abrem e voltam, então a animação acompanha o cursor.
  const pulse = () => { frame.classList.remove('click'); void frame.offsetWidth; frame.classList.add('click'); };
  frame.addEventListener('animationend', () => frame.classList.remove('click'));
  // instant: reposiciona sem transição (rolagem e clique), senão os cantos "atrasam" e tremem.
  const move = (e, instant = false) => {
    last = e;
    frame.classList.toggle('instant', instant);
    dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest('a, button, summary');
    frame.classList.toggle('lock', !!hit);
    if (hit) { const r = hit.getBoundingClientRect(); place(r.left - 6, r.top - 6, r.width + 12, r.height + 12); }
    else place(e.clientX - 16, e.clientY - 16, 32, 32);
    frame.classList.add('on'); dot.classList.add('on');
  };
  addEventListener('pointermove', e => move(e), { passive: true });
  addEventListener('scroll', () => last && move(last, true), { passive: true });
  // Depois do clique o layout pode mudar (acordeão abre, link rola): recalcula no próximo quadro.
  addEventListener('click', () => requestAnimationFrame(() => last && move(last, true)));
  document.addEventListener('mouseleave', () => { frame.classList.remove('on'); dot.classList.remove('on'); });
  addEventListener('pointerdown', pulse);
}
