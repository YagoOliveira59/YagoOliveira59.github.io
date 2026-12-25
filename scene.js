// Each orange point shows one failure and what catches it.
// With motion allowed, scrolling carries one event through the same four failures.
(() => {
  const say = {"normal":["Every event is stored once","A system I built. Scroll to follow an event from the device to the database, or pick an orange point to see what can fail."],"network":["The network drops","The device keeps up to 50,000 events, about 8 days’ worth, and tries again after 30 seconds. The wait doubles up to 15 minutes."],"release":["A new version goes out","It gets no traffic until a smoke test passes. The current version keeps answering."],"twice":["An event is sent twice","Each event gets its ID on the device. The database already has this one, so it is acknowledged and not counted again."],"dead":["An event cannot be saved","It moves to a dead-letter table and raises an alert. A script sends it again once the cause is fixed."]}
  const steps = [['network', .05, .28], ['release', .28, .5], ['dead', .5, .72], ['twice', .72, .94]]
  const root = document.documentElement
  const track = document.querySelector('.track'), stage = track.querySelector('.stage'), note = stage.querySelector('.note')
  const points = [...stage.querySelectorAll('[data-point]')]
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n))
  const part = (u, a, b) => clamp((u - a) / (b - a))
  let pinned = false, queued = false, length = 0

  const routes = [...stage.querySelectorAll('[data-path]')].map(el => {
    const p = el.dataset.path.split(' ').map(s => s.split(',').map(Number))
    const legs = p.slice(1).map((b, i) => Math.hypot(b[0] - p[i][0], b[1] - p[i][1]))
    return { el, p, legs, sum: legs.reduce((a, b) => a + b, 0), stop: Number(el.dataset.stop) }
  })
  const by = name => routes.filter(r => r.el.classList.contains(name))
  const r1 = by('r1'), r2 = by('r2'), r3 = by('r3'), again = by('again'), dead = by('dead')
  const late = [...stage.querySelectorAll('.late')]

  function move(list, at, seen) {
    for (const r of list) {
      let left = clamp(at(r)) * r.sum, i = 0
      while (i < r.legs.length - 1 && left > r.legs[i]) left -= r.legs[i++]
      const k = left / r.legs[i], a = r.p[i], b = r.p[i + 1], end = r.p.at(-1)
      r.el.setAttribute('transform', 'translate(' + (a[0] + (b[0] - a[0]) * k - end[0]).toFixed(1) + ' ' + (a[1] + (b[1] - a[1]) * k - end[1]).toFixed(1) + ')')
      r.el.style.opacity = seen
    }
  }
  function show(key) {
    if (stage.dataset.on === key) return
    stage.dataset.on = key
    note.firstElementChild.textContent = say[key][0]
    note.querySelector('p').textContent = say[key][1]
    for (const p of points) p.setAttribute('aria-pressed', String(p.dataset.point === key))
  }
  function frame() {
    queued = false
    if (!pinned) return
    const t = clamp((parseFloat(root.style.getPropertyValue('--stick')) - track.getBoundingClientRect().top) / length)
    const step = steps.find(([, a, b]) => t >= a && t < b), key = step ? step[0] : 'normal', u = step ? part(t, step[1], step[2]) : 0
    show(key)
    const on = k => key === k
    // the event leaves the device, stops at the cut, and goes on once the network is back
    if (on('network')) move(r1, r => r.stop * part(u, 0, .3), u > .02 ? 1 : 0)
    else move(r1, r => r.stop + (1 - r.stop) * part(u, 0, .34), on('release') && u < .36 ? 1 : 0)
    move(r2, () => part(u, .4, .7), on('release') && u > .38 && u < .74 ? 1 : 0)
    move(dead, () => part(u, .04, .5), on('dead') ? 1 : 0)
    move(r3, () => part(u, 0, .34), on('twice') && u < .38 ? 1 : 0)
    move(again, () => part(u, .36, .66), on('twice') && u > .35 ? 1 : 0)
    for (const c of late) c.classList.toggle('in', on('network') && u > .26 + Number(c.style.getPropertyValue('--n')) * .055)
  }
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(frame) } }
  function measure() {
    const vh = innerHeight
    const fits = !reduce.matches && vh >= 560
    root.classList.toggle('motion', !reduce.matches)
    track.classList.toggle('pinned', fits)
    if (pinned && !fits) for (const r of routes) { r.el.removeAttribute('transform'); r.el.style.opacity = '' }
    pinned = fits
    if (!fits) return
    const narrow = innerWidth <= 760, h = stage.offsetHeight
    const from = narrow ? note.offsetTop - 8 : 0
    root.style.setProperty('--stick', Math.min(-from, vh - h) + 'px')
    if (narrow) root.style.setProperty('--stick', Math.min(-from, Math.max(vh - h, -from - 80)) + 'px')
    length = vh * 2.6
    track.style.height = h + length + 'px'
    ask()
  }
  function live() {
    note.setAttribute('aria-live', 'polite')
    clearTimeout(live.t)
    live.t = setTimeout(() => note.removeAttribute('aria-live'), 2500)
  }
  function go(key) {
    live()
    if (!pinned) return show(key)
    const step = steps.find(s => s[0] === key), t = step ? step[1] + (step[2] - step[1]) * .82 : 0
    const start = scrollY + track.getBoundingClientRect().top - parseFloat(root.style.getPropertyValue('--stick'))
    scrollTo({ top: start + t * length + (step ? 1 : 0), behavior: 'smooth' })
  }
  for (const p of points) p.addEventListener('click', () => go(stage.dataset.on === p.dataset.point && !pinned ? 'normal' : p.dataset.point))
  addEventListener('keydown', e => { if (e.key === 'Escape' && stage.dataset.on !== 'normal') go('normal') })
  addEventListener('scroll', ask, { passive: true })
  addEventListener('resize', measure)
  reduce.addEventListener('change', measure)
  if (document.fonts) document.fonts.ready.then(measure)
  measure()
})()
