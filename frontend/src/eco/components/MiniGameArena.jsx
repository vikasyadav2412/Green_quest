import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { gsap } from 'gsap'
import { FiAlertTriangle, FiCheckCircle, FiClock, FiDroplet, FiFeather, FiHome, FiRefreshCw, FiShield, FiTarget, FiTrash2, FiWind } from 'react-icons/fi'

const MotionSection = motion.section

function useSimpleTimer(seconds, running, onDone, setTimeLeft) {
  const timerRef = useRef(null)
  useEffect(() => {
    if (!running) return
    timerRef.current?.kill()
    timerRef.current = gsap.to(
      { value: seconds },
      {
        value: 0,
        duration: seconds,
        ease: 'none',
        onUpdate() {
          setTimeLeft(Math.ceil(this.targets()[0].value))
        },
        onComplete: onDone,
      },
    )
    return () => timerRef.current?.kill()
  }, [seconds, running, onDone, setTimeLeft])
}

function ClimateActionGame({ onDone }) {
  const arenaRef = useRef(null)
  const catcherRef = useRef(null)
  const loopsRef = useRef({ spawn: null })
  const runningRef = useRef(false)
  const tweensRef = useRef(new Set())
  const scoreRef = useRef(0)
  const savedRef = useRef(0)
  const wrongRef = useRef(0)
  const [running, setRunning] = useState(false)
  const [timeLeft, setTimeLeft] = useState(36)
  const [score, setScore] = useState(0)
  const [saved, setSaved] = useState(0)
  const [wrong, setWrong] = useState(0)

  useEffect(() => {
    scoreRef.current = score
    savedRef.current = saved
    wrongRef.current = wrong
  }, [score, saved, wrong])

  const items = useMemo(() => ([
    { icon: '🚲', type: 'good' }, { icon: '☀️', type: 'good' }, { icon: '🌳', type: 'good' }, { icon: '🚌', type: 'good' },
    { icon: '🏭', type: 'bad' }, { icon: '🚗', type: 'bad' }, { icon: '🔥', type: 'bad' }, { icon: '🛢️', type: 'bad' },
  ]), [])

  const cleanup = useCallback(() => {
    loopsRef.current.spawn?.kill()
    loopsRef.current = { spawn: null }
    tweensRef.current.forEach((t) => t.kill())
    tweensRef.current.clear()
    arenaRef.current?.querySelectorAll('[data-fall]').forEach((n) => n.remove())
  }, [])

  useEffect(() => () => cleanup(), [cleanup])

  const endGame = useCallback(() => {
    runningRef.current = false
    setRunning(false)
    cleanup()
    onDone({ score: Math.max(0, scoreRef.current), details: `Saved ${savedRef.current}, avoided ${wrongRef.current} high-emission events.` })
  }, [cleanup, onDone])

  useSimpleTimer(36, running, endGame, setTimeLeft)

  useEffect(() => {
    const move = (clientX) => {
      if (!runningRef.current || !arenaRef.current || !catcherRef.current) return
      const rect = arenaRef.current.getBoundingClientRect()
      const width = catcherRef.current.clientWidth
      const x = Math.max(0, Math.min(rect.width - width, clientX - rect.left - width / 2))
      gsap.to(catcherRef.current, { x, duration: 0.1 })
    }
    const onMouse = (e) => move(e.clientX)
    const onTouch = (e) => e.touches?.[0] && move(e.touches[0].clientX)
    window.addEventListener('mousemove', onMouse)
    window.addEventListener('touchmove', onTouch, { passive: true })
    return () => {
      window.removeEventListener('mousemove', onMouse)
      window.removeEventListener('touchmove', onTouch)
    }
  }, [])

  const spawn = useCallback((gap = 1.05) => {
    if (!runningRef.current || !arenaRef.current || !catcherRef.current) return
    const item = items[Math.floor(gsap.utils.random(0, items.length, 1))]
    const node = document.createElement('div')
    node.dataset.fall = '1'
    node.className = 'pointer-events-none absolute flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl shadow'
    node.textContent = item.icon
    node.style.left = `${gsap.utils.random(8, Math.max(8, arenaRef.current.clientWidth - 52), 1)}px`
    node.style.top = '-46px'
    arenaRef.current.appendChild(node)
    const tween = gsap.to(node, {
      y: arenaRef.current.clientHeight + 60,
      duration: gsap.utils.random(2.3, 3.8, 0.1),
      ease: 'none',
      onUpdate: () => {
        const a = node.getBoundingClientRect()
        const b = catcherRef.current.getBoundingClientRect()
        const hit = a.left < b.right && a.right > b.left && a.bottom > b.top && a.top < b.bottom
        if (!hit) return
        if (item.type === 'good') {
          setSaved((p) => p + 1)
          setScore((p) => p + 10)
        } else {
          setWrong((p) => p + 1)
          setScore((p) => Math.max(0, p - 8))
        }
        gsap.to(node, { scale: 0, opacity: 0, duration: 0.16, onComplete: () => node.remove() })
        tween.kill()
      },
      onComplete: () => node.remove(),
    })
    tweensRef.current.add(tween)
    const nextGap = Math.max(0.45, gap - 0.02)
    loopsRef.current.spawn = gsap.delayedCall(nextGap, () => spawn(nextGap))
  }, [items])

  const start = () => {
    cleanup()
    setScore(0); setSaved(0); setWrong(0); setTimeLeft(36)
    runningRef.current = true
    setRunning(true)
    if (arenaRef.current && catcherRef.current) {
      gsap.set(catcherRef.current, { x: (arenaRef.current.clientWidth - catcherRef.current.clientWidth) / 2 })
    }
    spawn()
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-white/80 p-4 dark:border-emerald-200/20 dark:bg-emerald-950/40">
        <p className="text-sm font-semibold text-ecoText dark:text-slate-100"><FiClock className="mr-1 inline" /> {timeLeft}s · Score {score} · Saved {saved}</p>
        <button type="button" onClick={start} className="rounded-full bg-forest px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">{running ? 'Restart' : 'Start Climate Defense'}</button>
      </div>
      <div ref={arenaRef} className="relative h-80 overflow-hidden rounded-2xl border border-sky/40 bg-gradient-to-b from-sky-100 via-emerald-100/60 to-emerald-200 dark:border-sky-400/25 dark:from-sky-900/35 dark:via-emerald-900/25 dark:to-emerald-900/55">
        <div ref={catcherRef} className="absolute bottom-4 left-0 flex h-14 w-32 items-center justify-center rounded-xl bg-forest/95 text-xs font-bold text-white">CLIMATE ACTION</div>
      </div>
    </div>
  )
}

function RecyclingGame({ onDone }) {
  const [mode, setMode] = useState('paper')
  const sorterText = mode.toUpperCase()
  return <SimpleLaneCatchGame title="Recycling Sort" subtitle={`Switch active bin (1/2/3) while catching waste: ${sorterText}`} onDone={onDone} mode={mode} setMode={setMode} />
}

function SimpleLaneCatchGame({ title, subtitle, onDone, mode, setMode }) {
  const arenaRef = useRef(null)
  const sorterRef = useRef(null)
  const loopsRef = useRef({ spawn: null })
  const tweensRef = useRef(new Set())
  const runningRef = useRef(false)
  const modeRef = useRef(mode)
  const scoreRef = useRef(0)
  const sortedRef = useRef(0)
  const [running, setRunning] = useState(false)
  const [timeLeft, setTimeLeft] = useState(34)
  const [score, setScore] = useState(0)
  const [sorted, setSorted] = useState(0)

  useEffect(() => {
    modeRef.current = mode
  }, [mode])
  useEffect(() => {
    scoreRef.current = score
    sortedRef.current = sorted
  }, [score, sorted])

  const pieces = useMemo(
    () => [
      { icon: '📰', type: 'paper' },
      { icon: '📦', type: 'paper' },
      { icon: '🧴', type: 'plastic' },
      { icon: '🥤', type: 'plastic' },
      { icon: '🍌', type: 'organic' },
      { icon: '🍂', type: 'organic' },
    ],
    [],
  )

  const cleanup = useCallback(() => {
    loopsRef.current.spawn?.kill()
    loopsRef.current = { spawn: null }
    tweensRef.current.forEach((t) => t.kill())
    tweensRef.current.clear()
    arenaRef.current?.querySelectorAll('[data-sort]').forEach((n) => n.remove())
  }, [])

  useEffect(() => () => cleanup(), [cleanup])
  useSimpleTimer(
    34,
    running,
    useCallback(() => {
      runningRef.current = false
      setRunning(false)
      cleanup()
      onDone({ score: Math.max(0, scoreRef.current), details: `Sorted ${sortedRef.current} items in ${title}.` })
    }, [cleanup, onDone, title]),
    setTimeLeft,
  )

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === '1') setMode('paper')
      if (event.key === '2') setMode('plastic')
      if (event.key === '3') setMode('organic')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setMode])

  const spawn = useCallback(() => {
    if (!runningRef.current || !arenaRef.current || !sorterRef.current) return
    const piece = pieces[Math.floor(gsap.utils.random(0, pieces.length, 1))]
    const node = document.createElement('div')
    node.dataset.sort = '1'
    node.dataset.type = piece.type
    node.className = 'pointer-events-none absolute flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl shadow'
    node.textContent = piece.icon
    node.style.left = `${gsap.utils.random(8, Math.max(8, arenaRef.current.clientWidth - 52), 1)}px`
    node.style.top = '-46px'
    arenaRef.current.appendChild(node)

    const tween = gsap.to(node, {
      y: arenaRef.current.clientHeight + 60,
      duration: gsap.utils.random(2.2, 3.5, 0.1),
      ease: 'none',
      onUpdate: () => {
        const a = node.getBoundingClientRect()
        const b = sorterRef.current.getBoundingClientRect()
        const hit = a.left < b.right && a.right > b.left && a.bottom > b.top && a.top < b.bottom
        if (!hit) return
        const isCorrect = node.dataset.type === modeRef.current
        setSorted((p) => p + 1)
        setScore((p) => Math.max(0, p + (isCorrect ? 12 : -7)))
        gsap.to(node, { scale: 0, opacity: 0, duration: 0.16, onComplete: () => node.remove() })
        tween.kill()
      },
      onComplete: () => node.remove(),
    })
    tweensRef.current.add(tween)
    loopsRef.current.spawn = gsap.delayedCall(gsap.utils.random(0.45, 0.9, 0.05), spawn)
  }, [pieces])

  const start = () => {
    cleanup()
    setScore(0)
    setSorted(0)
    setTimeLeft(34)
    setMode('paper')
    runningRef.current = true
    setRunning(true)
    if (arenaRef.current && sorterRef.current) {
      gsap.set(sorterRef.current, {
        x: (arenaRef.current.clientWidth - sorterRef.current.clientWidth) / 2,
      })
    }
    spawn()
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-white/80 p-4 dark:border-emerald-200/20 dark:bg-emerald-950/40">
        <p className="text-sm font-semibold text-ecoText dark:text-slate-100"><FiClock className="mr-1 inline" /> {timeLeft}s · Score {score} · Sorted {sorted}</p>
        <button type="button" onClick={start} className="rounded-full bg-forest px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">{running ? 'Restart' : `Start ${title}`}</button>
      </div>
      <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">{subtitle}</p>
      <div className="flex flex-wrap gap-2">
        {['paper', 'plastic', 'organic'].map((type, idx) => (
          <button key={type} type="button" onClick={() => setMode(type)} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${mode === type ? 'bg-forest text-white' : 'bg-white text-slate-700 dark:bg-emerald-950/50 dark:text-slate-200'}`}>{idx + 1}. {type.toUpperCase()}</button>
        ))}
      </div>
      <div ref={arenaRef} className="relative h-80 overflow-hidden rounded-2xl border border-emerald-200 bg-gradient-to-b from-emerald-100 via-amber-50 to-emerald-200 dark:border-emerald-200/20 dark:from-emerald-900/35 dark:via-emerald-900/30 dark:to-emerald-900/55">
        <div ref={sorterRef} className="absolute bottom-4 left-0 flex h-14 w-40 items-center justify-center rounded-xl bg-slate-900/90 text-sm font-bold text-white">
          BIN: {mode.toUpperCase()}
        </div>
      </div>
    </div>
  )
}

function HabitatRescueGame({ onDone }) {
  const arenaRef = useRef(null)
  const sanctuaryRef = useRef(null)
  const loopsRef = useRef({ spawn: null })
  const threatsRef = useRef([])
  const runningRef = useRef(false)
  const scoreRef = useRef(0)
  const healthRef = useRef(5)
  const [running, setRunning] = useState(false)
  const [timeLeft, setTimeLeft] = useState(32)
  const [score, setScore] = useState(0)
  const [health, setHealth] = useState(5)

  useEffect(() => {
    scoreRef.current = score
    healthRef.current = health
  }, [score, health])

  const cleanup = useCallback(() => {
    loopsRef.current.spawn?.kill()
    loopsRef.current = { spawn: null }
    threatsRef.current.forEach((th) => {
      th.tween?.kill()
      th.node?.remove()
    })
    threatsRef.current = []
  }, [])

  useEffect(() => () => cleanup(), [cleanup])

  const stop = useCallback(
    (reason) => {
      runningRef.current = false
      setRunning(false)
      cleanup()
      onDone({ score: Math.max(0, scoreRef.current), details: `${reason}; sanctuary health ${healthRef.current}/5.` })
    },
    [cleanup, onDone],
  )

  useSimpleTimer(32, running, () => stop('Habitat protected'), setTimeLeft)

  useEffect(() => {
    if (running && health <= 0) stop('Biodiversity collapsed')
  }, [health, running, stop])

  const spawnThreat = useCallback(() => {
    if (!runningRef.current || !arenaRef.current || !sanctuaryRef.current) return
    const arena = arenaRef.current
    const center = sanctuaryRef.current.getBoundingClientRect()
    const arenaRect = arena.getBoundingClientRect()
    const node = document.createElement('button')
    node.type = 'button'
    node.className = 'absolute flex h-10 w-10 items-center justify-center rounded-full bg-rose-100 text-xl shadow'
    node.textContent = ['🔥', '🪓', '🧪', '🗑️'][Math.floor(gsap.utils.random(0, 4, 1))]
    const side = Math.floor(gsap.utils.random(0, 4, 1))
    const px = side % 2 === 0 ? gsap.utils.random(5, arena.clientWidth - 45, 1) : side === 1 ? arena.clientWidth + 30 : -40
    const py = side % 2 === 1 ? gsap.utils.random(5, arena.clientHeight - 45, 1) : side === 0 ? -40 : arena.clientHeight + 30
    node.style.left = `${px}px`
    node.style.top = `${py}px`
    arena.appendChild(node)

    const tx = center.left - arenaRect.left + center.width / 2 - 20
    const ty = center.top - arenaRect.top + center.height / 2 - 20
    const threat = { node, tween: null }
    node.onclick = () => {
      if (!runningRef.current) return
      setScore((p) => p + 10)
      threat.tween?.kill()
      threatsRef.current = threatsRef.current.filter((t) => t !== threat)
      gsap.to(node, { scale: 0, opacity: 0, duration: 0.16, onComplete: () => node.remove() })
    }
    threat.tween = gsap.to(node, {
      x: tx - px,
      y: ty - py,
      duration: gsap.utils.random(1.8, 3.1, 0.1),
      ease: 'power1.in',
      onComplete: () => {
        if (!node.isConnected) return
        setHealth((p) => Math.max(0, p - 1))
        threatsRef.current = threatsRef.current.filter((t) => t !== threat)
        node.remove()
      },
    })
    threatsRef.current.push(threat)
    loopsRef.current.spawn = gsap.delayedCall(gsap.utils.random(0.45, 0.9, 0.05), spawnThreat)
  }, [])

  const start = () => {
    cleanup()
    setScore(0)
    setHealth(5)
    setTimeLeft(32)
    runningRef.current = true
    setRunning(true)
    if (sanctuaryRef.current) {
      gsap.from(sanctuaryRef.current, { scale: 0.7, opacity: 0, duration: 0.3 })
      gsap.to(sanctuaryRef.current, { scale: 1.06, duration: 0.6, repeat: -1, yoyo: true })
    }
    spawnThreat()
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-white/80 p-4 dark:border-emerald-200/20 dark:bg-emerald-950/40">
        <p className="text-sm font-semibold text-ecoText dark:text-slate-100"><FiShield className="mr-1 inline" /> {timeLeft}s · Score {score} · Habitat {health}/5</p>
        <button type="button" onClick={start} className="rounded-full bg-forest px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">{running ? 'Restart' : 'Start Habitat Rescue'}</button>
      </div>
      <div ref={arenaRef} className="relative h-80 overflow-hidden rounded-2xl border border-emerald-200 bg-gradient-to-b from-emerald-100 via-lime-100 to-emerald-200 dark:border-emerald-200/20 dark:from-emerald-900/35 dark:via-emerald-900/45 dark:to-emerald-900/55">
        <div ref={sanctuaryRef} className="absolute left-1/2 top-1/2 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-emerald-500 bg-emerald-200/80 text-3xl">🦌</div>
      </div>
    </div>
  )
}

function SustainableChoiceGame({ onDone }) {
  const cardRef = useRef(null)
  const [running, setRunning] = useState(false)
  const [timeLeft, setTimeLeft] = useState(42)
  const [score, setScore] = useState(0)
  const [idx, setIdx] = useState(0)
  const scoreRef = useRef(0)
  const choices = useMemo(() => [
    { title: 'Morning commute', a: { t: 'Cycle + transit', p: 14 }, b: { t: 'Drive solo', p: -8 } },
    { title: 'Home energy', a: { t: 'LED + unplug idle devices', p: 12 }, b: { t: 'Leave standby load', p: -6 } },
    { title: 'Shopping', a: { t: 'Reusable bag + local produce', p: 13 }, b: { t: 'Single-use plastics', p: -7 } },
    { title: 'Water usage', a: { t: 'Fix leaks and short showers', p: 11 }, b: { t: 'Ignore leaks', p: -8 } },
    { title: 'Food waste', a: { t: 'Compost organics', p: 10 }, b: { t: 'Mixed dumping', p: -7 } },
  ], [])

  useEffect(() => {
    scoreRef.current = score
  }, [score])

  useSimpleTimer(
    42,
    running,
    () => {
      setRunning(false)
      onDone({ score: Math.max(0, scoreRef.current), details: 'Daily sustainable lifestyle decisions completed.' })
    },
    setTimeLeft,
  )

  const start = () => {
    setRunning(true)
    setScore(0)
    setIdx(0)
    setTimeLeft(42)
  }

  const pick = (points) => {
    if (!running || !cardRef.current) return
    setScore((p) => Math.max(0, p + points))
    gsap.timeline().to(cardRef.current, { x: points > 0 ? 70 : -70, opacity: 0, duration: 0.16 }).set(cardRef.current, { x: 0 }).to(cardRef.current, { opacity: 1, duration: 0.18 })
    setIdx((p) => p + 1)
  }
  const c = choices[idx % choices.length]

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-white/80 p-4 dark:border-emerald-200/20 dark:bg-emerald-950/40">
        <p className="text-sm font-semibold text-ecoText dark:text-slate-100"><FiFeather className="mr-1 inline" /> {timeLeft}s · Score {score}</p>
        <button type="button" onClick={start} className="rounded-full bg-forest px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">{running ? 'Restart' : 'Start Living Sprint'}</button>
      </div>
      <div ref={cardRef} className="rounded-2xl border border-emerald-200 bg-white p-5 dark:border-emerald-200/20 dark:bg-emerald-950/40">
        <h3 className="text-xl font-bold text-ecoText dark:text-slate-100">{c.title}</h3>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Pick the lower-impact real-life action.</p>
        <div className="mt-4 grid gap-3">
          <button type="button" onClick={() => pick(c.a.p)} disabled={!running} className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-left text-sm font-semibold text-ecoText hover:border-forest hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-emerald-200/20 dark:bg-emerald-900/30 dark:text-slate-100">{c.a.t}</button>
          <button type="button" onClick={() => pick(c.b.p)} disabled={!running} className="rounded-xl border border-emerald-200 bg-white px-4 py-3 text-left text-sm font-semibold text-ecoText hover:border-rose-400 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-emerald-200/20 dark:bg-emerald-950/30 dark:text-slate-100">{c.b.t}</button>
        </div>
      </div>
    </div>
  )
}

function CleanOceanGame({ onDone }) {
  const oceanRef = useRef(null)
  const basketRef = useRef(null)
  const loopsRef = useRef({ spawn: null })
  const trashRef = useRef([])
  const dragRef = useRef({ node: null, ox: 0, oy: 0 })
  const runningRef = useRef(false)
  const scoreRef = useRef(0)
  const remainingRef = useRef(0)
  const [running, setRunning] = useState(false)
  const [timeLeft, setTimeLeft] = useState(34)
  const [score, setScore] = useState(0)
  const [remaining, setRemaining] = useState(0)

  useEffect(() => {
    scoreRef.current = score
    remainingRef.current = remaining
  }, [score, remaining])

  const cleanup = useCallback(() => {
    loopsRef.current.spawn?.kill()
    loopsRef.current = { spawn: null }
    trashRef.current.forEach((item) => {
      item.floatTween?.kill()
      item.node?.remove()
    })
    trashRef.current = []
    setRemaining(0)
  }, [])
  useEffect(() => () => cleanup(), [cleanup])

  useSimpleTimer(
    34,
    running,
    () => {
      runningRef.current = false
      setRunning(false)
      const penalty = remainingRef.current * 3
      const finalScore = Math.max(0, scoreRef.current - penalty)
      cleanup()
      onDone({ score: finalScore, details: `${scoreRef.current} cleanup points, ${penalty} litter penalty.` })
    },
    setTimeLeft,
  )

  const removeTrash = useCallback((node) => {
    const found = trashRef.current.find((x) => x.node === node)
    if (!found) return
    found.floatTween?.kill()
    trashRef.current = trashRef.current.filter((x) => x.node !== node)
    setRemaining((p) => Math.max(0, p - 1))
    setScore((p) => p + 9)
    gsap.to(node, { scale: 0, opacity: 0, duration: 0.16, onComplete: () => node.remove() })
  }, [])

  const spawn = useCallback(() => {
    if (!runningRef.current || !oceanRef.current) return
    const node = document.createElement('div')
    node.className = 'absolute flex h-10 w-10 cursor-grab items-center justify-center rounded-full bg-white/90 text-xl shadow'
    node.textContent = ['🧴', '🥤', '🛍️', '📦'][Math.floor(gsap.utils.random(0, 4, 1))]
    node.style.left = `${gsap.utils.random(8, Math.max(8, oceanRef.current.clientWidth - 52), 1)}px`
    node.style.top = `${gsap.utils.random(24, Math.max(24, oceanRef.current.clientHeight - 80), 1)}px`
    oceanRef.current.appendChild(node)
    node.onmousedown = (e) => {
      dragRef.current = { node, ox: e.offsetX, oy: e.offsetY }
    }
    node.ontouchstart = () => {
      dragRef.current = { node, ox: 20, oy: 20 }
    }
    const floatTween = gsap.to(node, { x: `+=${gsap.utils.random(-12, 12, 1)}`, y: `+=${gsap.utils.random(-10, 10, 1)}`, duration: gsap.utils.random(1.2, 2.2, 0.1), repeat: -1, yoyo: true, ease: 'sine.inOut' })
    trashRef.current.push({ node, floatTween })
    setRemaining((p) => p + 1)
    loopsRef.current.spawn = gsap.delayedCall(gsap.utils.random(0.55, 1.05, 0.05), spawn)
  }, [])

  useEffect(() => {
    const move = (clientX, clientY) => {
      if (!dragRef.current.node || !oceanRef.current) return
      const rect = oceanRef.current.getBoundingClientRect()
      const x = Math.max(0, Math.min(rect.width - 40, clientX - rect.left - dragRef.current.ox))
      const y = Math.max(0, Math.min(rect.height - 40, clientY - rect.top - dragRef.current.oy))
      gsap.set(dragRef.current.node, { left: x, top: y })
    }
    const pointerUp = () => {
      if (!dragRef.current.node || !basketRef.current) {
        dragRef.current.node = null
        return
      }
      const n = dragRef.current.node.getBoundingClientRect()
      const b = basketRef.current.getBoundingClientRect()
      const hit = n.left < b.right && n.right > b.left && n.bottom > b.top && n.top < b.bottom
      if (hit && runningRef.current) removeTrash(dragRef.current.node)
      dragRef.current.node = null
    }
    const onMouse = (e) => move(e.clientX, e.clientY)
    const onTouch = (e) => e.touches?.[0] && move(e.touches[0].clientX, e.touches[0].clientY)
    window.addEventListener('mousemove', onMouse)
    window.addEventListener('touchmove', onTouch, { passive: true })
    window.addEventListener('mouseup', pointerUp)
    window.addEventListener('touchend', pointerUp)
    return () => {
      window.removeEventListener('mousemove', onMouse)
      window.removeEventListener('touchmove', onTouch)
      window.removeEventListener('mouseup', pointerUp)
      window.removeEventListener('touchend', pointerUp)
    }
  }, [removeTrash])

  const start = () => {
    cleanup()
    setScore(0)
    setTimeLeft(34)
    runningRef.current = true
    setRunning(true)
    if (oceanRef.current) gsap.to(oceanRef.current, { backgroundPosition: '100% 100%', duration: 4.5, repeat: -1, yoyo: true, ease: 'sine.inOut' })
    spawn()
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-white/80 p-4 dark:border-emerald-200/20 dark:bg-emerald-950/40">
        <p className="text-sm font-semibold text-ecoText dark:text-slate-100"><FiDroplet className="mr-1 inline" /> {timeLeft}s · Score {score} · Remaining {remaining}</p>
        <button type="button" onClick={start} className="rounded-full bg-forest px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">{running ? 'Restart' : 'Start Ocean Cleanup'}</button>
      </div>
      <div ref={oceanRef} className="relative h-80 overflow-hidden rounded-2xl border border-sky/40 bg-gradient-to-b from-sky-200 via-sky-300/70 to-cyan-200 dark:border-sky-400/25 dark:from-sky-900/40 dark:via-sky-900/55 dark:to-cyan-900/40">
        <div ref={basketRef} className="absolute bottom-3 right-3 flex h-14 w-24 items-center justify-center rounded-xl bg-emerald-700/90 text-sm font-bold text-white">BIN</div>
      </div>
    </div>
  )
}

function EcoCitySimulatorGame({ onDone }) {
  const cardRef = useRef(null)
  const [step, setStep] = useState(0)
  const [env, setEnv] = useState(0)
  const [budget, setBudget] = useState(0)
  const [trust, setTrust] = useState(0)
  const scenarios = useMemo(() => [
    { t: 'Transport emissions', a: { l: 'Electric buses + bike lanes', e: 28, b: -14, tr: 11 }, b: { l: 'Highway expansion', e: -14, b: -18, tr: -4 } },
    { t: 'Waste policy', a: { l: 'Segregation + recovery center', e: 25, b: -10, tr: 10 }, b: { l: 'Mixed landfill dumping', e: -16, b: -6, tr: -9 } },
    { t: 'Energy resilience', a: { l: 'Solar + storage', e: 24, b: -15, tr: 8 }, b: { l: 'Diesel backup expansion', e: -17, b: -8, tr: -6 } },
    { t: 'Water security', a: { l: 'Rainwater + leak control', e: 21, b: -9, tr: 9 }, b: { l: 'Groundwater over-extraction', e: -12, b: -5, tr: -6 } },
  ], [])
  const done = step >= scenarios.length
  const current = scenarios[step]
  const score = Math.max(0, Math.min(100, Math.round(env * 1.8 + trust - Math.max(0, -budget / 2) + 30)))

  const choose = (opt) => {
    setEnv((p) => p + opt.e); setBudget((p) => p + opt.b); setTrust((p) => p + opt.tr)
    if (cardRef.current) gsap.timeline().to(cardRef.current, { x: opt.e > 0 ? 70 : -70, opacity: 0, duration: 0.16 }).set(cardRef.current, { x: 0 }).to(cardRef.current, { opacity: 1, duration: 0.18 })
    setStep((p) => p + 1)
  }

  return (
    <div className="space-y-4">
      {!done ? (
        <div ref={cardRef} className="rounded-2xl border border-emerald-200 bg-white p-5 dark:border-emerald-200/20 dark:bg-emerald-950/40">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-300">Scenario {step + 1}/{scenarios.length}</p>
          <h3 className="mt-1 text-xl font-bold text-ecoText dark:text-slate-100">{current.t}</h3>
          <div className="mt-4 grid gap-3">
            <button type="button" onClick={() => choose(current.a)} className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-left text-sm font-semibold text-ecoText hover:border-forest hover:bg-emerald-100 dark:border-emerald-200/20 dark:bg-emerald-900/30 dark:text-slate-100">{current.a.l}</button>
            <button type="button" onClick={() => choose(current.b)} className="rounded-xl border border-emerald-200 bg-white px-4 py-3 text-left text-sm font-semibold text-ecoText hover:border-rose-400 hover:bg-rose-50 dark:border-emerald-200/20 dark:bg-emerald-950/30 dark:text-slate-100">{current.b.l}</button>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-5 dark:border-emerald-500/30 dark:bg-emerald-900/30">
          <h3 className="text-xl font-bold text-ecoText dark:text-slate-100">City plan outcome</h3>
          <p className="mt-2 text-sm text-slate-700 dark:text-slate-200">Environment {env} · Budget {budget} · Trust {trust}</p>
          <p className="mt-3 text-lg font-bold text-emerald-800 dark:text-emerald-100">Sustainability Score: {score}/100</p>
          <button type="button" onClick={() => onDone({ score, details: `Env ${env}, budget ${budget}, trust ${trust}.` })} className="mt-4 rounded-full bg-forest px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">Submit City Plan</button>
        </div>
      )}
    </div>
  )
}

function MiniGameArena({ topic, onComplete }) {
  const [result, setResult] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const gameMeta = {
    'climate-action': { title: 'Climate Action Defender', subtitle: 'Catch low-carbon actions, avoid high-emission triggers.', icon: FiWind, component: ClimateActionGame },
    'recycling-sort': { title: 'Recycling Sort Challenge', subtitle: 'Sort waste with real-time bin matching.', icon: FiTrash2, component: RecyclingGame },
    'habitat-rescue': { title: 'Wildlife Habitat Rescue', subtitle: 'Protect sanctuary from threats and habitat loss.', icon: FiShield, component: HabitatRescueGame },
    'sustainable-choice': { title: 'Sustainable Living Sprint', subtitle: 'Choose lower-impact actions in daily life.', icon: FiFeather, component: SustainableChoiceGame },
    'clean-ocean': { title: 'Clean the Ocean', subtitle: 'Drag floating trash to bins with wave motion and timer pressure.', icon: FiDroplet, component: CleanOceanGame },
    'eco-city-sim': { title: 'Eco City Policy Simulator', subtitle: 'Balance real city decisions across environment, trust, and budget.', icon: FiHome, component: EcoCitySimulatorGame },
  }
  const selected = gameMeta[topic.game] || gameMeta['recycling-sort']
  const GameComponent = selected.component

  const finalize = async () => {
    if (!result) return
    setSubmitting(true)
    try {
      await onComplete(result.score)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <MotionSection initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="space-y-4">
      <div className="glass-panel p-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="pill border border-sky/30 bg-sky/20 text-sky-900 dark:border-sky/40 dark:bg-sky/10 dark:text-sky-200"><selected.icon className="mr-1 inline" /> GSAP Lesson Game</span>
          <h1 className="font-display text-3xl font-bold text-ecoText dark:text-slate-100">{selected.title}</h1>
        </div>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{selected.subtitle}</p>
      </div>
      <div className="glass-panel p-6">
        <GameComponent onDone={setResult} />
      </div>
      {result ? (
        <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 dark:border-emerald-500/30 dark:bg-emerald-900/30">
          <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-100"><FiCheckCircle className="mr-1 inline" /> Lesson Game Score: {result.score}</p>
          <p className="mt-1 text-sm text-emerald-800 dark:text-emerald-200">{result.details}</p>
          {result.score < 35 ? <p className="mt-2 text-xs font-semibold text-amber-700 dark:text-amber-200"><FiAlertTriangle className="mr-1 inline" /> Low score, replay recommended for learning mastery.</p> : null}
          <button type="button" onClick={finalize} disabled={submitting} className={`mt-3 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-white ${submitting ? 'bg-slate-400' : 'bg-forest hover:bg-emerald-700'}`}>
            <FiTarget /> {submitting ? 'Saving Score...' : 'Save & Continue'}
          </button>
        </div>
      ) : null}
    </MotionSection>
  )
}

export default MiniGameArena
