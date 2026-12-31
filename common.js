'use strict';
window.addEventListener('pageshow', event=>{
  if(event.persisted) document.documentElement.classList.add('returning');
});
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
  $('.world').insertAdjacentHTML('afterbegin','<img class="still" src="/assets/earth.webp" alt="">');
}
if (film.error) unavailable();
else film.addEventListener('error', unavailable, {once:true});
reduced.addEventListener('change', () => {enabled = !reduced.matches; syncFilm();});
document.addEventListener('visibilitychange', syncFilm);
new IntersectionObserver(([entry]) => {inView = entry.isIntersecting; syncFilm();}).observe($('.hero'));

const project = $('#case'), brief = $('#brief');
let current;

const en=document.documentElement.lang==='en';
const lang=(ru,english)=>en?english:ru;
const langLink=$('.lang');
function updateLanguageLink(){
  langLink.hash=location.hash;
}
updateLanguageLink();
window.addEventListener('hashchange',updateLanguageLink);
async function dismiss(dialog){
  if(!dialog.open || dialog.classList.contains('closing'))return;
  if(!reduced.matches){
    dialog.classList.add('closing');
    const exit=dialog.animate([{opacity:1,translate:'0 0'},{opacity:0,translate:'0 15px'}],{duration:210,easing:'ease-in'});
    await exit.finished.catch(()=>{});
    dialog.classList.remove('closing');
  }
  dialog.close();
}
$$('dialog').forEach(dialog=>{
  dialog.querySelector('[data-close]').onclick=()=>dismiss(dialog);
  dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss(dialog)});
  dialog.addEventListener('click',e=>{
    const box=dialog.getBoundingClientRect();
    if(e.target===dialog && (e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom))dismiss(dialog);
  });
  dialog.addEventListener('close',syncFilm);
});

const form=$('#brief form'),result=$('#brief output'),service=$('#service'),menu=$('#services');
const services={
 web:lang('Сайт или лендинг','Website or landing page'),
 shop:lang('Интернет-магазин или маркетплейс','Online store or marketplace'),
 system:lang('Внутренняя система или личный кабинет','Internal tool or customer portal'),
 api:lang('Бэкенд, API и базы данных','Backend, APIs and databases'),
 pay:lang('Интеграции и платежи','Integrations and payments'),
 bot:lang('Telegram-бот','Telegram bot'),
 auto:lang('Автоматизация и обработка данных','Automation and data processing'),
 ai:lang('Инструменты с ИИ','AI tools'),
 video:lang('Автоматизация монтажа видео','Automated video editing'),
 deploy:lang('Запуск и настройка Docker','Deployment and Docker setup'),
 lab:lang('Интерактивная графика','Interactive graphics'),
 '3d':lang('3D-модели и анимация','3D models and animation'),
 logo:lang('Логотип и айдентика','Logo and identity'),
 poster:lang('Постер','Poster'),
 other:lang('Другое','Other')
};
let choice='web';
function toggleMenu(show){
  menu.hidden=!show;
  service.setAttribute('aria-expanded',show);
  if(show)menu.querySelector('[aria-pressed=true]').focus();
}
function chooseService(id){
  choice=id;
  $('#chosen').textContent=services[id];
  for(const b of menu.children)b.setAttribute('aria-pressed',b.dataset.id===id);
  toggleMenu(false);
}
for(const [id,title] of Object.entries(services)){
  const b=document.createElement('button');
  b.type='button'; b.dataset.id=id;b.textContent=title;
  b.onclick=()=>{chooseService(id);service.focus();result.value=''};
  menu.append(b);
}
chooseService(choice);
service.onclick=()=>toggleMenu(menu.hidden);
brief.addEventListener('keydown',e=>{
  if(menu.hidden)return;
  if(e.key==='Escape'){e.preventDefault();toggleMenu(false);service.focus()}
  if(['ArrowDown','ArrowUp'].includes(e.key)){
    e.preventDefault();
    const list=[...menu.children];
    list[(list.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1)+list.length)%list.length].focus();
  }
});
for(const event of ['click','focusin'])brief.addEventListener(event,e=>{if(!e.target.closest('.picker'))toggleMenu(false)});
$$('[data-brief]').forEach(button=>button.onclick=()=>{
  if(project?.open){
    project.close();
    if(!form.elements.goal.value)chooseService(current.category);
  }
  toggleMenu(false);
  result.value='';
  brief.showModal();brief.scrollTop=0;syncFilm();
});
form.oninput=e=>{result.value='';e.target.setCustomValidity('')};
form.onsubmit=async e=>{
  e.preventDefault();
  const {contact,terms,goal}=form.elements;
  for(const input of [goal,contact])if(!input.value.trim()){
    input.setCustomValidity(lang('Заполните поле','Please fill in this field'));input.reportValidity();return;
  }
  const subject=lang('Заявка на проект — ','Project inquiry — ')+services[choice];
  const body=[subject,goal.value.trim(),terms.value.trim() && lang('Сроки и бюджет — ','Timeline and budget — ')+terms.value.trim(),lang('Связь — ','Contact — ')+contact.value.trim()].filter(Boolean).join('\n\n');
  if(e.submitter?.value==='copy'){
    try{await navigator.clipboard.writeText(body);result.value=lang('Заявка скопирована. Отправьте её на ','Request copied. Send it to ')+'hello@spabhaben.men'}
    catch{window.prompt(lang('Скопируйте заявку','Copy the request'),body)}
  }else{
    result.value=lang('Если почта не открылась, скопируйте заявку и отправьте её на ','If the mail app did not open, copy the request and send it to ')+'hello@spabhaben.men';
    location.href='mailto:hello@spabhaben.men?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
  }
};
