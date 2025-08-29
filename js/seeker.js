// Simple skills dictionary; grows with user entries
const DEFAULT_SKILLS = [
  "javascript","typescript","react","vue","angular","node.js","express",
  "html","css","sass","tailwind","next.js","nuxt","svelte",
  "java","spring","python","django","flask","fastapi",
  "go","rust","c#","dotnet","php","laravel","ruby","rails",
  "sql","postgres","mysql","mongodb","redis","graphql","rest",
  "aws","gcp","azure","docker","kubernetes","terraform","ci/cd",
  "android","ios","flutter","react native","kotlin","swift",
  "qa","cypress","playwright","jest","vitest",
  "ml","pandas","numpy","pytorch","tensorflow","nlp","cv",
  "sales","marketing","seo","sem","excel","sap","service now"
];

document.addEventListener('DOMContentLoaded', () => {
  const applyForm = document.getElementById('applyForm');
  const applyResult = document.getElementById('applyResult');
  const useGeo = document.getElementById('useGeo');
  const manualLoc = document.getElementById('manualLoc');

  const lookupForm = document.getElementById('lookupForm');
  const editForm = document.getElementById('editForm');
  const editResult = document.getElementById('editResult');

  const applySkills = createSkillsWidget({
    chipsEl: document.getElementById('skillsChips'),
    inputEl: document.getElementById('skillsInput'),
    dropdownEl: document.getElementById('skillsDropdown')
  });

  const editSkills = createSkillsWidget({
    chipsEl: document.getElementById('editSkillsChips'),
    inputEl: document.getElementById('editSkillsInput'),
    dropdownEl: document.getElementById('editSkillsDropdown')
  });

  useGeo.addEventListener('change', ()=>{
    manualLoc.classList.toggle('hidden', useGeo.checked);
  });

  applyForm.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const fd = new FormData(applyForm);

    const name = fd.get('name').toString().trim();
    const phone = (fd.get('phone')||'').toString().trim();
    const role = fd.get('role').toString().trim();
    const seniority = fd.get('seniority').toString().trim();
    const skills = applySkills.values();
    const exp = +fd.get('exp');
    const notice = fd.get('notice') ? +fd.get('notice') : 0;
    const currentCtc = fd.get('currentCtc') ? +fd.get('currentCtc') : 0;
    const expectedCtc = +fd.get('ctc');
    const workMode = fd.get('workMode').toString().trim();
    const empType = fd.get('empType').toString().trim();
    const preferredLocations = (fd.get('preferredLocations')||'').toString().split(',').map(s=>s.trim()).filter(Boolean);
    const linkedin = fd.get('linkedin').toString().trim();
    const github = fd.get('github').toString().trim();
    const summary = fd.get('summary').toString().trim();

    let loc = null;
    if (document.getElementById('useGeo').checked){
      try{ loc = await JobMatch.getLocation(); }catch(e){ loc = null; }
    }else{
      const lat = parseFloat(fd.get('lat'));
      const lng = parseFloat(fd.get('lng'));
      if (!isNaN(lat) && !isNaN(lng)) loc = {lat,lng};
    }

    const id = JobMatch.genId();
    const rec = {
      id,
      name,
      role,
      seniority,
      phoneFull: phone,
      phoneMasked: JobMatch.maskPhone(phone),
      skills,
      experienceYears: exp,
      noticeDays: notice,
      currentCTC: currentCtc,
      expectedCTC: expectedCtc,
      workMode,
      employmentType: empType,
      preferredLocations,
      links: { linkedin, github },
      summary,
      location: loc,
      availability: !!fd.get('avail'),
      notes: "",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      statusHistory: []
    };

    const all = JobMatch.getStore();
    all.push(rec);
    JobMatch.setStore(all);

    applyForm.reset();
    applySkills.clear();
    useGeo.checked = true;
    manualLoc.classList.add('hidden');
    applyResult.textContent = `Profile created. Your ID is ${id}. Save this ID to edit later.`;
  });

  let loaded = null;

  lookupForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    const fd = new FormData(lookupForm);
    const id = fd.get('id').toString().trim();
    const last3 = fd.get('last3').toString().trim();
    const all = JobMatch.getStore();
    const rec = all.find(x=>x.id===id);
    if (!rec) { alert('ID not found'); return; }
    if ((rec.phoneFull||'').slice(-3) !== last3){ alert('Verification failed'); return; }
    loaded = rec;

    editForm.classList.remove('hidden');
    editForm.name.value = rec.name || '';
    editForm.phone.value = rec.phoneFull || '';
    editForm.role.value = rec.role || '';
    editForm.seniority.value = rec.seniority || '';
    editSkills.set(rec.skills||[]);
    editForm.exp.value = rec.experienceYears ?? '';
    editForm.notice.value = rec.noticeDays ?? '';
    editForm.currentCtc.value = rec.currentCTC ?? '';
    editForm.ctc.value = rec.expectedCTC ?? '';
    editForm.workMode.value = rec.workMode || '';
    editForm.empType.value = rec.employmentType || '';
    editForm.lat.value = rec.location? rec.location.lat : '';
    editForm.lng.value = rec.location? rec.location.lng : '';
    editForm.preferredLocations.value = (rec.preferredLocations||[]).join(', ');
    editForm.linkedin.value = (rec.links&&rec.links.linkedin) || '';
    editForm.github.value = (rec.links&&rec.links.github) || '';
    editForm.summary.value = rec.summary || '';
    editForm.avail.checked = !!rec.availability;
  });

  editForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    if (!loaded) return;
    const fd = new FormData(editForm);

    loaded.name = fd.get('name').toString().trim() || loaded.name;
    const newPhone = fd.get('phone').toString().trim();
    if (newPhone){ loaded.phoneFull = newPhone; loaded.phoneMasked = JobMatch.maskPhone(newPhone); }

    loaded.role = fd.get('role').toString().trim() || loaded.role;
    loaded.seniority = fd.get('seniority').toString().trim() || loaded.seniority;

    const newSkills = editSkills.values();
    if (newSkills.length) loaded.skills = newSkills;

    const exp = fd.get('exp'); if (exp) loaded.experienceYears = +exp;
    const notice = fd.get('notice'); if (notice !== null) loaded.noticeDays = notice? +notice : 0;
    const currentCtc = fd.get('currentCtc'); if (currentCtc) loaded.currentCTC = +currentCtc;
    const expected = fd.get('ctc'); if (expected) loaded.expectedCTC = +expected;

    loaded.workMode = fd.get('workMode').toString().trim() || loaded.workMode;
    loaded.employmentType = fd.get('empType').toString().trim() || loaded.employmentType;

    const lat = parseFloat(fd.get('lat')); const lng = parseFloat(fd.get('lng'));
    if (!isNaN(lat) && !isNaN(lng)) loaded.location = {lat,lng};

    const prefLocs = (fd.get('preferredLocations')||'').toString().split(',').map(s=>s.trim()).filter(Boolean);
    if (prefLocs.length) loaded.preferredLocations = prefLocs;

    loaded.links = {
      linkedin: fd.get('linkedin').toString().trim(),
      github: fd.get('github').toString().trim()
    };
    loaded.summary = fd.get('summary').toString().trim();

    loaded.availability = !!fd.get('avail');
    loaded.updatedAt = Date.now();

    const all = JobMatch.getStore();
    const idx = all.findIndex(x=>x.id===loaded.id);
    if (idx>=0){ all[idx] = loaded; JobMatch.setStore(all); }
    editResult.textContent = 'Profile updated.';
  });
});

/* ---------- Skills widget ---------- */
function createSkillsWidget({ chipsEl, inputEl, dropdownEl }){
  let selected = [];
  let dict = loadSkillDict();

  function renderChips(){
    chipsEl.innerHTML = selected.map((s,i)=>(
      `<span class="chip">${escapeHtml(s)} <button aria-label="Remove" data-x="${i}">×</button></span>`
    )).join('');
    chipsEl.querySelectorAll('button[data-x]').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        const i = +btn.getAttribute('data-x');
        selected.splice(i,1);
        renderChips();
      });
    });
  }

  function showDropdown(items){
    if (!items.length){ dropdownEl.classList.add('hidden'); dropdownEl.innerHTML=''; return; }
    dropdownEl.innerHTML = items.map(s=>`<div class="dropdown-item" data-s="${escapeAttr(s)}">${escapeHtml(s)}</div>`).join('');
    dropdownEl.classList.remove('hidden');
    dropdownEl.querySelectorAll('.dropdown-item').forEach(it=>{
      it.addEventListener('click', ()=>{
        const val = it.getAttribute('data-s');
        addSkill(val);
        inputEl.value = '';
        dropdownEl.classList.add('hidden');
      });
    });
  }

  function addSkill(val){
    const v = (val||'').trim();
    if (!v) return;
    if (!selected.some(x=>x.toLowerCase()===v.toLowerCase())){
      selected.push(v);
      if (!dict.includes(v.toLowerCase())){
        dict.push(v.toLowerCase());
        saveSkillDict(dict);
      }
      renderChips();
    }
  }

  inputEl.addEventListener('input', ()=>{
    const q = inputEl.value.toLowerCase().trim();
    if (!q){ showDropdown([]); return; }
    const candidates = dict
      .filter(s=>s.includes(q))
      .map(s=>titleCase(s))
      .filter(s=>!selected.map(x=>x.toLowerCase()).includes(s.toLowerCase()))
      .slice(0,20);
    showDropdown(candidates);
  });

  inputEl.addEventListener('keydown', (e)=>{
    if (e.key==='Enter'){
      e.preventDefault();
      const v = inputEl.value.trim();
      if (v) addSkill(v);
      inputEl.value = '';
      showDropdown([]);
    }else if (e.key==='Backspace' && !inputEl.value && selected.length){
      selected.pop(); renderChips();
    }
  });

  document.addEventListener('click', (e)=>{
    if (!dropdownEl.contains(e.target) && e.target!==inputEl){
      dropdownEl.classList.add('hidden');
    }
  });

  function values(){ return selected.slice(); }
  function set(arr){ selected = (arr||[]).slice(); renderChips(); }
  function clear(){ selected = []; renderChips(); }

  renderChips();
  return { values, set, clear };
}

function loadSkillDict(){
  const ls = localStorage.getItem('jm_skill_dict');
  if (ls){
    try{ const a = JSON.parse(ls); if (Array.isArray(a)) return a; }catch{}
  }
  return DEFAULT_SKILLS.slice();
}
function saveSkillDict(a){
  try{ localStorage.setItem('jm_skill_dict', JSON.stringify(a)); }catch{}
}

function titleCase(s){ return s.replace(/\b\w/g, c=>c.toUpperCase()); }
function escapeHtml(s){ return (s||'').replace(/[&<>"]/g, m=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[m])); }
function escapeAttr(s){ return (s||'').replace(/"/g,'&quot;'); }
