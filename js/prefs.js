document.addEventListener('DOMContentLoaded', ()=>{
  const btnExport = document.getElementById('btnExport');
  const fileImport = document.getElementById('fileImport');
  const backupName = document.getElementById('backupName');
  const prefMsg = document.getElementById('prefMsg');

  const savedName = localStorage.getItem('jm_backup_name') || 'jobmatch-backup.json';
  backupName.value = savedName;

  btnExport.addEventListener('click', ()=>{
    const data = { candidates: JobMatch.getStore() };
    const blob = new Blob([JSON.stringify(data,null,2)], {type: 'application/json'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = backupName.value || 'jobmatch-backup.json';
    a.click();
    URL.revokeObjectURL(a.href);
    prefMsg.textContent = 'Exported.';
    localStorage.setItem('jm_backup_name', backupName.value || 'jobmatch-backup.json');
  });

  fileImport.addEventListener('change', async ()=>{
    const file = fileImport.files[0];
    if (!file) return;
    const txt = await file.text();
    try{
      const json = JSON.parse(txt);
      if (Array.isArray(json.candidates)){
        JobMatch.setStore(json.candidates);
        prefMsg.textContent = 'Import successful.';
      }else{
        alert('Invalid file structure.');
      }
    }catch(e){
      alert('Invalid JSON file.');
    }
  });
});
