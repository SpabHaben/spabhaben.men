'use strict';
const projects = [
  {key:'kosmos',category:'web',name:'Космос',title:'Интерактивный сайт «Космос»',type:'Сайт',
    url:'https://kosmos.spabhaben.men/?lang=ru',shots:[['kosmos','Главная']],
    copy:'Путешествие к Сатурну в десяти главах. При прокрутке меняется ракурс планеты. На интерактивной карте можно проследить за движением восьми планет Солнечной системы.'},
  {key:'nix',category:'system',name:'NIX',title:'Система разрешений NIX',type:'Система',
    url:'https://github.com/WeibNicht/NIX',
    copy:'Прототип локальной системы для работы с ИИ-агентами. Перед поиском файлов, правкой кода или запуском тестов агент объясняет цель действия. NIX проверяет запрос по правилам проекта.'},
  {key:'forma',category:'web',name:'Forma',title:'Архитектурное бюро Forma',url:'/forma/',sample:true,
    copy:'Сайт-шаблон для архитектурного бюро. История одного дома от плана до отделки, знакомство с бюро и форма для обсуждения проекта.'},
  {key:'helix',category:'3d',name:'Helix',title:'3D-скульптура Helix',model:true,
    copy:'Гибкая металлическая труба замкнута в трилистник. Поверните узел, чтобы проследить, как свет движется по 184 рёбрам.'},
  {key:'pulse',category:'lab',name:'Пульс',title:'Генеративная айдентика «Пульс»',
    copy:'Знак собран из лучей переменной длины. Потяните ползунок, чтобы изменить частоту волны и получить другую версию для афиши или обложки.'},
  {key:'echo',category:'3d',name:'Эхо',title:'Робот «Эхо»',model:true,
    copy:'Карманный робот с мятным корпусом и хромированными наушниками. Коснитесь его или погладьте по макушке. Чтобы повернуть Эхо, потяните за корпус.'},
  {key:'bloom',category:'3d',name:'Ирис',title:'Скульптура «Ирис»',model:true,
    copy:'У этой скульптуры шесть лепестков и одна непрерывная поверхность. В зеркальном шаре сходятся блики студийного света.'},
  {key:'phase',category:'poster',name:'Phase Shift',title:'Постер Phase Shift',copy:'Афиша электронной ночи. Два ряда смещённых линий создают иллюзию вибрации.'},
  {key:'tidal',category:'poster',name:'Tidal',title:'Постер Tidal',copy:'Плакат о приливах. Каждый срез волны меняет контур синего диска.'},
  {key:'axis',category:'poster',name:'Axis',title:'Постер Axis',copy:'Афиша выставки кинетической скульптуры. Типографика уравновешивает наклон тяжёлых чёрных форм.'}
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
const english={
  nova:['Sputnik','Sputnik logo','A chrome star suspended inside an orbital ring. Rotate it to see the studio lights travel from point to point.'],
  kosmos:['Kosmos','Kosmos interactive website','Explore Saturn in ten chapters. Scroll to change the view, then follow eight planets on the interactive map.'],
  daisy:['Summer!','Summer! festival mascot','Seven inflated petals and a glossy smile. Turn it sideways to see the raised eyes and rounded edges.'],
  helix:['Helix','Helix sculpture','A flexible metal tube tied into a trefoil. Turn it to see the light move over its 184 ridges.'],
  nix:['NIX','NIX permission system','A local prototype for AI agents. Each tool request includes a reason and is checked against project rules.'],
  pulse:['Pulse','Pulse generative identity','Change the wave frequency to explore variations of this radial graphic.'],
  forma:['Forma','Forma architecture studio','A website template for an architecture studio, featuring a residential case study, studio profile and project inquiry.'],
  drift:['Loop','Loop cycling club logo','A ribbon of anodized aluminium twists three times to form a continuous loop.'],
  shift:['Shift','Shift team logo','Three blue strokes are offset in depth. Turn the mark to see the gaps change.'],
  crush:['Crush','Crush jewellery logo','A pink plastic heart with two chrome rings. The reverse side reveals the fittings.'],
  echo:['Echo','Echo robot','A pocket robot with a mint shell and chrome headphones. Tap Echo or stroke the top of its head. Drag the body to rotate.'],
  bloom:['Iris','Iris sculpture','Six petals form a continuous surface around a mirrored sphere.'],
  phase:['Phase Shift','Phase Shift poster','Two offset sets of lines make this electronic music poster vibrate.'],
  tidal:['Tidal','Tidal poster','A study of the tides. Each slice of the wave reshapes the blue disc.'],
  axis:['Axis','Axis poster','An exhibition poster balancing bold typography against tilted kinetic forms.']
};
const sequence=['nova','kosmos','echo','phase','nix','helix','forma','crush','bloom','tidal','drift','daisy','pulse','shift','axis'];
const works=sequence.map(id=>{
  const item=[...signs,...projects].find(w=>w.key===id);
  if(en){
    [item.name,item.title,item.copy]=english[id];
    if(item.sample)item.url+='?lang=en';
    if(id==='kosmos')item.url=item.url.replace('=ru','=en');
  }
  return item;
});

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
    <span class="pulse-word">${lang("Пульс","Pulse")}</span><span class="pulse-num">(${String(n).padStart(2,'0')})</span>`;
}

function art(key) {
  const content = {
    forma: () => `<img src="/assets/forma.webp" alt=""><span class="identity">Forma<sup>®</sup></span>`,
    kosmos: () => '<img src="/assets/kosmos.jpg" alt="">',
    nix: () => '<img loading="lazy" src="/assets/nix.png" alt="">',
    helix: () => '<img src="/assets/helix1.webp" alt="">',
    pulse: () => pulse(),

  };
  return `<span class="cover" aria-hidden="true"><span class="art ${key}">${content[key]()}</span></span>`;
}
gallery.innerHTML = works.map(item=>`
  <article class="card" data-key="${item.key}" data-category="${item.category}">
    <a class="open-project" href="#project/${item.key}" data-project="${item.key}">
      ${item.category==="poster"?`<span class="cover"><span class="art print ${item.key}"><img loading="lazy" src="/assets/${item.key}.svg" alt=""></span></span>`:item.model?`<span class="cover"><span class="art sign ${item.key}"><img src="/assets/${item.key==="helix"?"helix1":item.key}.webp" loading="${item.key==='nova'?'eager':'lazy'}" alt=""></span></span>`:art(item.key)}
      <span class="caption"><strong>${item.title}</strong></span>
    </a>
    <button class="save" data-save="${item.key}">${heartIcon}</button>
  </article>`).join('');
const savedFilter=$('#favorites');
savedFilter.innerHTML=heartIcon;
function updateHearts(){
  $$('[data-save]').forEach(button=>{
    const key=button.dataset.save;
    const label=(saved.has(key)?lang('Убрать из избранного','Unsave'):lang('В избранное','Save'))+' — '+works.find(w=>w.key===key).name;
    button.title=label;
    button.setAttribute('aria-label',label);
    button.setAttribute('aria-pressed',saved.has(key));
  });
  const label=lang('Избранное','Favorites');
  savedFilter.title=label;
  savedFilter.setAttribute('aria-label',label);
}
updateHearts();


function group(value){
  return works.filter(w=> value==='all' || w.category===value || (value==='3d' && w.model) || (value==='saved' && saved.has(w.key)));
}
let filter='all';
gallery.dataset.group=filter;
let revision=0, leaving=false;
async function switchRows(change,initial=false){
  if(leaving)return;
  leaving=!change;
  const token=++revision;
  const animate=async outgoing=>{
    const rows=[...gallery.children].filter(c=>!c.hidden);
    // Full-width cards and list view change the actual row boundaries.
    const tops=rows.map(card=>card.offsetTop);
    const lines=[...new Set(tops)];
    const starts=rows.map(card=>{
      if(!outgoing || !card.getAnimations().length)return {transform:'translateX(0)',opacity:1};
      const style=getComputedStyle(card);
      return {transform:style.transform,opacity:style.opacity};
    });
    const motions=rows.map((card,i)=>{
      card.getAnimations().forEach(a=>a.cancel());
      card.classList.remove('waiting','appearing');
      const row=lines.indexOf(tops[i]);
      const side=(row%2?-1:1)*(outgoing?1:-1);
      const frames=[starts[i],{transform:'translateX('+side*100+'vw)',opacity:0}];
      return card.animate(outgoing?frames:frames.reverse(),{duration:initial?850:outgoing?300:490,delay:initial?180+row*90:Math.min(row,5)*48,
        easing:outgoing?'cubic-bezier(.68,0,.8,.42)':'cubic-bezier(.15,.74,.18,1)',fill:'both'});
    });
    await Promise.allSettled(motions.map(a=>a.finished));
    if(!leaving)motions.forEach(a=>a.cancel());
  };
  if(!initial && !reduced.matches)await animate(true);
  if(token!==revision || leaving)return;
  change();
  if(!reduced.matches)await animate(false);
}
function showGroup(value, motion=true){
  filter=value;
  buttons.forEach(b=>b.setAttribute('aria-pressed', b.dataset.filter===value));
  const apply=()=>{
    gallery.dataset.group=value;
    selection=group(value);
    $$('.card').forEach(card=>{card.hidden=!selection.some(w=>w.key===card.dataset.key)});
    $('#no-saved').hidden=selection.length>0;
  };
  if(motion)switchRows(apply);
  else{revision++;apply()}
}
buttons.forEach(button => {
  const value = button.dataset.filter;
  button.onclick = () => {
    if(value!==filter || value==='saved')showGroup(value===filter?'all':value);
  };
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
  if(gallery.className===button.dataset.view)return;
  switchRows(()=>{
    gallery.className=button.dataset.view;
    button.parentElement.classList.toggle('show-list',button.dataset.view==='list');
    $$('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b===button));
    showGroup(filter,false);
  });
});

const demo = $('#demo');
let releaseModel;
function showCase(key) {
  releaseModel?.();
  releaseModel=null;

  current = works.find(w=>w.key===key);
  project.dataset.key=key;
  project.classList.toggle('sculpture', !!current.model);
  closeShare();
  const visit=$('#visit');
  visit.hidden=!current.url;
  if(current.url){
    visit.href=current.url;
    visit.innerHTML=(key==='nix'?lang('Открыть на GitHub','View on GitHub'):current.sample?lang('Открыть шаблон','Open template'):lang('Открыть сайт','Visit website'))+icon('out');
  }
  $('#caseTitle').textContent = current.name;
  $('#description').textContent = current.copy;
  if (current.model) {
    demo.innerHTML=`<div class="model-stage" role="group" tabindex="0" aria-label="${current.name}. ${lang('Поворот мышью или стрелками. Home для сброса.','Drag or use arrows to rotate. Press Home to reset.')}">
        <img hidden draggable="false" alt="${current.title}">
      </div>
      <div class="model-tools">
        <span class="hint" aria-hidden="true">${lang('Потяните, чтобы повернуть','Drag to rotate')}</span>
        <button data-zoom="-0.1" aria-label="${lang('Уменьшить','Zoom out')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
        <input aria-label="${lang('Масштаб','Zoom')}" type="range" min="0.5" max="1.5" step=".01" value="1">
        <button data-zoom="0.1" aria-label="${lang('Увеличить','Zoom in')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
      </div>`;
    releaseModel=createMarkViewer(demo,key);
  } else if (current.shots) {
    demo.innerHTML=`<a class="website" href="${current.url}" target="_blank" rel="noopener" aria-label="${lang('Открыть сайт','Visit website')} ${current.name}"><img width="1584" height="968"></a>`;
    const screen=$('.website img');
    const [asset,label]=current.shots[0];
    screen.src='/assets/'+asset+'.jpg';
    screen.alt=current.name+' — '+(en?'Home':label);
  } else if (key==='nix') {
    demo.innerHTML=`<a class="nix-poster" href="${current.url}" target="_blank" rel="noopener" aria-label="${lang('Открыть NIX на GitHub','View NIX on GitHub')}"><img src="/assets/nix.png" alt="NIX"></a>`;
  } else if (current.sample){
    demo.innerHTML=`<a class="open-project template-preview" href="${current.url}" target="_blank" rel="noopener" aria-label="${current.title}">${art(key)}</a>`;
  } else if(current.category==='poster'){
    demo.innerHTML=`<img class="print-view" src="/assets/${key}.svg" alt="${current.title}">`;
  } else if (key==='pulse') {
    demo.innerHTML = `<div class="cover pulse">${pulse()}</div>
      <label class="demo-tools">${lang('Частота','Frequency')}<input type="range" min="1" max="18" value="5"></label>`;
    $('#demo input').oninput=e=>$('#demo .pulse').innerHTML=pulse(+e.target.value);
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
  copyUrl.textContent=lang('Скопировать ссылку','Copy link');
  $('#email-url').href='mailto:?subject='+encodeURIComponent(data.title)+'&body='+encodeURIComponent(data.url);
  share.setAttribute('aria-expanded','true');
  options.hidden=false;
  copyUrl.focus({preventScroll:true});
};
copyUrl.onclick=async ()=>{
  const url=location.href;
  try{
    await navigator.clipboard.writeText(url);
    copyUrl.textContent=lang('Ссылка скопирована','Link copied');
  }catch{window.prompt(lang('Скопируйте ссылку','Copy link'),url)}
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
  updateLanguageLink();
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
    if(!selection.includes(target))showGroup("all",false);
    updateLanguageLink();
  showCase(target.key);
  }else if(project.open) project.close();
}
window.addEventListener('hashchange',openLocation);
openLocation();
project.addEventListener('close',()=>{

  releaseModel?.();
  releaseModel=null;
  demo.replaceChildren();
  if(location.hash.startsWith('#project/')) history.replaceState(null,'',location.pathname+location.search);
  updateLanguageLink();
});

// SH belongs to the first visit only. The gallery enters on every Works visit.
function enterWorks(){
  leaving=false;
  if(!project.open)switchRows(()=>{},true);
}
enterWorks();
window.addEventListener('pageshow',event=>{
  if(event.persisted)enterWorks();
});
$$('nav a[href="/about/"], nav a[href="/about-en/"]').forEach(link=>{
  link.addEventListener('click',async event=>{
    if(event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey ||
       event.shiftKey || event.altKey || reduced.matches)return;
    event.preventDefault();
    if(leaving)return;
    await switchRows(null);
    location.assign(link.href);
  });
});
