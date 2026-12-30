'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const icon = (id, name = '') => `<svg class="${name}" aria-hidden="true"><use href="#${id}"/></svg>`;
// Keep the sky fixed relative to the camera, with no animation loop in the browser.
function sky() {
  const panel = $('#stars');
  const scale = Math.min(devicePixelRatio, 2);
  const w = panel.width = panel.clientWidth * scale;
  const h = panel.height = panel.clientHeight * scale;
  const ctx = panel.getContext('2d');
  let seed = 227;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i=0; i<w*h/scale**2/1950; i++) {
    const x = random() * w, y = random() * h;
    const r = (.22 + random()**3 * .71) * scale;
    const alpha = .14 + random()**3 * .58;
    ctx.fillStyle = `rgba(212,224,255,${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI*2);
    ctx.fill();
  }
}
new ResizeObserver(sky).observe($('#stars'));

const film = $('#film');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let enabled = !reduced.matches, inView = true;
function syncFilm() {
  if (enabled && inView && !document.hidden && !$('dialog[open]')) {
    film.play().catch(error => {
      if (error.name === 'NotAllowedError') {
        enabled = false;
        syncFilm();
      }
    });
  } else film.pause();
}
function unavailable() {
  film.hidden = true;
  $('.world').insertAdjacentHTML('afterbegin','<img class="still" src="assets/earth.webp" alt="">');
}
if (film.error) unavailable();
else film.addEventListener('error', unavailable, {once:true});
reduced.addEventListener('change', () => {enabled = !reduced.matches; syncFilm();});
document.addEventListener('visibilitychange', syncFilm);
new IntersectionObserver(([entry]) => {inView = entry.isIntersecting; syncFilm();}).observe($('.hero'));

const project = $('#case'), brief = $('#brief');
let current;
$$('dialog').forEach(dialog => {
  dialog.querySelector('[data-close]').onclick = () => dialog.close();
  dialog.addEventListener('click', e => {
    const box = dialog.getBoundingClientRect();
    if (e.target===dialog && (e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom)) dialog.close();
  });
  dialog.addEventListener('close', syncFilm);
});

const form = $('#brief form'), result = $('#brief output');
$$('[data-brief]').forEach(button => button.onclick = () => {
  if (project?.open) {
    project.close();
    if (!form.elements.goal.value) form.elements.type.selectedIndex = {web:0,system:1,lab:2,"3d":3,logo:4}[current.category];
  }
  result.value = '';
  brief.showModal();
  syncFilm();
});
form.oninput = () => {
  result.value = '';
  form.elements.goal.setCustomValidity('');
};
form.onsubmit = async e => {
  e.preventDefault();
  const {type,goal,terms} = form.elements;
  if (!goal.value.trim()) {
    goal.setCustomValidity('Опишите задачу проекта');
    goal.reportValidity();
    return;
  }
  let text = `Бриф на проект — ${type.value}\n\nЗадача\n${goal.value.trim()}`;
  if (terms.value.trim()) text += `\n\nСроки и бюджет\n${terms.value.trim()}`;
  if (e.submitter?.value==='download') {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob(['\ufeff', text], {type:'text/plain;charset=utf-8'}));
    link.download = 'Бриф.txt';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),3000);
    result.value = 'Бриф подготовлен для скачивания.';
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    result.value = 'Бриф скопирован. Его можно вставить в сообщение.';
  } catch {
    result.value = 'Браузер запретил копирование. Скачайте бриф в формате .txt.';
  }
};
