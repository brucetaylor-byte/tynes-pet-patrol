export const DATES = ['2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27', '2026-12-28'];
export const PETS = [
  { id: 'monte', name: 'Monte', nickname: 'The Big Sook', type: 'The black & white dog', image: 'monte.jpg', bowl: 'monte-bowl.jpg', bowlText: 'Blue spiral bowl, near the back door.', breakfast: '½ a big can of dog food.', dinner: '½ a can of dog food at 6 pm.', location: 'Near the back door.', personality: 'A big sook who loves chasing a stick. Bringing it back is still a work in progress.', outside: 'Let him outside in the morning and after dinner for a toilet break. Miss the evening trip and you’ll be on indoor poop patrol in the morning!', sleep: 'His bed in the upstairs walk-in robe.' },
  { id: 'malcolm', name: 'Malcolm', sleep: 'Wherever he wants. Keep Muji and Malcolm separated where possible—they don’t play nicely together.', nickname: 'The Void', type: 'The bigger, black cat', image: 'malcolm.jpg', bowl: 'malcolm-bowl.jpg', bowlText: 'White patterned bowl, on the floor.', breakfast: 'One sachet from the purple box on the shelves above the food bowls, at 8 am.', dinner: 'Biscuits with one tube of Churu squeezed on top, at 6 pm.', location: 'On the floor beside Muji’s white stool.', personality: 'A professional door loiterer, always looking for a chance to sneak outside.', outside: 'Inside or in his cat run ONLY. He reaches the cat run through the cupboard in the downstairs bedroom. Do not let him out through an outside door.', escape: 'Don’t panic—he usually comes back when hungry. Open the door and shake his biscuit barrel to tempt him back inside.' },
  { id: 'muji', name: 'Muji', sleep: 'Wherever she wants. Keep Muji and Malcolm separated where possible—they don’t play nicely together.', nickname: 'The Lap Invader', type: 'The smaller, black & white cat', image: 'muji.jpg', bowl: 'muji-bowl.jpg', bowlText: 'Blue-rimmed floral plate, on the white stool.', breakfast: 'One sachet from the purple box on the shelves above the food bowls, at 8 am.', dinner: 'Biscuits with one tube of Churu squeezed on top, at 6 pm.', location: 'On top of the white stool.', personality: 'Loves a good snuggle and a lap to loiter on. Go easy on the pats—too much affection and she may bite. Let her settle on your lap and enjoy the company.', outside: 'Allowed out through the doors as often as she wants. Watch for Malcolm trying to sneak out alongside her.' }
];
export const TASKS = [
  { id: 'am-monte', group: 'morning', pet: 'monte', title: 'Feed the Big Sook', detail: 'Monte · ½ a big can of dog food', meal: true },
  { id: 'am-malcolm', group: 'morning', pet: 'malcolm', title: 'Feed the Void', detail: 'Malcolm · 1 sachet from the purple box · 8 am', meal: true },
  { id: 'am-muji', group: 'morning', pet: 'muji', title: 'Serve the Lap Invader', detail: 'Muji · 1 sachet from the purple box · 8 am', meal: true },
  { id: 'am-out', group: 'morning', pet: 'monte', title: 'Monte’s morning toilet break', detail: 'Let him outside for a poop.' },
  { id: 'am-water', group: 'morning', title: 'Check & refresh drinking water', detail: 'Fresh water for the crew.' },
  { id: 'muji-out', group: 'daytime', pet: 'muji', title: 'Give Muji an outdoor opportunity', detail: 'She can go out as often as she wants. Keep the Void inside.' },
  { id: 'pm-monte', group: 'evening', pet: 'monte', title: 'Feed the Big Sook', detail: 'Monte · ½ a can of dog food · 6 pm', meal: true },
  { id: 'pm-malcolm', group: 'evening', pet: 'malcolm', title: 'Feed the Void', detail: 'Malcolm · biscuits + 1 tube of Churu · 6 pm', meal: true },
  { id: 'pm-muji', group: 'evening', pet: 'muji', title: 'Serve the Lap Invader', detail: 'Muji · biscuits + 1 tube of Churu · 6 pm', meal: true },
  { id: 'pm-out', group: 'evening', pet: 'monte', title: 'Prevent Poop Patrol', detail: 'ESSENTIAL · Monte outside for a toilet break after dinner.', essential: true },
  { id: 'pm-water', group: 'evening', title: 'Check & refresh drinking water', detail: 'One last water check for the evening.' }
];
export const emptyState = () => ({ version: 1, days: {}, muji: { status: 'unknown', at: null }, contacts: {} });
export function parseState(raw) {
  if (!raw) return emptyState();
  const data = JSON.parse(raw);
  if (data?.version !== 1 || !data.days || typeof data.days !== 'object' || Array.isArray(data.days)) throw new Error('Unsupported saved data');
  const clean = emptyState();
  for (const date of DATES) {
    const day = data.days[date];
    if (!day || typeof day !== 'object') continue;
    clean.days[date] = { tasks: {}, note: typeof day.note === 'string' ? day.note.slice(0, 4000) : '' };
    for (const task of TASKS) {
      const at = day.tasks?.[task.id];
      if (typeof at === 'string' && Number.isFinite(Date.parse(at))) clean.days[date].tasks[task.id] = at;
    }
  }
  if (['inside', 'outside', 'unknown'].includes(data.muji?.status)) clean.muji = { status: data.muji.status, at: typeof data.muji.at === 'string' && Number.isFinite(Date.parse(data.muji.at)) ? data.muji.at : null };
  for (const key of ['bruce', 'backup', 'vet']) {
    if (typeof data.contacts?.[key] === 'string') clean.contacts[key] = data.contacts[key].slice(0, 40);
  }
  return clean;
}
export function setTask(state, date, id, checked, at = new Date().toISOString()) {
  if (!DATES.includes(date) || !TASKS.some(t => t.id === id)) throw new Error('Unknown task or date');
  const next = structuredClone(state);
  const day = next.days[date] ||= { tasks: {}, note: '' };
  if (checked) day.tasks[id] ||= at;
  else delete day.tasks[id];
  return next;
}
export function badges(state, date) {
  const done = state.days[date]?.tasks || {};
  const complete = group => TASKS.filter(t => t.group === group && t.meal).every(t => Boolean(done[t.id]));
  return { breakfast: complete('morning'), dinner: complete('evening'), daily: TASKS.every(t => Boolean(done[t.id])) };
}
export const champion = state => DATES.every(date => badges(state, date).daily);
export function localDate(now = new Date()) { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Melbourne', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now); }
export const defaultDate = now => { const today = localDate(now); return DATES.includes(today) ? today : today < DATES[0] ? DATES[0] : DATES.at(-1); };
