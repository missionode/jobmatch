document.addEventListener('DOMContentLoaded', () => {
  const list = document.getElementById('list');
  const btnLocate = document.getElementById('btnLocate');
  const locStatus = document.getElementById('locStatus');
  const radius = document.getElementById('radius');
  const fSkills = document.getElementById('fSkills');
  const fMinExp = document.getElementById('fMinExp');
  const fMaxExp = document.getElementById('fMaxExp');
  const fMinCTC = document.getElementById('fMinCTC');
  const fMaxCTC = document.getElementById('fMaxCTC');
  const fAvail = document.getElementById('fAvail');

  let myLoc = null;

  function render(){
    const all = JobMatch.getStore();
    let rows = all.slice();
    if (myLoc){
      rows.forEach(c=>c._dist = (c.location? JobMatch.haversineKm(myLoc.lat, myLoc.lng, c.location.lat, c.location.lng): Infinity));
      rows = rows.filter(c => c._dist <= (+radius.value||25));
      rows.sort((a,b)=>(a._dist??999)-(b._dist??999));
    }
    const skillTokens = fSkills.value.toLowerCase().split(',').map(s=>s.trim()).filter(Boolean);
    if (skillTokens.length){
      rows = rows.filter(c=>{
        const pool = (c.skills||[]).map(s=>s.toLowerCase());
        return skillTokens.every(t=>pool.some(s=>s.includes(t)));
      });
    }
    const exmin = fMinExp.value? +fMinExp.value : -Infinity;
    const exmax = fMaxExp.value? +fMaxExp.value : Infinity;
    rows = rows.filter(c => (c.experienceYears??0) >= exmin && (c.experienceYears??0) <= exmax);
    const cmin = fMinCTC.value? +fMinCTC.value : -Infinity;
    const cmax = fMaxCTC.value? +fMaxCTC.value : Infinity;
    rows = rows.filter(c => (c.expectedCTC??0) >= cmin && (c.expectedCTC??0) <= cmax);
    if (fAvail.checked) rows = rows.filter(c => !!c.availability);

    list.innerHTML = rows.map(c=>card(c)).join('') || emptyState();
    bindCardActions(rows);
  }

  function emptyState(){
    return `<div class="card text-slate-600">No matching candidates. Adjust filters or radius.</div>`;
  }

  function card(c){
    const avatar = `https://picsum.photos/seed/${encodeURIComponent(c.id)}/96/96`;
    const dist = (c._dist!=null && isFinite(c._dist)) ? `${c._dist.toFixed(1)} km` : '–';
    return `
    <div class="card grid md:grid-cols-[auto_1fr_auto] gap-4 items-center">
      <img src="${avatar}" alt="" class="rounded-xl w-24 h-24 object-cover">
      <div class="min-w-0">
        <div class="flex items-center gap-2 flex-wrap">
          <h3 class="font-semibold text-lg truncate">${c.name}</h3>
          <span class="text-xs px-2 py-0.5 rounded-full ${c.availability?'bg-emerald-100 text-emerald-700':'bg-slate-200 text-slate-700'}">${c.availability?'Available':'Not available'}</span>
          <span class="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">${dist}</span>
        </div>
        <div class="text-sm text-slate-600 mt-1">Skills: ${(c.skills||[]).join(', ')}</div>
        <div class="text-sm text-slate-600 mt-0.5">Exp: ${c.experienceYears} yrs • Expected CTC: ₹${c.expectedCTC}</div>
        <div class="text-sm text-slate-600 mt-0.5">Phone: <span class="font-mono">${JobMatch.maskPhone(c.phoneFull)}</span></div>
      </div>
      <div class="justify-self-end grid gap-2">
        <button class="btn" data-contact="${c.id}">Request contact</button>
      </div>
    </div>`;
  }

  async function locate(){
    try{
      locStatus.textContent = 'Locating…';
      myLoc = await JobMatch.getLocation();
      locStatus.textContent = `Your location set`;
      render();
    }catch(e){
      locStatus.textContent = 'Location unavailable';
      myLoc = null;
      render();
    }
  }

  btnLocate.addEventListener('click', locate);
  [radius, fSkills, fMinExp, fMaxExp, fMinCTC, fMaxCTC, fAvail].forEach(el=>el.addEventListener('input', render));

  function bindCardActions(rows){
    document.querySelectorAll('[data-contact]').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        const id = btn.getAttribute('data-contact');
        const cand = rows.find(x=>x.id===id);
        openModal(cand);
      });
    });
  }

  const modal = document.getElementById('contactModal');
  const mName = document.getElementById('mName');
  const mPhone = document.getElementById('mPhone');
  const mStatus = document.getElementById('mStatus');
  const mCancel = document.getElementById('mCancel');
  const mSave = document.getElementById('mSave');
  let current = null;

  function openModal(c){
    current = c;
    mName.textContent = c.name;
    mPhone.textContent = c.phoneFull;
    mStatus.value = '';
    modal.classList.remove('hidden');
  }
  function closeModal(){
    modal.classList.add('hidden');
    current = null;
  }
  mCancel.addEventListener('click', closeModal);
  mSave.addEventListener('click', ()=>{
    if (!current) return;
    const val = mStatus.value;
    if (!val) { alert('Please select a status'); return; }
    const all = JobMatch.getStore();
    const idx = all.findIndex(x=>x.id===current.id);
    if (idx>=0){
      JobMatch.saveStatus(all[idx], val);
      JobMatch.setStore(all);
      render();
    }
    closeModal();
  });

  render();
  locate();
});
