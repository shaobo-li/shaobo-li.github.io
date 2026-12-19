"use strict";
const cards=[...document.querySelectorAll('.gallery article')];
const filters=[...document.querySelectorAll('.filters button')];
const views=[...document.querySelectorAll('.views button')];
const dialogs=[...document.querySelectorAll('dialog')];
function urlFor(key) {
  try {
    const url = new URL(window.appLinks?.[key]);
    if(url.protocol === 'https:' && !url.username && !url.password) return url.href;
  } catch {}
  return '';
}
function appAnchor(url, name) {
  const a = document.createElement('a');
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.setAttribute('aria-label','Open '+name+' app in a new tab');
  return a;
}

function press(set, chosen) {
  set.forEach(b=>b.setAttribute('aria-pressed',String(b === chosen)));
}
filters.forEach((btn, index)=>btn.addEventListener('click',()=>{
  press(filters,btn);
  cards.forEach(el=>{el.hidden=Boolean(index && !el.dataset.methods.split('|').includes(btn.textContent))});
  const n=cards.filter(el=>!el.hidden).length;
  document.querySelector('.status').textContent=index ? n+' of 8 projects · '+btn.textContent : 'Showing all 8 projects';
}));
views.forEach((btn,i)=>btn.addEventListener('click',()=>{
  press(views,btn);
  document.querySelector('.gallery').classList.toggle('list',i===1);
}));

for (const card of cards) {
  const id=card.dataset.key;
  const title=card.querySelector('h2').textContent;
  const url=urlFor(id);
  if (!url) continue;
  const panel=document.getElementById(id);
  const action=appAnchor(url,title);
  action.className='try-app';
  action.textContent='Try it';
  action.setAttribute('aria-label','Try it — '+title+' (opens in a new tab)');
  panel.querySelector('.story').append(action);
  panel.querySelectorAll('.product img').forEach(img=>{
    const link=appAnchor(url,title);
    img.replaceWith(link);
    link.append(img);
  });
}

function openWindow(panel){
  if(!panel || panel.open)return;
  dialogs.filter(d=>d.open).forEach(d=>d.close());
  panel.showModal();
  panel.scrollTop=0;
}
function openFromAddress(){
  const target=dialogs.find(d=>d.id===location.hash.slice(1));
  if(target)openWindow(target);
  else dialogs.filter(d=>d.open).forEach(d=>d.close());
}
document.querySelectorAll('[data-open]').forEach(button=>{
  button.addEventListener('click',()=>{
    const panel=document.getElementById(button.dataset.open);
    if(panel.id!=='about'){
      try{history.pushState({project:panel.id},'', '#'+panel.id)}catch{}
    }
    openWindow(panel);
  });
});
dialogs.forEach(panel=>{
  panel.querySelector('.close').onclick=()=>panel.close();
  panel.addEventListener('click',e=>{
    if(e.target!==panel)return;
    const box=panel.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)panel.close();
  });
  panel.addEventListener('close',()=>{
    if(!panel.open && location.hash==='#'+panel.id){
      if(history.state?.project===panel.id)history.back();
      else history.replaceState(null,'',location.pathname+location.search);
    }
  });
});
window.addEventListener('popstate',openFromAddress);
window.addEventListener('hashchange',openFromAddress);
openFromAddress();
