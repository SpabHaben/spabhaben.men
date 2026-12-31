'use strict';
const en=new URLSearchParams(location.search).get('lang')==='en';
const $=selector=>document.querySelector(selector);
const north=document.body.classList.contains('north');
const pick=(ru,eng)=>en?eng:ru;
if(en){
  const words={
    'Проект':'Project','Бюро':'Studio','Обсудить проект ↗':'Discuss a project ↗','Дом вокруг света':'A house built around light',
    'Почти глухой фасад встречает улицу. За входной дверью дом раскрывается в сад, а свет из внутреннего двора попадает даже в дальние комнаты.':'A quiet wall faces the street. Beyond the door, the house opens onto the garden. Light from a courtyard reaches even the rooms at the back.',
    'Площадь':'Floor area','246 м²':'246 m²','Место':'Location','Алгарве, Португалия':'Algarve, Portugal','Материалы':'Materials','Бетон, дуб, известняк':'Concrete, oak, limestone',
    'Проектируем дома и интерьеры вместе. На первом выезде смотрим, где дом получит утреннее солнце и как соседи увидят участок со своей террасы.':'We design the house and its interiors together. On the first site visit we trace the morning light and check the view from the neighbours’ terrace.',
    'Концепция':'Concept','Сравниваем варианты посадки дома, собираем план и показываем объём в трёхмерной модели.':'We compare locations, draw the plan and show the design in a 3D model.',
    'Рабочий проект':'Technical design','Выпускаем чертежи, узлы и спецификации. Согласуем инженерные сети с планировкой.':'We prepare construction drawings, details and specifications, coordinating utilities with the layout.',
    'Авторский надзор':'Site supervision','Выезжаем на стройку, проверяем образцы материалов и сверяем результат с чертежами.':'We visit the site, inspect materials and compare the build with the drawings.',
    'Расскажите о доме':'Tell us about your home','Задача':'Project','Частный дом':'House','Интерьер':'Interior','Реконструкция':'Renovation','Площадь, м²':'Floor area, m²',
    'СЕВЕР':'NORTH','Маршрут':'Route','Подготовка':'Packing','Выбрать дату ↗':'Choose dates ↗','За линию':'Beyond the','фьорда':'fjord',
    'Три дня на тропе':'Three days on the trail','От рыбацкой бухты до озёр на плато. Ночуем в домиках, днём идём налегке.':'From a fishing cove to the plateau lakes. Sleep in cabins and walk with a light pack.',
    'День 1':'Day 1','День 2':'Day 2','День 3':'Day 3','Проверить рюкзак':'Pack your bag','Отметьте вещи, которые уже собрали.':'Tick off the items you have packed.',
    'Ботинки с цепкой подошвой':'Hiking boots','Мембранная куртка':'Waterproof shell','Тёплый слой и перчатки':'Warm layer and gloves','Бутылка для воды':'Water bottle','Налобный фонарь':'Headlamp',
    'Поехать с нами':'Join us','Заезд':'Departure','Участники':'Group size','Включены две ночи в домиках, трансфер и работа гида. Перелёт оплачивается отдельно.':'Includes two nights in cabins, transfers and a guide. Flights are extra.',
    'Демонстрационная форма. Можно подготовить и скачать заявку. Данные останутся в браузере.':'Demo form. Prepare and download your inquiry. Your details stay in this browser.',
    'Имя':'Name','Электронная почта':'Email','Комментарий':'Comments','Подготовить заявку ↗':'Prepare inquiry ↗','← Портфолио SH':'← SH portfolio',
    'Далее':'Continue','Назад':'Previous','Вперёд':'Next'
  };
  document.documentElement.lang='en';
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  while(walker.nextNode()){
    const n=walker.currentNode, word=n.data.trim();
    if(words[word])n.data=n.data.replace(word,words[word]);
  }
  for(const node of document.querySelectorAll('[aria-label]'))node.ariaLabel=words[node.ariaLabel];
  if(north)$('header p').textContent='Lofoten, Norway / 3 days / 26 km';
  $('#lang').href=location.pathname;
  $('#lang').textContent='RU';
  $('#back').href='en.html'+$('#back').hash;
}
const form=$('form');
if(north){
  const days=[
    [6,180,'Берег фьорда','Fjord shore','Выходим из бухты, обходим мыс и останавливаемся у старой пристани.','Leave the cove, round the headland and stop at the old pier.'],
    [12,760,'Горный перевал','Mountain pass','Поднимаемся на седловину между двумя вершинами. С гребня видны обе стороны острова.','Climb the saddle between two peaks and see both sides of the island from the ridge.'],
    [8,340,'Долина озёр','Valley of lakes','Идём вдоль озёр на плато и спускаемся к рыбацкой деревне.','Follow the plateau lakes before heading down to the fishing village.']
  ];
  const tabs=[...document.querySelectorAll('.tabs button')];
  function day(i){
    tabs.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
    const data=days[i];
    $('#spot').textContent=data[en?3:2];
    $('#distance').textContent=data[0]+pick(' КМ  /  НАБОР ',' KM  /  ASCENT ')+data[1]+pick(' М',' M');
    $('#routeText').textContent=data[en?5:4];
    let path='M0 148';
    for(let x=1;x<=500;x++){
      const y=145-Math.sin(x*Math.PI/500)*(data[1]*.134+17*Math.sin(x*.038+i)+5*Math.cos(x*.17)+8);
      path+=' L'+x+' '+y.toFixed(1);
    }
    $('#track').setAttribute('d',path);
    $('#land').setAttribute('d',path+'V170H0Z');
  }
  tabs.forEach((b,i)=>b.onclick=()=>day(i));day(0);
  $('.checks').onchange=()=>$('progress').value=document.querySelectorAll('.checks :checked').length;
  function cost(){$('#total').textContent=(form.elements.people.value*690).toLocaleString(en?'en':'ru')+' €'}
  form.elements.people.onchange=cost;cost();
}else{
  const pictures=['interior.jpg','forma.webp','plan.svg'];
  let slide=0;
  function move(delta){
    slide=(slide+delta+pictures.length)%pictures.length;
    $('#slide').src='assets/'+pictures[slide];
    $('#slide').classList.toggle('plan',slide===2);
    $('#caption').textContent='0'+(slide+1)+' / 03';
  }
  $('#prev').onclick=()=>move(-1);
  $('#next').onclick=()=>move(1);
}
const output=$('output');
let download;
form.oninput=()=>{output.hidden=true};
form.onsubmit=e=>{
  e.preventDefault();
  const lines=[document.title];
  for(const label of form.querySelectorAll('label')){
    const field=label.querySelector('input,textarea,select');
    if(field.value.trim())lines.push(label.firstChild.textContent+' — '+field.value.trim());
  }
  if(north)lines.push($('#total').textContent);
  output.textContent=lines.join('\n');
  if(download)URL.revokeObjectURL(download);
  download=URL.createObjectURL(new Blob([output.textContent],{type:'text/plain;charset=utf-8'}));
  const link=document.createElement('a');
  link.href=download;link.download=document.body.className+'.txt';
  link.textContent=pick('Скачать заявку','Download inquiry');
  output.append(link);output.hidden=false;output.scrollIntoView({block:'nearest'});
};
