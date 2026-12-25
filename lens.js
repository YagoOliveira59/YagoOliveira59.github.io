// A lens over the opening drawing. Outside it the system looks clean. Inside, the same
// drawing is a plan: the events that can fail show in color, next to the limit of each part.
// It crosses the drawing once by itself, then follows the mouse.
(() => {
  const draw = document.querySelector('.draw.wide'), svg = draw.querySelector('svg')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const mouse = matchMedia('(hover: hover) and (pointer: fine)')
  const box = svg.viewBox.baseVal, plan = svg.cloneNode(true)
  for (const e of plan.querySelectorAll('.rider, .cut')) e.remove()
  for (const e of plan.querySelectorAll('.late, .again, .dead')) { e.setAttribute('class', 'leak'); e.removeAttribute('style') }
  const specs = [
    [205, 506, 'holds 50,000 events'], [573.6, 300, 'takes 50 per batch'], [879.1, 215, 'waits for a smoke test'],
    [796.7, 547, 'delivers at least once'], [1281.7, 330, 'each ID only once'], [1039.2, 602, 'alert, then sent again']
  ]
  const group = document.createElementNS(svg.namespaceURI, 'g')
  group.setAttribute('class', 'spec')
  for (const [x, y, words] of specs) {
    const t = document.createElementNS(svg.namespaceURI, 'text'), back = document.createElementNS(svg.namespaceURI, 'rect')
    back.style.cssText = `--x:${x};--y:${y};--n:${words.length + 1}`
    t.setAttribute('x', x); t.setAttribute('y', y); t.setAttribute('text-anchor', 'middle')
    t.textContent = words
    group.append(back, t)
  }
  plan.append(group)
  const xray = document.createElement('div'), eye = document.createElement('div')
  xray.className = 'xray'; eye.className = 'eye'
  xray.ariaHidden = eye.ariaHidden = 'true'
  xray.append(plan)
  svg.after(xray, eye)
  const points = [...draw.querySelectorAll('.point')].map(el => ({ el, parts: [...el.children] }))
  let hint = null
  if (mouse.matches) {
    hint = document.createElement('p')
    hint.className = 'hint'
    hint.textContent = 'Move the mouse here to look inside'
    svg.after(hint)
  }

  // where the lens is, where it is going, and how open it is
  let at = null, to = null, open = 0, wide = 0, raf = 0, tour = 0
  const stops = [[60, 330], [205, 330], [573.6, 270], [905, 340], [1281.7, 300], [1420, 300]]
  const span = 4200
  function paint() {
    const w = draw.clientWidth, r = Math.max(104, w * .15) * open, pad = -xray.offsetLeft, b = draw.getBoundingClientRect()
    xray.style.setProperty('--u', (box.width / w).toFixed(3))
    for (const { el, parts } of points) el.classList.toggle('under', open > .3 && parts.some(p => {
      const q = p.getBoundingClientRect(), x = at.x + b.left, y = at.y + b.top
      return Math.hypot(x - Math.min(q.right, Math.max(q.left, x)), y - Math.min(q.bottom, Math.max(q.top, y))) < r
    }))
    xray.style.clipPath = open < .01 ? 'circle(0)' : `circle(${r}px at ${at.x + pad}px ${at.y + pad}px)`
    eye.style.cssText = `width:${2 * r}px;height:${2 * r}px;opacity:${open < .05 ? 0 : 1};transform:translate(${at.x - r}px,${at.y - r}px)`
  }
  function tick(now) {
    raf = 0
    if (tour) {
      const t = (now - tour) / span
      if (t >= 1) { tour = 0; wide = 0 } else {
        const u = Math.max(0, t) * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(u)), k = u - i, e = k * k * (3 - 2 * k)
        const s = draw.clientWidth / box.width
        to = { x: (stops[i][0] + (stops[i + 1][0] - stops[i][0]) * e) * s, y: (stops[i][1] + (stops[i + 1][1] - stops[i][1]) * e) * s }
        wide = t < .9 ? 1 : 0
      }
    }
    at ??= { ...to }
    const f = reduce.matches ? 1 : .22
    at.x += (to.x - at.x) * f; at.y += (to.y - at.y) * f; open += (wide - open) * (reduce.matches ? 1 : .16)
    if (Math.abs(wide - open) < .004) open = wide
    paint()
    if (tour || open !== wide || Math.hypot(to.x - at.x, to.y - at.y) > .3) go()
    else if (!open) at = null
  }
  const go = () => { raf ||= requestAnimationFrame(tick) }
  const shut = () => { tour = 0; wide = 0; if (at) go() }
  draw.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return
    const b = draw.getBoundingClientRect()
    tour = 0; wide = 1
    to = { x: e.clientX - b.left, y: e.clientY - b.top }
    hint?.classList.add('done')
    go()
  })
  draw.addEventListener('pointerleave', shut)
  addEventListener('resize', shut)
  addEventListener('scroll', () => { if (tour) shut() }, { passive: true })
  if (!reduce.matches) setTimeout(() => {
    if (wide || scrollY > 8 || document.hidden || !draw.clientWidth) return
    tour = performance.now()
    go()
  }, 2300)
})()
