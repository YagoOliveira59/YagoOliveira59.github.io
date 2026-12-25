// Case studies: figures follow the scroll. Without motion they stand finished.
(() => {
  const root = document.documentElement, reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const clamp = n => Math.min(1, Math.max(0, n))
  const passing = [...document.querySelectorAll('[data-pass]')].map(el => [el, ...el.dataset.pass.split(',').map(Number)])
  let queued = false
  function frame() {
    queued = false
    const still = reduce.matches
    root.classList.toggle('motion', !still)
    for (const [el, from, to] of passing) {
      const b = el.getBoundingClientRect()
      // tall figures are read from their top edge, short ones from their middle
      const y = b.top + Math.min(b.height, innerHeight) / 2 - innerHeight / 2
      const p = still ? 1 : clamp((from - .5 - y / innerHeight) / (from - to))
      el.style.setProperty('--p', p.toFixed(4))
      if (el.matches('.path')) [...el.children].forEach((li, i) => li.classList.toggle('on', p >= i / el.children.length * .98 && p > 0))
      if (el.matches('.cells')) [...el.children].forEach((c, i) => c.classList.toggle('on', p * 51 > i))
    }
  }
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(frame) } }
  addEventListener('scroll', ask, { passive: true })
  addEventListener('resize', ask)
  reduce.addEventListener('change', ask)
  frame()

  // the outbox: 86,400 seconds a day, one event every 15
  const range = document.getElementById('days')
  if (range) {
    const open = range.closest('.open'), head = document.getElementById('days-h'), text = document.getElementById('days-p')
    const HOLDS = 50000, PER_DAY = 86400 / 15, n = x => x.toLocaleString('en-US')
    const show = days => {
      const events = days * PER_DAY, waiting = Math.min(events, HOLDS), lost = events - waiting
      open.classList.toggle('up', days === 0)
      open.classList.toggle('over', lost > 0)
      for (const svg of open.querySelectorAll('.draw svg')) {
        svg.querySelectorAll('.tray .cube').forEach((c, i) => c.classList.toggle('in', i < Math.round(waiting / 1000)))
        svg.querySelectorAll('.lost').forEach((c, i) => c.classList.toggle('in', i < Math.ceil(lost / 1000)))
      }
      const span = days + (days === 1 ? ' day' : ' days')
      head.textContent = days === 0 ? 'The network is up' : lost ? span + ', ' + n(lost) + ' events dropped' : span + ', ' + n(events) + ' events waiting'
      text.textContent = days === 0 ? 'Events leave the device as they happen.' : lost ? 'The device is full, so the oldest make room. It counts them and reports the number.' : 'None is lost. They go out when the network returns.'
      range.setAttribute('aria-valuetext', head.textContent)
      range.style.setProperty('--at', days * 10)
    }
    let play = 0
    const stop = () => { clearInterval(play); play = 0 }
    range.addEventListener('input', () => { stop(); show(+range.value) })
    range.addEventListener('pointerdown', stop)
    range.addEventListener('keydown', stop)
    if (reduce.matches || scrollY > innerHeight / 2) show(+range.value)
    else {
      let d = 0
      range.value = 0; show(0)
      play = setInterval(() => { range.value = ++d; show(d); if (d === 8) stop() }, 260)
    }
  }

  // the plots: pick a group to read what can prove it
  const plots = document.querySelector('.plots')
  if (plots) {
    const head = document.getElementById('kind-h'), text = document.getElementById('kind-p'), first = [head.textContent, text.textContent]
    const say = {
      a: ['38 proven by code, probes or scanners', 'By reading the source, by a live probe that runs twice, or by a scanner report.'],
      b: ['34 proven by documents', 'A versioned document, pinned by hash: a design, a record of operation or a physical control.'],
      c: ['10 proven by infrastructure code', 'Trivy and KICS checks, each one matched to its control.'],
      r: ['13 with no proof yet', 'Nothing can prove these controls yet. The engine answers “insufficient evidence”, never “clean”.']
    }
    plots.addEventListener('click', e => {
      const hit = e.target.closest('.plot')
      if (!hit) return
      const on = hit.getAttribute('aria-pressed') !== 'true'
      plots.querySelectorAll('.plot').forEach(p => p.setAttribute('aria-pressed', String(on && p === hit)))
      plots.classList.toggle('picked', on)
      ;[head.textContent, text.textContent] = on ? say[hit.dataset.k] : first
    })
  }
})()
