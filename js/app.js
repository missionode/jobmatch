async function loadUI() {
  const res = await fetch('data/ui.json');
  const ui = await res.json();
  document.querySelectorAll('[data-bind]').forEach(el=>{
    const key = el.getAttribute('data-bind');
    if (ui[key]) el.textContent = ui[key];
  });
  await injectLogo('#logo-mark', 'assets/logoipsum-396.svg');
  await injectLogo('#logo-name', 'assets/logoipsum-395.svg');
}
async function injectLogo(selector, path){
  const host = document.querySelector(selector);
  if (!host) return;
  const r = await fetch(path);
  const svg = await r.text();
  host.innerHTML = svg;
}
function getStore(){ return JSON.parse(localStorage.getItem('jm_candidates')||'[]'); }
function setStore(arr){ localStorage.setItem('jm_candidates', JSON.stringify(arr)); }
function genId(){ return 'CAND-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2,6).toUpperCase(); }
function maskPhone(p){
  const s = (p||'').replace(/\D/g,'');
  if (s.length < 5) return '***';
  return s.slice(0,2) + '*****' + s.slice(-3);
}
function haversineKm(a,b,c,d){
  const toRad = x => x * Math.PI/180;
  const R=6371, dLat=toRad(c-a), dLng=toRad(d-b);
  const A = Math.sin(dLat/2)**2 + Math.cos(toRad(a))*Math.cos(toRad(c))*Math.sin(dLng/2)**2;
  return R*2*Math.atan2(Math.sqrt(A), Math.sqrt(1-A));
}
function getLocation(){
  return new Promise((resolve,reject)=>{
    if(!navigator.geolocation) return reject(new Error('Geolocation unsupported'));
    navigator.geolocation.getCurrentPosition(p=>resolve({lat:p.coords.latitude,lng:p.coords.longitude}), reject, {enableHighAccuracy:true, timeout:10000});
  });
}
function saveStatus(candidate, status){
  candidate.statusHistory = candidate.statusHistory || [];
  candidate.statusHistory.push({ status, ts: Date.now() });
  if (status === 'Placed') candidate.availability = false;
}
document.addEventListener('DOMContentLoaded', loadUI);
window.JobMatch = { getStore, setStore, genId, maskPhone, haversineKm, getLocation, saveStatus };
