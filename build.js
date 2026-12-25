// The build: scrolling puts the system together, from one event to a release, in eight steps.
// Without motion, or on a very short screen, the same steps stand as a plain list.
(() => {
  const root = document.querySelector('.build'), board = root.querySelector('.board'), meter = root.querySelector('.meter b')
  const steps = [...root.querySelectorAll('li')], suite = root.querySelector('.suite'), counts = [...suite.querySelectorAll('dd')]
  const turn = root.querySelector('.turn')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)'), narrow = matchMedia('(max-width: 760px)')
  const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n))
  const part = (u, a, b) => clamp((u - a) / (b - a))
  const ease = k => k * k * (3 - 2 * k)
  const el = (tag, set, inside) => {
    const e = document.createElementNS('http://www.w3.org/2000/svg', tag)
    for (const k in set) e.setAttribute(k, set[k])
    inside?.append(e)
    return e
  }
  let scene = null, live = false, length = 1, queued = false

  // the parts come from the opening drawing: once as an outline, once solid
  function make() {
    const small = narrow.matches, from = document.querySelector(small ? '.stage .tall svg' : '.stage .wide svg')
    const box = from.viewBox.baseVal, W = box.width, H = box.height
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, focusable: 'false' })
    const id = 'ground-in', clip = el('circle', { r: 0 }, el('clipPath', { id }, svg))
    const gap = W / 32, lines = []
    for (let y = -W; y < H + W; y += gap) lines.push(`M${-W * .5} ${y}l${W * 2} ${W * 1.1547}`, `M${-W * .5} ${y + W * 1.1547}l${W * 2} ${-W * 1.1547}`)
    const ground = el('path', { class: 'ground', d: lines.join(''), 'clip-path': `url(#${id})` }, svg)
    const axes = el('g', { class: 'axes' }, svg), plan = el('g', { class: 'plan' }, svg), solid = el('g', { class: 'solid' }, svg)
    const fresh = el('g', { class: 'fresh' }, svg), fail = el('g', { class: 'fail' }, svg), event = el('g', {}, svg), notes = el('g', { class: 'notes' }, svg)
    const legs = []
    for (const g of from.children) {
      const c = g.classList, copy = g.cloneNode(true)
      if (c.contains('cut')) continue
      if (c.contains('rider')) {
        const p = g.dataset.path.split(' ').map(s => s.split(',').map(Number))
        legs.push(p)
        if (c.contains('r1')) event.append(...copy.children)
      } else if (c.contains('again')) fail.append(copy)
      else if (c.contains('names')) plan.append(copy)
      else if (c.contains('next') || c.contains('nextwire')) fresh.append(copy)
      else {
        const late = [...copy.querySelectorAll('.late')]
        for (const l of late) { l.classList.remove('late'); l.classList.add('wait'); fail.append(l) }
        const lost = copy.querySelector('.dead')
        if (lost) fail.append(lost)
        plan.append(copy.cloneNode(true)); solid.append(copy)
      }
    }
    board.replaceChildren(svg)
    board.classList.toggle('small', small)
    const mid = g => { const b = g.getBBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, top: b.y, end: b.y + b.height, right: b.x + b.width } }
    const cube = mid(event), end = legs[0].at(-1), lift = { x: cube.x - end[0], y: cube.y - end[1] }
    const find = s => solid.querySelector(s), home = mid(find('.outbox .cube'))
    // one route from the device to the database; inside the API the event is out of sight
    const stops = [[home.x - lift.x, home.y - lift.y], ...legs.flat()], sums = [0]
    for (let i = 1; i < stops.length; i++) sums.push(sums[i - 1] + Math.hypot(stops[i][0] - stops[i - 1][0], stops[i][1] - stops[i - 1][1]))
    const at = i => sums[i] / sums.at(-1), a = legs[0].length, b = a + legs[1].length
    const wires = [...solid.querySelectorAll('.wire:not(.traywire)')]
    const arrive = [[find('.dev'), 0], [find('.outbox'), .001], [wires[0], .02], [find('.api'), at(a) - .02], [wires[1], at(a + 1) - .02], [find('.queue'), at(b) - .04], [wires[2], at(b + 1) - .04], [find('.db'), at(stops.length - 1) - .04], [find('.tray'), .97], [find('.traywire'), .97]].filter(x => x[0])

    // axes that cross at the event, and later at the foot of each part
    const far = W * 3, cross = el('g', {}, axes), feet = el('g', {}, axes)
    const star = (inside, x, y) => [[.866, .5], [-.866, -.5], [.866, -.5], [-.866, .5]].map(([p, q]) => el('line', { x1: x, y1: y, x2: x + p * far, y2: y + q * far, pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 }, inside))
    const first = star(cross, 0, 0)
    for (const q of [1, -1]) first.push(el('line', { x1: 0, y1: 0, x2: 0, y2: q * far, pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 }, cross))
    const ring = el('circle', { class: 'rule', r: W * .085, pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1, transform: 'rotate(-90)' }, cross)
    const then = ['.api', '.queue', '.db'].flatMap(s => { const m = mid(find(s)); return star(feet, m.x, m.end) })

    const tell = (x, y, words, cls = '', side = 'middle') => { const t = el('text', { x, y, 'text-anchor': side, class: cls }, notes); t.textContent = words; return t }
    const out = mid(find('.outbox')), again = mid(fail.querySelector('.again')), tray = mid(find('.tray')), next = mid(fresh.querySelector('.next')), u = () => W / board.clientWidth
    const say = small ? {} : {
      one: tell(W / 2 + 12 * u(), H / 2 + W * .085 + 26 * u(), 'one event', '', 'start'),
      wait: tell(out.x, out.end + 24 * u(), 'waits on the device', 'bad'),
      twice: tell(again.x - 34 * u(), again.y - 30 * u(), 'counted once', 'bad', 'end'),
      dead: tell(tray.right + 12 * u(), tray.y + 14 * u(), 'set aside, with an alert', 'bad', 'start'),
      smoke: tell(next.x, next.top - 14 * u(), 'smoke test')
    }
    board.style.setProperty('--u', u().toFixed(3))
    scene = { W, H, clip, ground, axes, plan, solid, fresh, fail, event, stops, sums, lift, cube, home, arrive, first, ring, then, say, cross, feet, hidden: [at(a), at(a + 1)], api: find('.api'), waits: [...fail.querySelectorAll('.wait')], again: fail.querySelector('.again'), dead: fail.querySelector('g.dead'), last: '' }
  }

  function place(x, y, s, seen) {
    const c = scene.cube
    scene.event.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)}) translate(${-c.x} ${-c.y})`)
    scene.event.style.opacity = seen
  }
  function along(p) {
    const { stops, sums, lift } = scene, d = p * sums.at(-1)
    let i = 1
    while (i < sums.length - 1 && sums[i] < d) i++
    const k = clamp((d - sums[i - 1]) / (sums[i] - sums[i - 1] || 1)), a = stops[i - 1], b = stops[i]
    return [a[0] + (b[0] - a[0]) * k + lift.x, a[1] + (b[1] - a[1]) * k + lift.y]
  }
  function frame() {
    queued = false
    if (!live) return
    const s = scene, t = clamp(-root.getBoundingClientRect().top / length), at = Math.min(7.999, t * 8), step = Math.floor(at), u = at - step
    const past = (k, a = 0, b = 1) => step > k ? 1 : step < k ? 0 : part(u, a, b)
    const has = (e, c, yes) => e?.classList.toggle(c, yes)
    meter.textContent = String(Math.round(t * 100)).padStart(3, '0')
    steps.forEach((l, i) => has(l, 'now', i === step))

    // 1 and 2: the event, its axes, and the ground that spreads from it
    const go = ease(past(1, 0, .45)), mx = s.W / 2 + (s.home.x - s.W / 2) * go, my = s.H / 2 + (s.home.y - s.H / 2) * go
    s.cross.setAttribute('transform', `translate(${mx} ${my})`)
    s.first.forEach((l, i) => l.setAttribute('stroke-dashoffset', 1 - ease(past(0, .08 + i * .07, .6 + i * .07))))
    s.ring.setAttribute('stroke-dashoffset', 1 - past(0, .1, .75))
    s.cross.style.opacity = 1 - past(2, .3, .9)
    s.ring.style.opacity = 1 - past(1, .1, .4)
    s.then.forEach((l, i) => l.setAttribute('stroke-dashoffset', 1 - ease(past(1, .3 + i * .03, .65 + i * .03))))
    s.feet.style.opacity = 1 - past(3, 0, .5)
    s.clip.setAttribute('cx', s.home.x); s.clip.setAttribute('cy', s.home.y)
    s.clip.setAttribute('r', ease(past(1, .25, .95)) * s.W * 1.7)
    s.ground.style.opacity = 1 - past(3, .2, .9) * .55 - past(6, 0, .5) * .45

    // 3: outlines. 4: the event crosses, and each part turns solid when it arrives
    s.plan.style.setProperty('--w', past(2, 0, .85).toFixed(3))
    has(s.plan, 'drawn', past(2, 0, .85) === 1)
    const p = past(3, .04, .86)
    for (const [e, when] of s.arrive) has(e, 'on', step > 3 || (step === 3 && u > .02 && p >= when))
    if (step < 3) place(mx, my, 2.4 - 1.4 * go, past(0, 0, .12))
    else { const [x, y] = along(p); place(x, y, 1, step > 3 || p >= .999 || (p > s.hidden[0] && p < s.hidden[1]) ? 0 : 1) }

    // 5: what can fail
    s.waits.forEach((c, i) => has(c, 'in', step === 4 && u > .06 + i * .03))
    has(s.again, 'in', step === 4 && u > .42)
    has(s.dead, 'in', step === 4 && u > .64)
    has(s.say.one, 'in', step === 0 && u > .5)
    has(s.say.wait, 'in', step === 4 && u > .12)
    has(s.say.twice, 'in', step === 4 && u > .42)
    has(s.say.dead, 'in', step === 4 && u > .64)

    // 6: tests
    has(suite, 'in', step === 5 && u > .05 && u < .97)
    counts.forEach((d, i) => { d.textContent = Math.round(d.dataset.n * (step > 5 ? 1 : ease(past(5, .08 + i * .04, .42 + i * .04)))).toLocaleString('en-US') })

    // 7: the new version waits for the smoke test, then takes over
    has(s.fresh, 'in', step >= 6 && (step > 6 || u > .06))
    has(s.fresh, 'ok', step > 6 || (step === 6 && u > .5))
    has(s.api, 'rest', step > 6 || (step === 6 && u > .72))
    has(s.say.smoke, 'in', step === 6 && u > .12)
    if (s.say.smoke) s.say.smoke.textContent = step === 6 && u > .5 ? 'smoke test passed' : 'smoke test'

    // 8: everything folds into one button
    const f = ease(past(7, .04, .42)), open = ease(past(7, .34, .6))
    board.style.scale = 1 - f * .96
    board.style.opacity = 1 - part(f, .55, 1)
    turn.style.setProperty('--e', open)
    has(turn, 'in', open > .02)
  }
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(frame) } }
  function fit() {
    live = !reduce.matches && innerHeight >= 560
    root.classList.toggle('live', live)
    root.style.height = live ? innerHeight * 5.4 + 'px' : ''
    if (!live) {
      board.replaceChildren(); scene = null
      board.style.cssText = turn.style.cssText = ''
      return
    }
    length = innerHeight * 4.4
    board.style.scale = 1
    make()
    ask()
  }
  let wide = 0
  addEventListener('resize', () => { if (innerWidth !== wide || !narrow.matches) { wide = innerWidth; fit() } })
  addEventListener('scroll', ask, { passive: true })
  reduce.addEventListener('change', fit)
  wide = innerWidth
  fit()
})()
