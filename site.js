// Simplified event path: one reply per reconnection is lost, so that batch is sent again.
(() => {
  const $ = id => document.getElementById(id)
  const btn = $('net'), dev = [...$('dev').children], db = [...$('db').children]
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const TOTAL = dev.length, BATCH = 5
  let recorded, stored, sends, online, busy = false
  const wait = ms => still.matches ? Promise.resolve() : new Promise(r => setTimeout(r, ms))
  const set = (list, n, s) => { list[n - 1].dataset.s = s }
  const plural = n => `${n} ${n === 1 ? 'event' : 'events'}`
  const say = t => { $('said').textContent = t }
  function counts() {
    $('cr').textContent = recorded
    $('cs').textContent = sends
    $('ct').textContent = stored
    const left = dev.filter(c => c.dataset.s === 'wait').length
    $('devnote').textContent = left ? `${plural(left)} waiting` : 'Nothing waiting'
    $('dbnote').textContent = `${plural(stored)} stored`
  }
  function reset() {
    recorded = 24; stored = 13; sends = 13; online = false
    for (let n = 1; n <= TOTAL; n++) {
      set(dev, n, n > recorded ? 'none' : n > stored ? 'wait' : 'gone')
      set(db, n, n > stored ? 'none' : 'in')
    }
    say('The network dropped after event 13. The device kept recording.')
    btn.textContent = 'Reconnect the device'
    counts()
  }
  async function reconnect() {
    const first = stored + 1, lostTo = Math.min(first + BATCH - 1, recorded)
    say(`Sending events ${first} to ${recorded}.`)
    for (let n = first; n <= lostTo; n++) { sends++; stored++; set(db, n, 'in'); counts(); await wait(90) }
    say(`The reply for events ${first} to ${lostTo} got lost. The device sends them again.`)
    await wait(1100)
    for (let n = first; n <= lostTo; n++) { sends++; set(db, n, 'twice'); set(dev, n, 'gone'); counts(); await wait(90) }
    for (let n = lostTo + 1; n <= recorded; n++) { sends++; stored++; set(db, n, 'in'); set(dev, n, 'gone'); counts(); await wait(90) }
    online = true
    say(`All ${recorded} events are stored. Events ${first} to ${lostTo} arrived twice and were stored once.`)
    btn.textContent = recorded < TOTAL ? 'Cut the network' : 'Start over'
  }
  async function cut() {
    online = false
    const from = recorded + 1
    say('No network. The device keeps recording.')
    while (recorded < TOTAL) { recorded++; set(dev, recorded, 'wait'); counts(); await wait(90) }
    say(`No network. Events ${from} to ${recorded} wait on the device.`)
    btn.textContent = 'Reconnect the device'
  }
  reset()
  btn.addEventListener('click', async () => {
    if (busy) return
    busy = true
    btn.setAttribute('aria-disabled', 'true')
    if (!online) await reconnect()
    else if (recorded < TOTAL) await cut()
    else { reset(); await wait(400) }
    btn.removeAttribute('aria-disabled')
    busy = false
  })
})()
