import { DATES, PETS, TASKS, emptyState, parseState, setTask, badges, champion, defaultDate, localDate } from './model.js?v=5';

const STORAGE_KEY = 'tynes-pet-patrol-2026-v1';
const main = document.querySelector('main');
let state = emptyState();
let storageError = '';
let selectedDate = defaultDate();
let installPrompt;
let registration;
let offlineReady = false;
let toastTimer;
try { state = parseState(localStorage.getItem(STORAGE_KEY)); }
catch { storageError = 'Saved progress could not be read. Existing data has been kept. Please use the original browser or contact Bruce before recording more tasks.'; }

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const dateObject = date => new Date(`${date}T12:00:00+11:00`);
const dayName = date => new Intl.DateTimeFormat('en-AU', { weekday: 'short', timeZone: 'Australia/Melbourne' }).format(dateObject(date));
const longDate = date => new Intl.DateTimeFormat('en-AU', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Australia/Melbourne' }).format(dateObject(date));
const time = at => new Intl.DateTimeFormat('en-AU', { hour: 'numeric', minute: '2-digit', timeZone: 'Australia/Melbourne' }).format(new Date(at));
const moment = at => new Intl.DateTimeFormat('en-AU', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Australia/Melbourne' }).format(new Date(at));
const route = () => ['today', 'pets', 'guide', 'badges'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'today';
function save(next) {
  if (storageError) { toast('Progress cannot be saved. Please check the warning.'); return false; }
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); state = next; return true; }
  catch { toast('Could not save. This change was not recorded. Check browser storage.'); return false; }
}
function toast(message) {
  const el = document.querySelector('#toast');
  el.textContent = message; el.classList.add('show'); clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 4500);
}
function photo(file, alt, cls = '') {
  return `<button class="photo-button" data-photo="${esc(file)}" data-caption="${esc(alt)}" aria-label="Enlarge photo: ${esc(alt)}"><img class="${cls}" src="./assets/${esc(file)}?v=5" alt="${esc(alt)}" loading="lazy"></button>`;
}
function badgeRow(date) {
  const earned = badges(state, date);
  return `<div class="badge-row" aria-label="Badges for ${esc(longDate(date))}">${[
    ['breakfast', '🌅', 'Breakfast Club'], ['dinner', '🍽️', 'Dinner Service'], ['daily', '🐾', 'Daily Pet Patrol']
  ].map(([key, icon, label]) => `<div class="badge-mini ${earned[key] ? 'earned' : ''}" aria-label="${label}: ${earned[key] ? 'earned' : 'not yet earned'}"><span aria-hidden="true">${icon}</span>${label}${earned[key] ? ' ✓' : ''}</div>`).join('')}</div>`;
}
function taskRow(task) {
  const at = state.days[selectedDate]?.tasks?.[task.id];
  return `<label class="task ${at ? 'done' : ''} ${task.essential ? 'essential' : ''}"><input type="checkbox" data-task="${task.id}" ${at ? 'checked' : ''} ${storageError ? 'disabled' : ''}><span class="copy"><strong>${esc(task.title)}</strong><small>${esc(task.detail)}</small>${at ? `<span class="time">✓ Recorded ${esc(moment(at))}</span>` : ''}</span></label>`;
}
function session(group, icon, name, subtitle) {
  return `<section class="session" aria-label="${name}"><header class="session-head"><span aria-hidden="true">${icon}</span><div><h2>${name}</h2><small>${subtitle}</small></div></header>${TASKS.filter(t => t.group === group).map(taskRow).join('')}</section>`;
}
function today() {
  const count = TASKS.filter(t => state.days[selectedDate]?.tasks?.[t.id]).length;
  const startNote = localDate() < DATES[0] ? '<p class="footnote">Getting ready? The first care day is Thursday 24 December. Leave the ticks clear until each job is actually done.</p>' : '';
  return `<section class="hero"><div><div class="eyebrow">Your Christmas mission</div><h1>Three pets.<br>One excellent <span>Tyne.</span></h1><p>A little care, a few cuddles, and absolutely no indoor poop patrol.</p></div><div class="hero-crew" aria-hidden="true">${PETS.map(p => `<img src="./assets/${p.image}?v=5" alt="">`).join('')}</div></section>
  ${startNote}<div class="days" role="group" aria-label="Choose care day">${DATES.map(d => `<button class="day" data-date="${d}" aria-label="${longDate(d)}${badges(state,d).daily ? ', daily badge earned' : ''}" aria-pressed="${d === selectedDate}"><small>${dayName(d)}</small><strong>${d.slice(-2)}</strong><small>${d === '2026-12-25' ? 'Christmas' : 'December'}</small>${badges(state,d).daily ? '<span class="dot"></span>' : ''}</button>`).join('')}</div>
  <aside class="notice"><span aria-hidden="true">🚪</span><div><strong>Watch the doors. The Void is lurking.</strong>Malcolm stays inside or uses his cat run only. <a href="#pets">Meet the escape artist →</a></div></aside>
  <section class="progress-card"><div class="progress-line"><div><div class="eyebrow" style="margin-bottom:5px">${esc(longDate(selectedDate))}</div><h2>${count === TASKS.length ? 'All pets sorted. Nice one, Tyne!' : 'Today’s little acts of care'}</h2></div><strong id="count">${count}/${TASKS.length}</strong></div><progress max="${TASKS.length}" value="${count}" aria-label="Daily tasks completed">${count}/${TASKS.length}</progress>${badgeRow(selectedDate)}</section>
  <div class="session-grid">${session('morning', '☀', 'Good morning, crew', 'Cats eat at 8 am · Monte’s morning feed & toilet trip')}${session('evening', '☾', 'Dinner & done', 'Dinner at 6 pm · Monte outside afterwards')}</div>
  <div class="daytime">${session('daytime', '🐈', 'Muji’s comings & goings', 'As often as she wants · Keep Malcolm inside')}</div>
  <div class="two-col" style="margin-top:18px"><section class="card"><h2 style="font-size:1.25rem">Where’s the Lap Invader?</h2><p class="muted" style="margin-top:8px">Last recorded location—not live tracking.</p><div class="location-buttons"><button class="pill-button" data-location="inside" aria-pressed="${state.muji.status === 'inside'}">⌂ Inside</button><button class="pill-button" data-location="outside" aria-pressed="${state.muji.status === 'outside'}">☀ Outside</button></div><p class="muted">${state.muji.at ? `Marked ${esc(state.muji.status)} · ${esc(moment(state.muji.at))}` : 'No location recorded yet.'}</p></section>
  <section class="card"><label for="daily-note" class="note-label">A note for the day</label><textarea id="daily-note" maxlength="4000" placeholder="Anything worth remembering?" ${storageError ? 'disabled' : ''}>${esc(state.days[selectedDate]?.note || '')}</textarea><p class="save-hint" id="note-status">Saved on this phone as you type.</p></section></div>`;
}
function pets() {
  return `<div class="eyebrow">Know your housemates</div><h1>Meet the crew.</h1><p class="muted" style="margin-top:14px">Three very different personalities. Tap any photo for a closer look.</p><div class="pet-grid">${PETS.map(p => `<article class="pet-card" data-pet="${p.id}">${photo(p.image,p.name+' — '+p.type,'pet-cover')}<div class="pet-info"><div class="eyebrow" style="margin-bottom:6px">${esc(p.type)}</div><h2>${p.name}</h2><div class="nickname">“${p.nickname}”</div><p>${esc(p.personality)}</p><dl><dt>Outside</dt><dd>${esc(p.outside)}</dd>${p.sleep ? `<dt>Bedtime</dt><dd>${esc(p.sleep)}</dd>` : ''}<dt>Breakfast</dt><dd>${esc(p.breakfast)}</dd><dt>Dinner</dt><dd>${esc(p.dinner)}</dd><dt>Bowl & feeding spot</dt><dd>${esc(p.bowlText)}</dd></dl>${photo(p.bowl,p.name+'’s bowl — '+p.bowlText,'bowl')}${p.escape ? `<aside class="notice"><div><strong>If the Void escapes</strong>${esc(p.escape)}</div></aside>` : ''}</div></article>`).join('')}</div>`;
}
function guide() {
  const contacts = [['bruce','Call Bruce'], ['backup','Backup contact'], ['vet','Call the vet']].filter(([key]) => state.contacts[key]);
  return `<div class="eyebrow">The practical bits</div><h1>The care guide.</h1><p class="muted" style="margin-top:14px">Meals, bowls, escape plans, and a little help when you need it.</p>
  <div class="food-grid"><article class="card">${photo('dog-food.jpg','Monte’s dog food tins on the shelf')}<div><h3>Monte’s menu</h3><p>½ a big can in the morning. ½ a can at 6 pm. His blue spiral bowl is near the back door.</p><p>Daytime snacks: corners of toast, as noted in Bruce’s checklist.</p></div></article><article class="card">${photo('churus.jpg','Churu tubes and cat biscuits in their containers')}<div><h3>Dinner for the cats</h3><p>At 6 pm: biscuits with one tube of Churu squeezed on top, for each cat.</p><p>At 8 am: one sachet each from the purple box above their bowls.</p></div></article><article class="card">${photo('eating-table.jpg','The cats’ feeding places: Muji on the white stool, Malcolm on the floor')}<div><h3>Everyone has a place</h3><p>Muji eats on the white stool, using the blue-rimmed floral plate. Malcolm eats on the floor in the white patterned bowl.</p></div></article></div>
  <section class="card guide-note"><h2>Door duty</h2><p style="margin-top:12px"><strong>Monte:</strong> outside in the morning and after dinner for a toilet break. His bed is in the upstairs walk-in robe.</p><p><strong>Muji:</strong> allowed out through the doors as often as she wants. Use her location buttons to record when you see her go out or come in.</p><p><strong>Malcolm:</strong> inside or in his cat run only. Access is through the downstairs bedroom cupboard. He will loiter at doors trying to sneak out.</p><aside class="notice" style="margin-top:16px"><div><strong>If Malcolm escapes</strong>Don’t panic—he usually returns when hungry. Open the door and shake his biscuit barrel to draw him in.</div></aside></section>
  <section class="card guide-note"><h2>Cats at bedtime</h2><p style="margin-top:12px">Muji and Malcolm sleep wherever they want. Try to keep them separated where possible—they don’t play nicely together.</p></section><div class="help-grid"><section class="card"><h2>Need a hand?</h2>${contacts.length ? `<div class="contacts">${contacts.map(([key,label]) => `<a class="plain-button primary" href="tel:${esc(state.contacts[key].replace(/[^+\d]/g,''))}">${label}</a>`).join('')}</div>` : '<p class="muted" style="margin-top:12px">Bruce can add contact numbers below before handing over this phone.</p>'}<details style="margin-top:16px"><summary>Add or change contact numbers</summary><p class="footnote">These numbers stay on this browser only. Add them on Tyne’s phone too.</p><form id="contacts-form" class="contact-fields">${[['bruce','Bruce'],['backup','Backup contact'],['vet','Vet']].map(([key,label])=>`<label>${label}<input type="tel" name="${key}" value="${esc(state.contacts[key] || '')}" autocomplete="off" maxlength="40" placeholder="Phone number"></label>`).join('')}<button class="plain-button primary" type="submit">Save contacts on this phone</button></form></details></section>
  <section class="card"><h2>Bruce’s original checklist</h2><p class="muted" style="margin-top:12px">The handwritten guide, ready if you want to double-check something.</p><div style="margin-top:14px">${photo('instructions.jpg','Bruce’s original handwritten pet-care checklist','bowl')}</div><p class="footnote">Biscuit portions, care start/finish times and any other house jobs haven’t been specified. Check with Bruce if unsure.</p></section></div>
  <section class="card install-box"><details open><summary>Save Pet Patrol to your phone</summary><button class="plain-button primary" data-install ${installPrompt ? '' : 'hidden'}>Install Pet Patrol</button><ol><li>Open this site in <strong>Chrome on Android</strong> or <strong>Safari on iPhone</strong>.</li><li>Android: tap the browser menu → <strong>Add to Home screen</strong> or <strong>Install app</strong>.<br>iPhone: tap Share → <strong>Add to Home Screen</strong>.</li><li>Open the app once online and check the message below says it’s ready offline.</li></ol><p>Ticks, notes, badges and contact numbers stay in this browser on this phone. They don’t sync with Bruce’s phone. Clearing browser data will remove saved progress.</p></details></section>`;
}
function badgePage() {
  const complete = DATES.filter(date => badges(state,date).daily).length;
  return `<div class="eyebrow">A little recognition</div><h1>Good care.<br>Well earned.</h1><p class="muted" style="margin-top:14px">Two feeding-session badges and one daily badge. Every day is a fresh patrol.</p><section class="champion ${champion(state) ? 'earned' : ''}"><div class="trophy" aria-hidden="true">🏆</div><h2>Christmas Care Champion</h2><p>${champion(state) ? 'Five days. Three happy pets. One excellent Tyne.' : `${complete} of 5 daily badges earned. Complete all five days to unlock.`}</p></section><section class="badge-board">${DATES.map(date=>`<article class="card badge-day"><div><h3>${dayName(date)} ${date.slice(-2)} Dec</h3><a href="#today" data-show-date="${date}" class="muted">View checklist →</a></div>${badgeRow(date)}</article>`).join('')}</section><section class="card" style="margin-top:20px"><h2>How badges work</h2><p class="muted" style="margin-top:12px"><strong>Breakfast Club:</strong> all three breakfast feeds completed.<br><strong>Dinner Service:</strong> all three dinner feeds completed.<br><strong>Daily Pet Patrol:</strong> all meals, water checks, Monte’s toilet breaks and Muji’s outdoor opportunity completed.</p><p class="footnote">Badges follow the ticks. Untick a task and its badge locks again. Repeat taps never earn extra rewards. Only tick a job after it’s done.</p></section>`;
}
function footer() {
  return `<div class="statusbar"><span id="offline-status">${offlineReady ? '● Ready offline · photos included' : navigator.onLine ? '○ Preparing offline access…' : '○ Offline · offline setup not yet confirmed'}</span><span>Saved on this phone · no account needed</span></div><div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button class="plain-button" data-export>Save a progress backup</button><button class="plain-button primary" data-update ${registration?.waiting ? '' : 'hidden'}>New version ready · update</button></div>`;
}
function render({ focusMain = false } = {}) {
  const page = route();
  main.innerHTML = (storageError ? `<div class="storage-warning" role="alert">${esc(storageError)}</div>` : '') + ({today,pets,guide,badges:badgePage}[page]()) + footer();
  document.querySelectorAll('[data-nav]').forEach(el => el.setAttribute('aria-current', el.dataset.nav === page ? 'page' : 'false'));
  document.title = `${{today:'Daily patrol',pets:'The crew',guide:'Care guide',badges:'Badges'}[page]} · Tyne’s Pet Patrol`;
  if (focusMain) { main.focus({preventScroll:true}); window.scrollTo(0,0); }
}
function restoreFocus(selector) { document.querySelector(selector)?.focus({preventScroll:true}); }
main.addEventListener('change', event => {
  const input = event.target.closest('[data-task]');
  if (!input) return;
  const before = badges(state,selectedDate);
  const wasChampion = champion(state);
  if (!save(setTask(state,selectedDate,input.dataset.task,input.checked))) { input.checked = !input.checked; return; }
  const after = badges(state,selectedDate);
  const checked = input.checked;
  render(); restoreFocus(`[data-task="${input.dataset.task}"]`);
  if (!wasChampion && champion(state)) toast('🏆 Christmas Care Champion. Nice one, Tyne!');
  else if (!before.daily && after.daily) toast('🐾 Daily Pet Patrol badge earned! All pets sorted.');
  else if (!before.breakfast && after.breakfast) toast('🌅 Breakfast Club badge earned!');
  else if (!before.dinner && after.dinner) toast('🍽️ Dinner Service badge earned!');
  else if (!checked) toast('Task unticked. Progress and badges updated.');
});
main.addEventListener('input', event => {
  if (event.target.id !== 'daily-note') return;
  const next = structuredClone(state);
  (next.days[selectedDate] ||= {tasks:{},note:''}).note = event.target.value;
  const saved = save(next);
  document.querySelector('#note-status').textContent = saved ? 'Saved on this phone.' : 'Not saved. Please keep this note elsewhere.';
});
main.addEventListener('submit', event => {
  if (event.target.id !== 'contacts-form') return;
  event.preventDefault();
  const next = structuredClone(state);
  const form = new FormData(event.target);
  for (const key of ['bruce','backup','vet']) {
    const number = String(form.get(key) || '').trim();
    if (number && !/^\+?[\d\s()\-]{3,40}$/.test(number)) { toast('Please use a phone number with digits, spaces, +, ( ) or dashes.'); return; }
    next.contacts[key] = number;
  }
  if (save(next)) { render(); toast('Contacts saved on this phone.'); }
});
main.addEventListener('click', async event => {
  const dateButton = event.target.closest('[data-date]');
  if (dateButton) { selectedDate = dateButton.dataset.date; render(); restoreFocus(`[data-date="${selectedDate}"]`); }
  const dateLink = event.target.closest('[data-show-date]');
  if (dateLink) selectedDate = dateLink.dataset.showDate;
  const locationButton = event.target.closest('[data-location]');
  if (locationButton) {
    const next = structuredClone(state);
    next.muji = {status:locationButton.dataset.location,at:new Date().toISOString()};
    if (save(next)) { render(); restoreFocus(`[data-location="${next.muji.status}"]`); toast(`Muji marked ${next.muji.status}.`); }
  }
  const image = event.target.closest('[data-photo]');
  if (image) {
    document.querySelector('#large-photo').src = `./assets/${image.dataset.photo}?v=5`;
    document.querySelector('#large-photo').alt = image.dataset.caption;
    document.querySelector('#photo-caption').textContent = image.dataset.caption;
    document.querySelector('#photo-dialog').showModal();
  }
  if (event.target.closest('[data-install]') && installPrompt) {
    await installPrompt.prompt(); await installPrompt.userChoice;
    installPrompt = null; document.querySelectorAll('[data-install]').forEach(el=>el.hidden=true);
  }
  if (event.target.closest('[data-update]') && registration?.waiting) registration.waiting.postMessage({type:'SKIP_WAITING'});
  if (event.target.closest('[data-export]')) {
    if (storageError) { toast('Please keep the existing browser data intact and contact Bruce.'); return; }
    const blob = new Blob([JSON.stringify(state,null,2)],{type:'application/json'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href=url; link.download='tynes-pet-patrol-progress.json';link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
});
document.querySelector('#close-photo').addEventListener('click',()=>document.querySelector('#photo-dialog').close());
document.querySelector('#photo-dialog').addEventListener('click',event=>{if(event.target === event.currentTarget)event.currentTarget.close();});
window.addEventListener('hashchange',()=>render({focusMain:true}));
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;document.querySelectorAll('[data-install]').forEach(el=>el.hidden=false);});
window.addEventListener('storage',event=>{
  if(event.key !== STORAGE_KEY) return;
  try {state=parseState(event.newValue);storageError='';render();toast('Progress updated from another tab.');}
  catch {storageError='Progress from another tab could not be read. Please contact Bruce.';render();}
});
async function confirmOffline() {
  if (!('caches' in window)) return;
  const names = await caches.keys();
  offlineReady = names.includes('tynes-pet-patrol-v5') && Boolean(await (await caches.open('tynes-pet-patrol-v5')).match('./index.html'));
  const label = document.querySelector('#offline-status');
  if(label) label.textContent = offlineReady ? '● Ready offline · photos included' : '○ Offline setup incomplete · open online to finish';
}
window.addEventListener('online',()=>confirmOffline().catch(()=>{}));
window.addEventListener('offline',()=>{const label=document.querySelector('#offline-status');if(label)label.textContent=offlineReady?'● Offline · your patrol still works':'○ Offline · setup not yet confirmed';});
render();
if ('serviceWorker' in navigator) {
  let refreshing = false;
  let hadController = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(refreshing)return;if(hadController){refreshing=true;location.reload();}else{hadController=true;confirmOffline().catch(()=>{});}});
  navigator.serviceWorker.register('./sw.js?v=5', { updateViaCache: 'none' }).then(async reg=>{
    registration = reg;
    const markUpdate=()=>document.querySelectorAll('[data-update]').forEach(el=>el.hidden=!reg.waiting);
    markUpdate();
    reg.addEventListener('updatefound',()=>{const worker=reg.installing;worker?.addEventListener('statechange',()=>{if(worker.state==='installed'){markUpdate();confirmOffline().catch(()=>{});}});});
    await navigator.serviceWorker.ready;
    await confirmOffline();
  }).catch(()=>{const el=document.querySelector('#offline-status');if(el)el.textContent='○ Offline setup unavailable · use an HTTPS link and open online';});
}
