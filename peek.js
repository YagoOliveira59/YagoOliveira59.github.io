// The header comes back anywhere on the page: with a mouse, when it touches the top edge of
// the screen; on a touch screen, when the page scrolls up. It is a copy, so nothing moves.
// It loads before menu.js, which also folds the copy on small screens.
(() => {
  const nav = document.querySelector('nav.menu')
  if (!nav) return
  const bar = document.createElement('div'), copy = nav.cloneNode(true)
  bar.className = 'peek'
  copy.setAttribute('aria-label', 'Main, floating')
  // the page you are on: go back to its start
  copy.querySelector('[aria-current]').setAttribute('href', '#top')
  bar.append(copy)
  document.body.append(bar)
  const mouse = matchMedia('(hover: hover) and (pointer: fine)')
  let away = false, shown = false, timer = 0, last = scrollY, up = 0
  const busy = () => bar.contains(document.activeElement) && document.activeElement.matches(':focus-visible') || !!bar.querySelector(':popover-open')
  function set(yes) {
    clearTimeout(timer); timer = 0
    if (yes === shown || (yes && !away)) return
    shown = yes
    bar.classList.toggle('on', yes)
  }
  const soon = (yes, ms) => { if (!timer) timer = setTimeout(() => { timer = 0; if (yes || !busy()) set(yes) }, ms) }
  const stop = () => { clearTimeout(timer); timer = 0 }
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || !away) return
    const near = e.clientY < (shown ? bar.offsetHeight + 24 : 40)
    if (near === shown) stop()
    else soon(near, near ? 80 : 220)
  }, { passive: true })
  document.documentElement.addEventListener('pointerleave', () => { stop(); if (shown) soon(false, 600) })
  addEventListener('scroll', () => {
    const d = scrollY - last
    last = scrollY
    if (mouse.matches) return
    up = d < 0 ? up - d : 0
    if (up > 48) set(true)
    else if (d > 4 && !busy()) set(false)
  }, { passive: true })
  bar.addEventListener('focusout', e => { if (!bar.contains(e.relatedTarget) && !bar.matches(':hover')) soon(false, 220) })
  bar.addEventListener('keydown', e => { if (e.key === 'Escape' && !bar.querySelector(':popover-open')) set(false) })
  new IntersectionObserver(([e]) => {
    away = !e.isIntersecting && e.boundingClientRect.bottom <= 0
    if (!away) set(false)
  }).observe(nav)
})()
