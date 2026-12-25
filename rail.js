// The scale stands in for the scrollbar when there is a mouse. The dot shows where you are
// and can be dragged, a click anywhere jumps there, and the label names the topic.
// Touch screens keep their own scrolling.
(() => {
  const topics = [...document.querySelectorAll('[data-topic]')]
  if (!topics.length) return
  const make = (tag, cls, inside) => { const e = document.createElement(tag); if (cls) e.className = cls; inside.append(e); return e }
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n))
  // a pinned scene moves inside its track, so the track says where the topic starts
  const hosts = topics.map(t => t.closest('.track, .scan-track') || t)

  const lines = make('div', 'rail-lines', document.body), rail = make('div', 'rail', document.body)
  const label = make('span', '', rail), dot = make('b', '', rail)
  lines.ariaHidden = rail.ariaHidden = 'true'

  let stops = [], max = 1, run = 0, now = -1, idle = 0, queued = false
  function measure() {
    max = Math.max(1, document.documentElement.scrollHeight - innerHeight)
    run = rail.clientHeight - dot.offsetHeight
    stops = hosts.map(h => Math.min(max, h.getBoundingClientRect().top + scrollY - innerHeight * .35))
    sync()
  }
  function sync() {
    queued = false
    const y = clamp(scrollY, 0, max)
    dot.style.transform = label.style.transform = `translateY(${(y / max * run).toFixed(1)}px)`
    // one pixel of slack: the browser can stop a fraction short of the end
    let i = stops.length - 1
    while (i > 0 && stops[i] > y + 1) i--
    if (i !== now) label.textContent = topics[now = i].dataset.topic
  }
  addEventListener('scroll', () => {
    if (!queued) { queued = true; requestAnimationFrame(sync) }
    rail.classList.add('moving')
    clearTimeout(idle)
    idle = setTimeout(() => rail.classList.remove('moving'), 1200)
  }, { passive: true })

  const follow = e => {
    const at = (e.clientY - rail.getBoundingClientRect().top - dot.offsetHeight / 2) / run
    scrollTo({ top: clamp(at, 0, 1) * max, behavior: 'instant' })
  }
  rail.addEventListener('pointerdown', e => {
    if (e.button) return
    e.preventDefault()
    rail.setPointerCapture(e.pointerId)
    rail.classList.add('dragging')
    follow(e)
  })
  rail.addEventListener('pointermove', e => { if (rail.classList.contains('dragging')) follow(e) })
  rail.addEventListener('lostpointercapture', () => rail.classList.remove('dragging'))

  addEventListener('resize', measure)
  new ResizeObserver(measure).observe(document.body)
  measure()
})()
