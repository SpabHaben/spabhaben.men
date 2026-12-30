'use strict';
function aurora(depth=64){
  const paths=[];
  for(let i=0;i<96;i++){
    const t=i/95, a=t*Math.PI*2;
    const points=[];
    for(let j=0;j<=140;j++){
      const u=j/140, p=(u-.5)*Math.PI*2;
      const x=42+916*u+26*Math.sin(a+p);
      const y=320+Math.sin(p*1.1-.4)*100+Math.cos(a+p*1.6)*depth*1.22+
        Math.sin(a*2+p*2.7)*38+Math.sin(a-p)*65;
      points.push(x.toFixed(1)+','+y.toFixed(1));
    }
    paths.push(`<polyline points="${points.join(' ')}" stroke="hsl(${165+t*93} 96% ${59+19*Math.sin(t*3)}%)"/>`);
  }
  return `<svg class="aurora-art" viewBox="0 0 1000 640" aria-hidden="true">${paths.join('')}</svg>`;
}

const projects = [
  {key:'kosmos',category:'web',name:'Космос',title:'Интерактивный сайт «Космос»',type:'Сайт',
    url:'https://kosmos.spabhaben.men/?lang=ru',shots:[['kosmos','Главная']],
    copy:'Путешествие к Сатурну в десяти главах. При прокрутке меняется ракурс планеты. На интерактивной карте можно проследить за движением восьми планет Солнечной системы.'},
  {key:'moda',category:'web',name:'Новая Мода',title:'Сайт шоурума «Новая Мода»',type:'Сайт',
    url:'https://novayamodastore.ru/',shots:[['moda','Главная'],['moda-collection','Коллекция']],
    copy:'Сайт новосибирского шоурума женской одежды. Посетительницы могут рассмотреть готовые образы, выбрать вещи из коллекции и связаться с шоурумом в мессенджере.'},
  {key:'nix',category:'system',name:'NIX',title:'Система разрешений NIX',type:'Система',
    url:'https://github.com/WeibNicht/NIX',
    copy:'Прототип локальной системы для работы с ИИ-агентами. Перед поиском файлов, правкой кода или запуском тестов агент объясняет цель действия. NIX проверяет запрос по правилам проекта.'},
  {key:'forma', category:'web', name:'Forma', title:'Сайт архитектурного бюро Forma',
    type:'Сайт · Концепт', copy:'Главная страница бюро работает как фотоальбом. Можно рассмотреть фасад и интерьер дома, а затем открыть короткий рассказ об архитекторах.'},
  {key:'helix', category:'3d', name:'Helix', title:'3D-скульптура Helix',
    type:'3D · Эксперимент', copy:'В Blender я замкнул металлическую ленту в узел и разделил поверхность на 184 ребра. У каждой грани свой блик. Переключите ракурс, чтобы проследить, как они складываются в непрерывную линию.'},
  {key:'pulse', category:'lab', name:'Пульс', title:'Генеративная айдентика «Пульс»',
    type:'Графика · Концепт', copy:'Знак собран из лучей переменной длины. Потяните ползунок, чтобы изменить частоту волны и получить другую версию для афиши или обложки.'},
  {key:'north', category:'web', name:'Север', title:'Сайт экспедиций «Север»',
    type:'Сайт · Концепт', copy:'Дневник экспедиции помогает оценить маршрут до поездки. Выберите день, чтобы увидеть его протяжённость и главную точку на пути. Маршрут демонстрационный.'},
  {key:'aurora',category:'lab',name:'Сияние',title:'Световая графика «Сияние»',
    type:'Графика · Эксперимент',copy:'Световая лента складывается из 96 цветных линий. Измените амплитуду, чтобы увидеть, как волны расходятся и снова собираются в тонкую нить.'}
];

const signs=[
  {key:'nova',name:'Спутник',title:'Логотип «Спутник»',
    copy:'Знак для серии ночных вечеринок. Вместо привычной планеты в центре орбиты висит четырёхлучевая звезда. Хром отражает световые полосы, и при повороте они перетекают с луча на луч.'},
  {key:'daisy',name:'Лето!',title:'Маскот фестиваля «Лето!»',
    copy:'Семь надувных лепестков и улыбка из чёрного глянца. Сбоку виден объём каждой детали, от выпуклых глаз до закруглённых концов улыбки.'},
  {key:'crush',name:'Crush',title:'Логотип марки украшений Crush',
    copy:'Сердце из розового пластика с двумя металлическими кольцами. Силуэт знака меняется вместе с ракурсом. Спереди виден пирсинг, с обратной стороны — крепление колец.'},
  {key:'drift',name:'Виток',title:'Знак велоклуба «Виток»',
    copy:'Одна алюминиевая лента трижды поворачивается вокруг своей оси и замыкается в кольцо. На изгибах тёплый оранжевый сменяется почти красным.'},
  {key:'shift',name:'Сдвиг',title:'Логотип команды «Сдвиг»',
    copy:'Три синих штриха разной длины образуют наклонный знак. Я сместил их по глубине, чтобы при повороте между гранями открывались новые просветы.'}
].map(item=>({...item,category:'logo',type:'3D-логотип',model:true}));
const sequence=['nova','kosmos','moda','daisy','helix','nix','pulse','forma','crush','north','drift','shift','aurora'];
const works=sequence.map(id=>[...signs,...projects].find(item=>item.key===id));

const heartIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C9 18.5 2 14 2 8.2A5.2 5.2 0 0 1 12 6a5.2 5.2 0 0 1 10 2.2C22 14 15 18.5 12 21Z"/></svg>';
const saved=new Set();
try{for(const key of JSON.parse(localStorage.getItem('sh:saved')||'[]')){
  if(works.some(w=>w.key===key))saved.add(key);
}}catch{}


const gallery = $('#gallery');
const buttons = $$('[data-filter]');
let selection = works;
function pulse(n=5) {
  let blades = '';
  for(let i=0;i<108;i++) {
    const theta=i*2*Math.PI/108;
    const r=213+42*Math.sin(theta*n)+18*Math.cos(3*theta);
    blades+=`<path transform="rotate(${i*360/108})" d="M75 -2 L${r} -6 L${r} 5 L75 2Z"/>`;
  }
  return `<svg viewBox="0 0 760 540" class="poster"><g transform="translate(380 270) skewX(-11)">${blades}</g></svg>
    <span class="pulse-word">Пульс</span><span class="pulse-num">(${String(n).padStart(2,'0')})</span>`;
}

function art(key) {
  const content = {
    forma: () => `<img src="assets/forma.webp" alt=""><span class="identity">Forma<sup>®</sup></span>`,
    kosmos: () => '<img src="assets/kosmos.jpg" alt="">',
    moda: () => '<img src="assets/moda.jpg" alt="">',
    nix: () => '<img loading="lazy" src="assets/nix.png" alt="">',
    helix: () => '<img src="assets/helix1.webp" alt="">',
    pulse: () => pulse(),
    north: () => `<img loading="lazy" src="assets/sever.webp" alt=""><span class="north-logo">СЕВЕР</span>`,
    aurora: () => aurora(),
  };
  return `<span class="cover" aria-hidden="true"><span class="art ${key}">${content[key]()}</span></span>`;
}
gallery.innerHTML = works.map(item=>`
  <article class="card" data-key="${item.key}" data-category="${item.category}">
    <a class="open-project" href="#project/${item.key}" data-project="${item.key}">
      ${item.model?`<span class="cover"><span class="art sign ${item.key}"><img src="assets/${item.key}.webp" loading="${item.key==='nova'?'eager':'lazy'}" alt=""></span></span>`:art(item.key)}
      <span class="caption"><strong>${item.title}</strong><span class="meta">${item.type}</span></span>
    </a>
    <button class="save" data-save="${item.key}">${heartIcon}</button>
  </article>`).join('');
const savedFilter=$('#favorites');
savedFilter.innerHTML=heartIcon;
function updateHearts(){
  $$('[data-save]').forEach(button=>{
    const key=button.dataset.save;
    const label=(saved.has(key)?'Убрать из избранного':'В избранное')+' — '+works.find(w=>w.key===key).name;
    button.title=label;
    button.setAttribute('aria-label',label);
    button.setAttribute('aria-pressed',saved.has(key));
  });
  const label='Избранное';
  savedFilter.title=label;
  savedFilter.setAttribute('aria-label',label);
}
updateHearts();


let stopSpin;
function rotateModel(stage,enabled){
  stopSpin?.();
  stopSpin=enabled ? createMarkViewer.spin(stage) : null;
}
const helixLink=$('[data-project="helix"]');
const preview=helixLink.querySelector('.helix');
helixLink.onpointerenter=event=>{
  if(event.pointerType==='mouse' && !reduced.matches && !project.open) rotateModel(preview,true);
};
helixLink.onpointerleave=()=>{if(!project.open)rotateModel(preview,false)};
reduced.addEventListener('change',()=>rotateModel(preview,false));

function returnToWorks() {
  const section = $('#work');
  if (section.getBoundingClientRect().top < 0) section.scrollIntoView({behavior:'instant'});
}
function group(value){
  return works.filter(w=> value==='all' || w.category===value || (value==='3d' && w.model) || (value==='saved' && saved.has(w.key)));
}
let filter='all';
gallery.dataset.group=filter;
function showGroup(value, reset=true){
  if(reset)returnToWorks();
  filter=value;
  gallery.dataset.group=value;
  selection=group(value);
  buttons.forEach(b=>b.setAttribute('aria-pressed', b.dataset.filter===value));
  $$('.card').forEach(card=>{
    card.hidden=!selection.some(w=>w.key===card.dataset.key);
    if(!reset)return;
    card.classList.remove('waiting','appearing','filtered');
    if(!card.hidden) requestAnimationFrame(()=>card.classList.add('filtered'));
  });
  $('#no-saved').hidden=selection.length>0;
}
buttons.forEach(button => {
  const value = button.dataset.filter;
  button.onclick = () => showGroup(value==='saved' && value===filter?'all':value);
});
$('#no-saved button').onclick=()=>showGroup('all');
$$('[data-save]').forEach(button=>button.onclick=()=>{
  const key=button.dataset.save;
  if(saved.has(key))saved.delete(key);
  else saved.add(key);
  try{localStorage.setItem('sh:saved',JSON.stringify([...saved]))}catch{}
  updateHearts();
  if(filter==='saved')showGroup(filter,false);
});

$$('[data-view]').forEach(button=>button.onclick=()=>{
  returnToWorks();
  gallery.className=button.dataset.view;
  button.parentElement.classList.toggle('show-list',button.dataset.view==='list');
  $$('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b===button));
  $$('.card').forEach(card=>card.classList.remove('waiting','appearing'));
});

const demo = $('#demo');
let releaseModel;
function choices(label, names, active, update) {
  demo.insertAdjacentHTML('beforeend', `<div class="demo-tools">${label}<span role="group" aria-label="${label}">${names.map(name=>`<button>${name}</button>`).join('')}</span></div>`);
  const buttons = $$('#demo .demo-tools button');
  function select(index) {
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
    update(index);
  }
  buttons.forEach((b,i)=>b.onclick=()=>select(i));
  select(active);
}
function showCase(key) {
  releaseModel?.();
  releaseModel=null;
  rotateModel(preview,false);
  current = works.find(w=>w.key===key);
  project.dataset.key=key;
  project.classList.toggle('sculpture', !!current.model);
  closeShare();
  const visit=$('#visit');
  visit.hidden=!current.url;
  if(current.url){
    visit.href=current.url;
    visit.innerHTML=(key==='nix'?'Открыть на GitHub':'Открыть сайт')+icon('out');
  }
  $('#caseTitle').textContent = current.name;
  $('#description').textContent = current.copy;
  if (current.model) {
    demo.innerHTML=`<div class="model-stage" role="group" tabindex="0" aria-label="${current.name}. Поворот перетаскиванием или стрелками. Двойной щелчок или Home возвращает исходный вид.">
        <img src="assets/${key}.webp" draggable="false" alt="${current.title}">
      </div>
      <div class="model-tools">
        <span class="hint" aria-hidden="true">Потяните, чтобы повернуть</span>
        <button data-zoom="-0.1" aria-label="Уменьшить"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
        <input aria-label="Масштаб" type="range" min="0.5" max="1.5" step=".01" value="1">
        <button data-zoom="0.1" aria-label="Увеличить"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
      </div>`;
    releaseModel=createMarkViewer(demo,key);
  } else if (current.shots) {
    demo.innerHTML=`<a class="website" href="${current.url}" target="_blank" rel="noopener" aria-label="Открыть сайт ${current.name}"><img width="1584" height="968"></a>`;
    const screen=$('.website img');
    function setShot(index){
      const [asset,label]=current.shots[index];
      screen.src='assets/'+asset+'.jpg';
      screen.alt=current.name+' — '+label;
    }
    if(key==='kosmos')setShot(0);
    else choices('Страница',current.shots.map(shot=>shot[1]),0,setShot);
  } else if (key==='nix') {
    demo.innerHTML=`<a class="nix-poster" href="${current.url}" target="_blank" rel="noopener" aria-label="Открыть NIX на GitHub"><img src="assets/nix.png" alt="NIX"></a>`;
  } else if (key === 'helix') {
    demo.innerHTML = '<div class="cover helix"><img alt="Металлическая скульптура в форме узла"></div>';
    choices('Ракурс',['Оборот','Спереди','Сбоку','Сверху'],reduced.matches?1:0,i=>{
      const img = $('#demo img');
      rotateModel($('#demo .helix'),i===0);
      img.src='assets/helix'+(i||1)+'.webp';
      if(i && !reduced.matches) img.animate([{opacity:.55,scale:'.96'},{opacity:1,scale:'1'}],{duration:380,easing:'ease-out'});
    });
  } else if (key==='north') {
    demo.innerHTML = '<div class="cover north"><img src="assets/sever.webp" alt="Горная долина над фьордом"><div class="stage" aria-live="polite"></div></div>';
    choices('Маршрут',['День 1','День 2','День 3'],0,i=>{
      const [place, distance]=[['Берег фьорда','6 км'],['Горный перевал','12 км'],['Долина озёр','8 км']][i];
      $('#demo .stage').innerHTML=`<small>СЕВЕР &nbsp; / &nbsp; ДЕНЬ ${i+1} &nbsp; / &nbsp; ${distance}</small>${place}`;
      $('#demo img').style.transform=['none','scale(1.48) translate(-9%,12%)','scale(1.3) translate(10%,2%)'][i];
    });
  } else if (key==='pulse') {
    demo.innerHTML = `<div class="cover pulse">${pulse()}</div>
      <label class="demo-tools">Частота<input type="range" min="1" max="18" value="5"></label>`;
    $('#demo input').oninput=e=>$('#demo .pulse').innerHTML=pulse(+e.target.value);
  } else if (key==='aurora') {
    demo.innerHTML=`<div class="cover aurora">${aurora()}</div>
      <label class="demo-tools">Амплитуда<input type="range" min="5" max="96" value="64"></label>`;
    $('#demo input').oninput=e=>$('#demo .aurora').innerHTML=aurora(+e.target.value);
  } else {
    demo.innerHTML = '<div class="cover photo"><img alt=""></div>';
    const photo = $('#demo img');
    if (key === 'forma') {
      photo.insertAdjacentHTML('afterend', `<div class="architecture">
        <span class="identity">Forma<sup>®</sup></span>
        <button aria-pressed="false">О бюро</button>
        <div class="about" hidden><strong>Архитектура и интерьеры</strong><p>Проектируем частные дома. Изучаем, как в течение дня меняется свет на участке, и подбираем материалы, которые раскрываются в этом свете.</p></div>
        <div class="house">Casa Alba <span>01 / 02</span></div>
      </div>`);
      const about = $('#demo .about'), info = $('#demo .architecture button');
      function studio(open) {
        about.hidden = !open;
        info.textContent = open ? 'К проекту' : 'О бюро';
        info.setAttribute('aria-pressed',open);
        $('#demo .architecture').classList.toggle('dark',open);
      }
      info.onclick = () => studio(about.hidden);
      choices('Casa Alba', ['Фасад','Интерьер'], 0, i => {
        studio(false);
        $('#demo .house span').textContent = i ? '02 / 02' : '01 / 02';
        $('#demo .architecture').classList.toggle('inside',!!i);
        photo.src = i ? 'assets/interior.jpg' : 'assets/forma.webp';
        photo.alt = i ? 'Солнечный свет на бетонной стене' : 'Каменный фасад виллы с деревянной отделкой';
      });
    }
  }
  $('#position').textContent=(selection.indexOf(current)+1)+' / '+selection.length;
  $('.pager').hidden=selection.length<2;
  if (!project.open) {
    project.showModal();
  }
  project.scrollTop = 0;
  syncFilm();
}
const share=$('#share'), options=$('#share-options'), copyUrl=$('#copy-url');
function closeShare(){
  options.hidden=true;
  share.setAttribute('aria-expanded','false');
}
share.onclick=async ()=>{
  if(!options.hidden){closeShare();return}
  const data={title:current.name+' — SH',url:location.href};
  if(navigator.share){
    try{await navigator.share(data);return}
    catch(error){if(error.name==='AbortError')return}
  }
  if(!project.open || data.url!==location.href)return;
  copyUrl.textContent='Скопировать ссылку';
  $('#email-url').href='mailto:?subject='+encodeURIComponent(data.title)+'&body='+encodeURIComponent(data.url);
  share.setAttribute('aria-expanded','true');
  options.hidden=false;
  copyUrl.focus({preventScroll:true});
};
copyUrl.onclick=async ()=>{
  const url=location.href;
  try{
    await navigator.clipboard.writeText(url);
    copyUrl.textContent='Ссылка скопирована';
  }catch{window.prompt('Скопируйте ссылку',url)}
};
project.addEventListener('click',event=>{if(!event.target.closest('.sharing'))closeShare()});
project.addEventListener('focusin',event=>{if(!event.target.closest('.sharing'))closeShare()});
project.addEventListener('keydown',event=>{
  if(event.key==='Escape' && !options.hidden){
    event.preventDefault();
    closeShare();
    share.focus({preventScroll:true});
  }
});
function browse(direction) {
  const idx=selection.indexOf(current);
  const target=selection[(idx+direction+selection.length)%selection.length];
  history.replaceState(history.state,'','#project/'+target.key);
  showCase(target.key);
}
$('#prev').onclick = () => browse(-1);
$('#next').onclick = () => browse(1);
project.onkeydown = e => {
  if(e.target.closest('input,textarea,select') || e.altKey || e.ctrlKey || e.metaKey) return;
  if(e.key==='ArrowRight') browse(1);
  if(e.key==='ArrowLeft') browse(-1);
};
function openLocation(){
  const target=works.find(item=>location.hash==='#project/'+item.key);
  if(target){
    if(!selection.includes(target)) buttons[0].click();
    showCase(target.key);
  }else if(project.open) project.close();
}
window.addEventListener('hashchange',openLocation);
openLocation();
project.addEventListener('close',()=>{
  stopSpin?.();
  stopSpin=null;
  releaseModel?.();
  releaseModel=null;
  demo.replaceChildren();
  if(location.hash.startsWith('#project/')) history.replaceState(null,'',location.pathname+location.search);
});

// Reveal each group once, without delaying keyboard navigation or anchor links.
if (!reduced.matches && 'IntersectionObserver' in window) {
  const reveals = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      target.classList.replace('waiting','appearing');
      reveals.unobserve(target);
      target.addEventListener('animationend', () => target.classList.remove('appearing'), {once:true});
    }
  }, {rootMargin:'0px 0px -2% 0px'});
  $$('.work-head,.card,.foot').forEach(node => {
    const initial = node.getBoundingClientRect().top < innerHeight && scrollY===0 && !location.hash;
    const index = node.matches('.card') ? [...gallery.children].indexOf(node) % (innerWidth>700?2:1) : 0;
    node.style.setProperty('--delay', ((initial ? node.matches('.work-head') ? 220 : 320 : 0)+index*80)+'ms');
    node.classList.add('waiting');
    reveals.observe(node);
    node.addEventListener('focusin',()=>node.classList.remove('waiting','appearing'));
  });
}
