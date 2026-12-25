// Each orange point of the opening drawing shows one failure and what catches it.
(() => {
  const say = {"normal":["Every event is stored once","A system I built. Scroll to see it built, or pick an orange point to see what can fail."],"network":["The network drops","The device keeps up to 50,000 events, about 8 days’ worth, and tries again after 30 seconds. The wait doubles up to 15 minutes."],"release":["A new version goes out","It gets no traffic until a smoke test passes. The current version keeps answering."],"twice":["An event is sent twice","Each event gets its ID on the device. The database already has this one, so it is acknowledged and not counted again."],"dead":["An event cannot be saved","It moves to a dead-letter table and raises an alert. A script sends it again once the cause is fixed."]}
  const root = document.documentElement, stage = document.querySelector('.stage'), note = stage.querySelector('.note')
  const points = [...stage.querySelectorAll('[data-point]')]
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const motion = () => root.classList.toggle('motion', !reduce.matches)
  function show(key) {
    if (stage.dataset.on === key) return
    note.setAttribute('aria-live', 'polite')
    stage.dataset.on = key
    note.firstElementChild.textContent = say[key][0]
    note.querySelector('p').textContent = say[key][1]
    for (const p of points) p.setAttribute('aria-pressed', String(p.dataset.point === key))
  }
  for (const p of points) p.addEventListener('click', () => show(stage.dataset.on === p.dataset.point ? 'normal' : p.dataset.point))
  addEventListener('keydown', e => { if (e.key === 'Escape') show('normal') })
  reduce.addEventListener('change', motion)
  motion()
})()
