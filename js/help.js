document.addEventListener('DOMContentLoaded', async ()=>{
  const res = await fetch('data/ui.json');
  const ui = await res.json();
  const md = ui.helpMarkdown || '';
  document.getElementById('helpContent').innerHTML = renderMarkdown(md);
});
function renderMarkdown(md){
  const esc = s=>s.replace(/[&<>]/g,m=>({ '&':'&amp;','<':'&lt;','>':'&gt;' }[m]));
  let html = esc(md);
  html = html.replace(/^### (.*)$/gm,'<h3>$1</h3>');
  html = html.replace(/^## (.*)$/gm,'<h2>$1</h2>');
  html = html.replace(/^# (.*)$/gm,'<h1>$1</h1>');
  html = html.replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>');
  html = html.replace(/\*(.*?)\*/g,'<em>$1</em>');
  html = html.replace(/^- (.*)$/gm,'<li>$1</li>');
  html = html.replace(/(<li>[\s\S]*?<\/li>)/g,'<ul>$1</ul>');
  html = html.replace(/\n{2,}/g,'</p><p>');
  html = '<p>' + html + '</p>';
  return html;
}
