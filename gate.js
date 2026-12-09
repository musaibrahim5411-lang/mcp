// Paste the Apps Script web app URL (ends in /exec) between the quotes:
const SCRIPT_URL = "PASTE_YOUR_APPS_SCRIPT_WEB_APP_URL_HERE";
const $ = id => document.getElementById(id);
let blobUrl = null, fname = null;
function msg(t, cls){ $('msg').textContent = t || ''; $('msg').className = 'msg ' + (cls || ''); }
async function call(body){
  if (SCRIPT_URL.indexOf('http') !== 0) throw new Error('Download service not configured yet.');
  const r = await fetch(SCRIPT_URL, {method:'POST', body: JSON.stringify(body)});
  return r.json();
}
$('send').onclick = async () => {
  const name = $('nm').value.trim(), email = $('em').value.trim(), company = $('co').value.trim();
  if (name.length < 2) return msg('Please enter your name.', 'err');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return msg('Please enter a valid email.', 'err');
  if (!$('agree').checked) return msg('Please tick the consent box.', 'err');
  $('send').disabled = true; msg('Sending code...');
  try {
    const r = await call({action:'request', product:PRODUCT, name, email, company});
    if (!r.ok) throw new Error(r.error);
    $('sentTo').textContent = email; $('step1').classList.add('hide'); $('step2').classList.remove('hide');
    msg(''); $('otp').focus();
  } catch(e){ msg(e.message, 'err'); } finally { $('send').disabled = false; }
};
$('back').onclick = () => { $('step2').classList.add('hide'); $('step1').classList.remove('hide'); msg(''); };
$('verify').onclick = async () => {
  const code = $('otp').value.replace(/\D/g,'');
  if (code.length !== 6) return msg('Enter the 6-digit code.', 'err');
  $('verify').disabled = true; msg('Checking...');
  try {
    const r = await call({action:'verify', product:PRODUCT, email:$('em').value.trim(), code});
    if (!r.ok) throw new Error(r.error);
    const bin = atob(r.data), bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    blobUrl = URL.createObjectURL(new Blob([bytes], {type:'application/zip'})); fname = r.filename;
    save(); $('step2').classList.add('hide'); $('step3').classList.remove('hide'); msg('');
  } catch(e){ msg(e.message, 'err'); } finally { $('verify').disabled = false; }
};
function save(){ const a = document.createElement('a'); a.href = blobUrl; a.download = fname; document.body.appendChild(a); a.click(); a.remove(); }
$('again').onclick = e => { e.preventDefault(); if (blobUrl) save(); };
