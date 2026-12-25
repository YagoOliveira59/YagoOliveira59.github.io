// The rail: a scale of the page at the right edge, from 0 to 100%. A point reads it as you
// scroll, and the longer marks lead to each topic.
(() => {
  const topics = [...document.querySelectorAll('[data-topic]')]
  if (topics.length < 3) return
  const reduce = matchMedia('(prefers-reduced-motion: reduce)'), narrow = matchMedia('(max-width: 760px)')
  const make = (tag, cls, inside) => { const e = document.createElement(tag); if (cls) e.className = cls; if (inside) inside.append(e); return e }
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n))
  // a pinned scene moves inside its track, so the track says where the topic starts
  const hosts = topics.map(t => t.closest('.track, .scan-track') || t)

  const marks = make('div', 'rail-marks'), rail = make('nav', 'rail')
  marks.setAttribute('aria-hidden', 'true')
  rail.setAttribute('aria-label', 'On this page')
  const open = make('button', 'rail-open', rail), list = make('ol', '', rail), here = make('b', 'rail-here', rail)
  open.type = 'button'
  open.setAttribute('aria-expanded', 'false')
  open.setAttribute('aria-controls', list.id = 'rail-list')
  here.setAttribute('aria-hidden', 'true')
  const scale = Array.from({ length: 101 }, (_, i) => {
    const s = make('s', i % 10 ? i % 5 ? '' : 'five' : 'ten', marks)
    s.style.top = i + '%'
    return s
  })
  const ticks = topics.map(() => make('i', '', marks)), point = make('b', '', marks)
  const name = make('span', '', here), read = make('em', '', here), grown = []
  const links = topics.map(t => {
    const a = make('a', '', make('li', '', list))
    a.href = '#' + t.id
    make('span', '', a).textContent = t.dataset.topic
    return a
  })
  document.body.append(marks, rail)

  let stops = [], ys = [], now = -1, last = scrollY, idle = 0, queued = false
  function measure() {
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight), n = topics.length, height = marks.clientHeight
    stops = hosts.map(h => clamp(h.getBoundingClientRect().top + scrollY - innerHeight * .35, 0, max))
    stops[0] = 0; stops[n - 1] = max
    for (let i = n - 2; i > 0; i--) stops[i] = Math.min(stops[i], stops[i + 1] - 1)
    // ticks keep the page's proportions, but never closer than a finger or a label needs
    const gap = Math.min(30, height / (n - 1))
    ys = stops.map(s => s / max * height)
    for (let i = 1; i < n; i++) ys[i] = Math.max(ys[i], ys[i - 1] + gap)
    ys[n - 1] = height
    for (let i = n - 2; i >= 0; i--) ys[i] = Math.min(ys[i], ys[i + 1] - gap)
    ys.forEach((y, i) => { ticks[i].style.top = links[i].style.top = y + 'px' })
    sync()
  }
  function sync() {
    queued = false
    const y = clamp(scrollY, 0, stops.at(-1))
    let i = stops.length - 1
    // one pixel of slack: the browser can stop a fraction short of the end
    while (i > 0 && stops[i] > y + 1) i--
    const next = Math.min(i + 1, stops.length - 1), span = stops[next] - stops[i]
    const at = ys[i] + (span ? (y - stops[i]) / span : 0) * (ys[next] - ys[i])
    const reading = at / ys.at(-1) * 100
    point.style.top = here.style.top = at + 'px'
    read.textContent = Math.round(reading) + '%'
    // the lines nearest to the point grow, as if it pressed on the scale
    scale.forEach((s, k) => {
      const d = Math.abs(k - reading), g = reduce.matches || d > 6 ? 0 : +(1 - (d / 6) ** 2).toFixed(2)
      if (g !== (grown[k] || 0)) s.style.setProperty('--g', grown[k] = g)
    })
    if (i === now) return
    links[now]?.removeAttribute('aria-current')
    links[now = i].setAttribute('aria-current', 'true')
    name.textContent = open.textContent = topics[i].dataset.topic
    open.setAttribute('aria-label', 'On this page: ' + topics[i].dataset.topic)
  }
  function toggle(on) {
    rail.classList.toggle('open', on)
    open.setAttribute('aria-expanded', String(on))
  }
  addEventListener('scroll', () => {
    if (!queued) { queued = true; requestAnimationFrame(sync) }
    // the label shows while the page moves, the phone button when it moves back up
    rail.classList.add('moving')
    clearTimeout(idle)
    idle = setTimeout(() => rail.classList.remove('moving'), 1200)
    if (Math.abs(scrollY - last) < 6) return
    rail.classList.toggle('show', scrollY < last && scrollY > innerHeight * .6)
    if (scrollY > last) toggle(false)
    last = scrollY
  }, { passive: true })
  list.addEventListener('click', e => {
    const a = e.target.closest('a')
    if (!a) return
    e.preventDefault()
    const i = links.indexOf(a), t = topics[i], edge = parseFloat(getComputedStyle(t).scrollMarginTop) || 0
    toggle(false)
    scrollTo({ top: i ? hosts[i].getBoundingClientRect().top + scrollY - (hosts[i] === t ? edge : 0) : 0, behavior: reduce.matches ? 'auto' : 'smooth' })
    t.tabIndex = -1
    t.focus({ preventScroll: true })
  })
  open.addEventListener('click', () => toggle(!rail.classList.contains('open')))
  document.addEventListener('click', e => { if (!rail.contains(e.target)) toggle(false) })
  addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !rail.classList.contains('open')) return
    toggle(false)
    open.focus()
  })
  narrow.addEventListener('change', () => toggle(false))
  addEventListener('resize', measure)
  new ResizeObserver(measure).observe(document.body)
  measure()
})()
