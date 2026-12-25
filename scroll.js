// Scroll shows the change behind three figures. Without motion they stand finished.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const clamp = n => Math.min(1, Math.max(0, n))
  const speed = document.querySelector('.speed'), rail = document.querySelector('.scan-track'), scan = rail.querySelector('.scan')
  const plates = scan.querySelector('.plates'), real = plates.querySelector('.real'), total = document.getElementById('gaps')
  const cells = [...real.children]
  // the lens is a second copy of the checked results, seen only inside the ring
  const lens = real.cloneNode(true), ring = document.createElement('div')
  lens.className = 'cells lens'; ring.className = 'ring'
  lens.removeAttribute('role'); lens.removeAttribute('aria-label'); lens.setAttribute('aria-hidden', 'true')
  plates.append(lens, ring)
  let hand = null, held = false
  const rows = [...document.querySelectorAll('.run tbody tr')], end = document.querySelector('.contact')
  const heads = [...document.querySelectorAll('.lead h2, .demo h2, .scan h2, .run h2, .contact h2')]
  let queued = false
  // 0 when the top edge reaches "from" of the screen height, 1 when it reaches "to"
  const pass = (el, from, to) => { const y = el.getBoundingClientRect().top / innerHeight; return clamp((from - y) / (from - to)) }
  function frame() {
    queued = false
    const still = reduce.matches
    speed.style.setProperty('--p', still ? 1 : pass(speed, .82, .4))
    look(still)
    for (const r of rows) r.style.setProperty('--p', still ? 1 : pass(r, .95, .7))
    for (const h of heads) h.style.setProperty('--p', still ? 1 : pass(h, 1, .8))
    end.style.setProperty('--p', still ? 1 : pass(end, 1, .55))
  }
  // the ring reads the plate like a page: two rows at a time, there and back
  function look(still) {
    const w = plates.clientWidth, h = plates.clientHeight, r = w / 6 * 1.12
    const t = still ? 1 : held ? clamp((-rail.getBoundingClientRect().top / (rail.offsetHeight - scan.offsetHeight) - .04) / .88) : pass(plates, .75, -.15)
    const run = Math.min(t * 3, 2.999), band = Math.floor(run), along = run - band
    const x = -r + (band % 2 ? 1 - along : along) * (w + 2 * r), y = h / 6 * (band * 2 + 1)
    let found = 0
    cells.forEach((c, i) => {
      const row = Math.floor(i / 6), at = (i % 6 + .5) * w / 6, b = Math.floor(row / 2)
      const seen = still || t >= 1 || b < band || (b === band && (band % 2 ? x < at - w / 12 : x > at + w / 12))
      c.classList.toggle('found', seen)
      if (seen && c.dataset.s === 'gap') found++
    })
    total.textContent = found
    const p = hand || { x, y }, on = !still && (hand || (t > 0 && t < 1))
    lens.style.clipPath = 'circle(' + (on ? r : 0) + 'px at ' + p.x + 'px ' + p.y + 'px)'
    ring.style.cssText = 'width:' + 2 * r + 'px;height:' + 2 * r + 'px;opacity:' + (on ? 1 : 0) + ';transform:translate(' + (p.x - r) + 'px,' + (p.y - r) + 'px)'
  }
  function fit() {
    held = !reduce.matches && scan.offsetHeight <= innerHeight + 8
    rail.classList.toggle('held', held)
    rail.style.height = held ? scan.offsetHeight + innerHeight * 1.7 + 'px' : ''
    ask()
  }
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(frame) } }
  plates.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || reduce.matches) return
    const b = plates.getBoundingClientRect()
    hand = { x: e.clientX - b.left, y: e.clientY - b.top }
    ask()
  })
  plates.addEventListener('pointerleave', () => { hand = null; ask() })
  addEventListener('scroll', ask, { passive: true })
  addEventListener('resize', fit)
  if (document.fonts) document.fonts.ready.then(fit)
  fit()
  reduce.addEventListener('change', fit)
  frame()
})()
