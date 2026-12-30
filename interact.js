const $ = (query, scope = document) => scope.querySelector(query)
const all = (query, scope = document) => [...scope.querySelectorAll(query)]
const english = document.documentElement.lang === 'en'

const hero = $('.hero')
all('.views button').forEach((button, i, buttons) => {
  button.addEventListener('click', () => {
    hero.classList.toggle('detail', i === 1)
    buttons.forEach((b, j) => b.setAttribute('aria-pressed', j === i))
    all('.visual img').forEach((img, j) => img.setAttribute('aria-hidden', j !== i))
  })
})

for (const group of all('[data-tabs]')) {
  const tabs = all('[role=tab]', group)
  const panels = all('[role=tabpanel]', group)
  const select = index => {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', i === index)
      tab.tabIndex = i === index ? 0 : -1
      panels[i].hidden = i !== index
    })
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(i))
    tab.addEventListener('keydown', e => {
      const target = {ArrowLeft:i - 1, ArrowRight:i + 1, Home:0, End:tabs.length - 1}[e.key]
      if (target === undefined) return
      e.preventDefault()
      const next = (target + tabs.length) % tabs.length
      select(next)
      tabs[next].focus()
    })
  })
  select(0)
}

const slider = $('.slider input')
const split = () => {
  slider.parentElement.style.setProperty('--split', slider.value + '%')
  slider.setAttribute('aria-valuetext', 'Cycles ' + slider.value + '%, RTX ' + (100 - slider.value) + '%')
}
slider.addEventListener('input', split)
split()

const video = $('video')
const transport = $('.transport')
const play = $('button',transport)
const frame = $('input',transport)
const speed = $('#speed')
const counter = $('output',transport)
const fps = 24
const length = Number(frame.max)
const speeds = [0.25, 0.5, 1]
let rate = 1
let tick
function update() {
  const n = Math.min(length, Math.floor(video.currentTime * fps + 0.001) + 1)
  counter.textContent = String(n).padStart(2,'0') + ' / ' + length
  frame.value = n
  frame.style.setProperty('--filled', (n - 1) / (length - 1) * 100 + '%')
  frame.setAttribute('aria-valuetext', english ? 'Frame ' + n : '第 ' + n + ' 帧')
  if (!video.paused) tick = requestAnimationFrame(update)
}
function sync() {
  cancelAnimationFrame(tick)
  play.classList.toggle('playing', !video.paused)
  play.setAttribute('aria-label',video.paused ? play.dataset.play : play.dataset.pause)
  update()
}
function toggle() {
  if (!video.paused) return video.pause()
  if (video.currentTime >= (length - 1) / fps) video.currentTime = 0
  video.play().catch(() => {
    transport.hidden = true
    video.controls = true
  })
}
function bindMovie() {
  video.controls = false
  transport.hidden = false
  video.defaultPlaybackRate = video.playbackRate = speeds[rate]
  play.addEventListener('click',toggle)
  video.addEventListener('click',toggle)
  speed.addEventListener('click', () => {
    rate = (rate + 1) % speeds.length
    video.playbackRate = speeds[rate]
    speed.textContent = speeds[rate] + '×'
  })
  frame.addEventListener('input', () => {
    const n = Number(frame.value)
    video.pause()
    video.currentTime = (n - 0.95) / fps
    update()
  })
  video.addEventListener('play',sync)
  video.addEventListener('pause',sync)
  sync()
  if ('IntersectionObserver' in window) {
    const view = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) video.pause()
    })
    view.observe(video)
  }
}
if (video.readyState >= 1) bindMovie()
else video.addEventListener('loadedmetadata',bindMovie,{once:true})

const sections = all('article section')
const links = all('aside nav a')
function track() {
  const marker = window.innerHeight * 0.32
  const active = window.scrollY + window.innerHeight >= document.body.scrollHeight - 10
    ? sections.length - 1 : Math.max(0, sections.filter(x => x.getBoundingClientRect().top <= marker).length - 1)
  links.forEach((link, i) => {
    if (active === i) link.setAttribute('aria-current','location')
    else link.removeAttribute('aria-current')
  })
}
track()
window.addEventListener('scroll', track, {passive:true})
window.addEventListener('resize',track)
$('.switch').addEventListener('click',e => {
  if (window.scrollY < hero.offsetHeight) return
  const anchor = $('aside [aria-current]')
  if (anchor) e.currentTarget.hash = anchor.hash
})
document.documentElement.classList.add('js')
