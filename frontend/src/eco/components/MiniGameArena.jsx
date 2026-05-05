import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { gsap } from 'gsap'
import { FiAlertTriangle, FiCheckCircle, FiClock, FiDroplet, FiFeather, FiHome, FiShield, FiTarget, FiTrash2, FiWind } from 'react-icons/fi'
import { apiGames, apiSaveScore } from '../../api/client'
import { useEco } from '../context/EcoContext'

const MotionSection = motion.section

function useSimpleTimer(seconds, running, onDone, setTimeLeft) {
  const timerRef = useRef(null)
  const onDoneRef = useRef(onDone)

  useEffect(() => {
    onDoneRef.current = onDone
  }, [onDone])

  useEffect(() => {
    if (!running) {
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
      return
    }

    let remaining = Number(seconds) || 0
    setTimeLeft(remaining)
    if (timerRef.current) clearInterval(timerRef.current)

    timerRef.current = setInterval(() => {
      remaining = Math.max(0, remaining - 1)
      setTimeLeft(remaining)
      if (remaining <= 0) {
        if (timerRef.current) {
          clearInterval(timerRef.current)
          timerRef.current = null
        }
        onDoneRef.current?.()
      }
    }, 1000)

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
    }
  }, [seconds, running, setTimeLeft])
}

function ClimateActionGame({ onDone }) {
  const arenaRef = useRef(null)
  const catcherRef = useRef(null)
  const loopsRef = useRef({ spawnTimeout: null })
  const runningRef = useRef(false)
  const tweensRef = useRef(new Set())
  const scoreRef = useRef(0)
  const savedRef = useRef(0)
  const wrongRef = useRef(0)
  const spawnGapRef = useRef(1050)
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
    if (loopsRef.current.spawnTimeout) {
      clearTimeout(loopsRef.current.spawnTimeout)
      loopsRef.current.spawnTimeout = null
    }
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

  const spawn = useCallback((gapMs = 1050) => {
    if (!runningRef.current) return
    spawnGapRef.current = gapMs

    const scheduleNext = (nextGapMs) => {
      if (!runningRef.current) return
      loopsRef.current.spawnTimeout = setTimeout(() => spawn(nextGapMs), nextGapMs)
    }

    const arena = arenaRef.current
    const catcher = catcherRef.current
    const nextGapMs = Math.max(450, gapMs - 20)

    if (!arena || !catcher) {
      scheduleNext(nextGapMs)
      return
    }

    try {
      const item = items[Math.floor(gsap.utils.random(0, items.length, 1))]
      const node = document.createElement('div')
      node.dataset.fall = '1'
      node.className = 'pointer-events-none absolute flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl shadow'
      node.textContent = item.icon
      node.style.left = `${gsap.utils.random(8, Math.max(8, arena.clientWidth - 52), 1)}px`
      node.style.top = '-46px'
      arena.appendChild(node)

      let tween = null
      const removeNode = () => {
        if (node.isConnected) node.remove()
        if (tween) tweensRef.current.delete(tween)
      }

      tween = gsap.to(node, {
        y: arena.clientHeight + 60,
        duration: gsap.utils.random(2.3, 3.8, 0.1),
        ease: 'none',
        onUpdate: () => {
          if (!catcherRef.current) return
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
          gsap.to(node, { scale: 0, opacity: 0, duration: 0.16, onComplete: removeNode })
          tween?.kill()
        },
        onComplete: removeNode,
      })

      tweensRef.current.add(tween)
    } catch (error) {
      console.error('ClimateActionGame spawn error:', error)
    } finally {
      scheduleNext(nextGapMs)
    }
  }, [items])

  useEffect(() => {
    if (!running) return undefined
    const watchdog = setInterval(() => {
      if (!runningRef.current || !arenaRef.current) return
      const hasItems = arenaRef.current.querySelectorAll('[data-fall]').length > 0
      const hasSpawner = Boolean(loopsRef.current.spawnTimeout)
      if (!hasItems && !hasSpawner) {
        spawn(spawnGapRef.current)
      }
    }, 1200)
    return () => clearInterval(watchdog)
  }, [running, spawn])

  const start = () => {
    cleanup()
    setScore(0); setSaved(0); setWrong(0); setTimeLeft(36)
    runningRef.current = true
    setRunning(true)
    if (arenaRef.current && catcherRef.current) {
      gsap.set(catcherRef.current, { x: (arenaRef.current.clientWidth - catcherRef.current.clientWidth) / 2 })
    }
    spawn(1050)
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
  const loopsRef = useRef({ spawnTimeout: null })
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
    if (loopsRef.current.spawnTimeout) {
      clearTimeout(loopsRef.current.spawnTimeout)
      loopsRef.current.spawnTimeout = null
    }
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
    if (!runningRef.current) return

    const scheduleNext = () => {
      if (!runningRef.current) return
      const nextGapMs = gsap.utils.random(450, 900, 10)
      loopsRef.current.spawnTimeout = setTimeout(() => spawn(), nextGapMs)
    }

    const arena = arenaRef.current
    const sorter = sorterRef.current
    if (!arena || !sorter) {
      scheduleNext()
      return
    }

    try {
      const piece = pieces[Math.floor(gsap.utils.random(0, pieces.length, 1))]
      const node = document.createElement('div')
      node.dataset.sort = '1'
      node.dataset.type = piece.type
      node.className = 'pointer-events-none absolute flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl shadow'
      node.textContent = piece.icon
      node.style.left = `${gsap.utils.random(8, Math.max(8, arena.clientWidth - 52), 1)}px`
      node.style.top = '-46px'
      arena.appendChild(node)

      let tween = null
      const removeNode = () => {
        if (node.isConnected) node.remove()
        if (tween) tweensRef.current.delete(tween)
      }

      tween = gsap.to(node, {
        y: arena.clientHeight + 60,
        duration: gsap.utils.random(2.2, 3.5, 0.1),
        ease: 'none',
        onUpdate: () => {
          if (!sorterRef.current) return
          const a = node.getBoundingClientRect()
          const b = sorterRef.current.getBoundingClientRect()
          const hit = a.left < b.right && a.right > b.left && a.bottom > b.top && a.top < b.bottom
          if (!hit) return
          const isCorrect = node.dataset.type === modeRef.current
          setSorted((p) => p + 1)
          setScore((p) => Math.max(0, p + (isCorrect ? 12 : -7)))
          gsap.to(node, { scale: 0, opacity: 0, duration: 0.16, onComplete: removeNode })
          tween?.kill()
        },
        onComplete: removeNode,
      })

      tweensRef.current.add(tween)
    } catch (error) {
      console.error(`${title} spawn error:`, error)
    } finally {
      scheduleNext()
    }
  }, [pieces, title])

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
  const loopsRef = useRef({ spawnTimeout: null })
  const threatsRef = useRef([])
  const sanctuaryPulseRef = useRef(null)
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
    if (loopsRef.current.spawnTimeout) {
      clearTimeout(loopsRef.current.spawnTimeout)
      loopsRef.current.spawnTimeout = null
    }
    sanctuaryPulseRef.current?.kill()
    sanctuaryPulseRef.current = null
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
    if (!runningRef.current) return

    const scheduleNext = () => {
      if (!runningRef.current) return
      const nextGapMs = gsap.utils.random(450, 900, 10)
      loopsRef.current.spawnTimeout = setTimeout(() => spawnThreat(), nextGapMs)
    }

    const arena = arenaRef.current
    const sanctuary = sanctuaryRef.current
    if (!arena || !sanctuary) {
      scheduleNext()
      return
    }

    try {
      const center = sanctuary.getBoundingClientRect()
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

      const removeThreat = () => {
        if (node.isConnected) node.remove()
        threatsRef.current = threatsRef.current.filter((t) => t !== threat)
      }

      node.onclick = () => {
        if (!runningRef.current) return
        setScore((p) => p + 10)
        threat.tween?.kill()
        gsap.to(node, { scale: 0, opacity: 0, duration: 0.16, onComplete: removeThreat })
      }

      threat.tween = gsap.to(node, {
        x: tx - px,
        y: ty - py,
        duration: gsap.utils.random(1.8, 3.1, 0.1),
        ease: 'power1.in',
        onComplete: () => {
          if (!node.isConnected) return
          setHealth((p) => Math.max(0, p - 1))
          removeThreat()
        },
      })

      threatsRef.current.push(threat)
    } catch (error) {
      console.error('HabitatRescueGame spawn error:', error)
    } finally {
      scheduleNext()
    }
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
      sanctuaryPulseRef.current = gsap.to(sanctuaryRef.current, { scale: 1.06, duration: 0.6, repeat: -1, yoyo: true })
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
  const arenaRef = useRef(null)
  const playerRef = useRef(null)
  const loopsRef = useRef({ animationFrame: null, lastSpawnAt: 0, gapMs: 950, startedAt: 0 })
  const tweensRef = useRef(new Set())
  const runningRef = useRef(false)
  const scoreRef = useRef(0)
  const capturedRef = useRef(0)
  const missedRef = useRef(0)
  const [running, setRunning] = useState(false)
  const [timeLeft, setTimeLeft] = useState(38)
  const [score, setScore] = useState(0)
  const [captured, setCaptured] = useState(0)
  const [missed, setMissed] = useState(0)

  const habits = useMemo(
    () => [
      { icon: '🚲', kind: 'good' },
      { icon: '💡', kind: 'good' },
      { icon: '🌿', kind: 'good' },
      { icon: '🚰', kind: 'good' },
      { icon: '🛍️', kind: 'good' },
      { icon: '🚗', kind: 'bad' },
      { icon: '🔥', kind: 'bad' },
      { icon: '🧪', kind: 'bad' },
      { icon: '🗑️', kind: 'bad' },
    ],
    [],
  )

  useEffect(() => {
    scoreRef.current = score
    capturedRef.current = captured
    missedRef.current = missed
  }, [score, captured, missed])

  const cleanup = useCallback(() => {
    if (loopsRef.current.animationFrame) {
      window.cancelAnimationFrame(loopsRef.current.animationFrame)
      loopsRef.current.animationFrame = null
    }
    loopsRef.current.lastSpawnAt = 0
    loopsRef.current.gapMs = 950
    loopsRef.current.startedAt = 0
    tweensRef.current.forEach((tween) => tween.kill())
    tweensRef.current.clear()
    arenaRef.current?.querySelectorAll('[data-habit]').forEach((node) => node.remove())
  }, [])

  useEffect(() => () => cleanup(), [cleanup])

  useSimpleTimer(
    38,
    running,
    () => {
      runningRef.current = false
      setRunning(false)
      cleanup()
      onDone({
        score: Math.max(0, scoreRef.current),
        details: `Captured ${capturedRef.current} sustainable actions, missed ${missedRef.current}.`,
      })
    },
    setTimeLeft,
  )

  useEffect(() => {
    const move = (clientX) => {
      if (!runningRef.current || !arenaRef.current || !playerRef.current) return
      const rect = arenaRef.current.getBoundingClientRect()
      const width = playerRef.current.clientWidth
      const x = Math.max(0, Math.min(rect.width - width, clientX - rect.left - width / 2))
      gsap.to(playerRef.current, { x, duration: 0.1, overwrite: true })
    }
    const onMouse = (event) => move(event.clientX)
    const onTouch = (event) => event.touches?.[0] && move(event.touches[0].clientX)
    window.addEventListener('mousemove', onMouse)
    window.addEventListener('touchmove', onTouch, { passive: true })
    return () => {
      window.removeEventListener('mousemove', onMouse)
      window.removeEventListener('touchmove', onTouch)
    }
  }, [])

  const spawnHabit = useCallback(() => {
    if (!runningRef.current) return

    const arena = arenaRef.current
    const player = playerRef.current
    if (!arena || !player) return

    try {
      const habit = habits[Math.floor(gsap.utils.random(0, habits.length, 1))]
      const elapsedSeconds = Math.max(
        0,
        (performance.now() - (loopsRef.current.startedAt || performance.now())) / 1000,
      )
      const minDuration = Math.max(1.15, 2.1 - elapsedSeconds * 0.025)
      const maxDuration = Math.max(minDuration + 0.45, 3.3 - elapsedSeconds * 0.02)
      const node = document.createElement('div')
      node.dataset.habit = habit.kind
      node.className = 'pointer-events-none absolute flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl shadow'
      node.textContent = habit.icon
      node.style.left = `${gsap.utils.random(8, Math.max(8, arena.clientWidth - 52), 1)}px`
      node.style.top = '-48px'
      arena.appendChild(node)

      let tween = null
      const removeNode = () => {
        if (node.isConnected) node.remove()
        if (tween) tweensRef.current.delete(tween)
      }

      tween = gsap.to(node, {
        y: arena.clientHeight + 60,
        duration: gsap.utils.random(minDuration, maxDuration, 0.1),
        ease: 'none',
        onUpdate: () => {
          if (!playerRef.current) return
          const itemRect = node.getBoundingClientRect()
          const playerRect = playerRef.current.getBoundingClientRect()
          const hit =
            itemRect.left < playerRect.right &&
            itemRect.right > playerRect.left &&
            itemRect.bottom > playerRect.top &&
            itemRect.top < playerRect.bottom
          if (!hit) return

          if (habit.kind === 'good') {
            setCaptured((value) => value + 1)
            setScore((value) => value + 12)
          } else {
            setMissed((value) => value + 1)
            setScore((value) => Math.max(0, value - 9))
          }

          gsap.to(node, { scale: 0, opacity: 0, duration: 0.15, onComplete: removeNode })
          tween?.kill()
        },
        onComplete: () => {
          if (habit.kind === 'good') {
            setMissed((value) => value + 1)
            setScore((value) => Math.max(0, value - 4))
          }
          removeNode()
        },
      })

      tweensRef.current.add(tween)
    } catch (error) {
      console.error('SustainableChoiceGame spawn error:', error)
    }
  }, [habits])

  const runSpawnLoop = useCallback((timestamp) => {
    if (!runningRef.current) return

    if (!loopsRef.current.startedAt) loopsRef.current.startedAt = timestamp
    if (!loopsRef.current.lastSpawnAt || timestamp - loopsRef.current.lastSpawnAt >= loopsRef.current.gapMs) {
      spawnHabit()
      loopsRef.current.lastSpawnAt = timestamp
      loopsRef.current.gapMs = Math.max(360, loopsRef.current.gapMs - 18)
    }

    loopsRef.current.animationFrame = window.requestAnimationFrame(runSpawnLoop)
  }, [spawnHabit])

  const start = () => {
    cleanup()
    setRunning(true)
    setScore(0)
    setCaptured(0)
    setMissed(0)
    setTimeLeft(38)
    runningRef.current = true
    loopsRef.current.lastSpawnAt = performance.now()
    loopsRef.current.gapMs = 950
    loopsRef.current.startedAt = loopsRef.current.lastSpawnAt
    if (arenaRef.current && playerRef.current) {
      gsap.set(playerRef.current, {
        x: (arenaRef.current.clientWidth - playerRef.current.clientWidth) / 2,
      })
    }
    spawnHabit()
    loopsRef.current.animationFrame = window.requestAnimationFrame(runSpawnLoop)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-white/80 p-4 dark:border-emerald-200/20 dark:bg-emerald-950/40">
        <p className="text-sm font-semibold text-ecoText dark:text-slate-100"><FiFeather className="mr-1 inline" /> {timeLeft}s · Score {score} · Captured {captured}</p>
        <button type="button" onClick={start} className="rounded-full bg-forest px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">{running ? 'Restart' : 'Start Living Sprint'}</button>
      </div>
      <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">Move the runner and catch good habits (green impact). Avoid harmful habits.</p>
      <div ref={arenaRef} className="relative h-80 overflow-hidden rounded-2xl border border-emerald-200 bg-gradient-to-b from-emerald-100 via-amber-50 to-lime-200 dark:border-emerald-200/20 dark:from-emerald-900/35 dark:via-emerald-900/30 dark:to-emerald-900/55">
        <div ref={playerRef} className="absolute bottom-4 left-0 flex h-14 w-32 items-center justify-center rounded-xl bg-forest/95 text-xs font-bold text-white">ECO RUNNER</div>
      </div>
    </div>
  )
}

function CleanOceanGame({ onDone }) {
  const oceanRef = useRef(null)
  const basketRef = useRef(null)
  const loopsRef = useRef({ spawnTimeout: null })
  const waveTweenRef = useRef(null)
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
    if (loopsRef.current.spawnTimeout) {
      clearTimeout(loopsRef.current.spawnTimeout)
      loopsRef.current.spawnTimeout = null
    }
    waveTweenRef.current?.kill()
    waveTweenRef.current = null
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
    if (dragRef.current.node === node) {
      dragRef.current.node = null
    }
    setRemaining((p) => Math.max(0, p - 1))
    setScore((p) => p + 9)
    gsap.to(node, { scale: 0, opacity: 0, duration: 0.16, onComplete: () => node.remove() })
  }, [])

  const spawn = useCallback(() => {
    if (!runningRef.current) return

    const scheduleNext = () => {
      if (!runningRef.current) return
      const nextGapMs = gsap.utils.random(550, 1050, 10)
      loopsRef.current.spawnTimeout = setTimeout(() => spawn(), nextGapMs)
    }

    const ocean = oceanRef.current
    if (!ocean) {
      scheduleNext()
      return
    }

    try {
      const node = document.createElement('div')
      node.className = 'absolute flex h-10 w-10 cursor-grab items-center justify-center rounded-full bg-white/90 text-xl shadow'
      node.textContent = ['🧴', '🥤', '🛍️', '📦'][Math.floor(gsap.utils.random(0, 4, 1))]
      node.style.left = `${gsap.utils.random(8, Math.max(8, ocean.clientWidth - 52), 1)}px`
      node.style.top = `${gsap.utils.random(24, Math.max(24, ocean.clientHeight - 80), 1)}px`
      ocean.appendChild(node)
      node.onmousedown = (e) => {
        dragRef.current = { node, ox: e.offsetX, oy: e.offsetY }
      }
      node.ontouchstart = () => {
        dragRef.current = { node, ox: 20, oy: 20 }
      }
      const floatTween = gsap.to(node, { x: `+=${gsap.utils.random(-12, 12, 1)}`, y: `+=${gsap.utils.random(-10, 10, 1)}`, duration: gsap.utils.random(1.2, 2.2, 0.1), repeat: -1, yoyo: true, ease: 'sine.inOut' })
      trashRef.current.push({ node, floatTween })
      setRemaining((p) => p + 1)
    } catch (error) {
      console.error('CleanOceanGame spawn error:', error)
    } finally {
      scheduleNext()
    }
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
    setRemaining(0)
    setTimeLeft(34)
    runningRef.current = true
    setRunning(true)
    if (oceanRef.current) {
      waveTweenRef.current = gsap.to(oceanRef.current, { backgroundPosition: '100% 100%', duration: 4.5, repeat: -1, yoyo: true, ease: 'sine.inOut' })
    }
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
  const arenaRef = useRef(null)
  const loopsRef = useRef({ spawnTimeout: null, decayInterval: null })
  const eventsRef = useRef([])
  const runningRef = useRef(false)
  const scoreRef = useRef(0)
  const envRef = useRef(60)
  const budgetRef = useRef(60)
  const trustRef = useRef(60)
  const resolvedRef = useRef(0)
  const [running, setRunning] = useState(false)
  const [timeLeft, setTimeLeft] = useState(40)
  const [score, setScore] = useState(0)
  const [env, setEnv] = useState(60)
  const [budget, setBudget] = useState(60)
  const [trust, setTrust] = useState(60)
  const [resolved, setResolved] = useState(0)

  const cityEvents = useMemo(
    () => [
      { icon: '🚌', label: 'Transit Upgrade', kind: 'policy', delta: { env: 6, budget: -3, trust: 4, score: 14 } },
      { icon: '♻️', label: 'Waste Recovery', kind: 'policy', delta: { env: 5, budget: -2, trust: 3, score: 12 } },
      { icon: '☀️', label: 'Solar Boost', kind: 'policy', delta: { env: 7, budget: -4, trust: 2, score: 15 } },
      { icon: '💧', label: 'Leak Repair', kind: 'policy', delta: { env: 4, budget: -2, trust: 3, score: 11 } },
      { icon: '🏭', label: 'Emission Spike', kind: 'issue', delta: { env: 3, budget: -1, trust: 2, score: 8 } },
      { icon: '🚗', label: 'Traffic Surge', kind: 'issue', delta: { env: 2, budget: -1, trust: 2, score: 7 } },
      { icon: '🗑️', label: 'Dumping Alert', kind: 'issue', delta: { env: 3, budget: -1, trust: 2, score: 8 } },
      { icon: '🚰', label: 'Water Loss', kind: 'issue', delta: { env: 2, budget: -2, trust: 2, score: 7 } },
    ],
    [],
  )

  useEffect(() => {
    scoreRef.current = score
    envRef.current = env
    budgetRef.current = budget
    trustRef.current = trust
    resolvedRef.current = resolved
  }, [score, env, budget, trust, resolved])

  const clamp = (value) => Math.max(0, Math.min(100, value))

  const applyDelta = useCallback((delta) => {
    setEnv((value) => clamp(value + (delta.env || 0)))
    setBudget((value) => clamp(value + (delta.budget || 0)))
    setTrust((value) => clamp(value + (delta.trust || 0)))
    setScore((value) => Math.max(0, value + (delta.score || 0)))
  }, [])

  const cleanup = useCallback(() => {
    if (loopsRef.current.spawnTimeout) {
      clearTimeout(loopsRef.current.spawnTimeout)
      loopsRef.current.spawnTimeout = null
    }
    if (loopsRef.current.decayInterval) {
      clearInterval(loopsRef.current.decayInterval)
      loopsRef.current.decayInterval = null
    }
    eventsRef.current.forEach((event) => {
      if (event.expireTimer) clearTimeout(event.expireTimer)
      event.node?.remove()
    })
    eventsRef.current = []
  }, [])

  useEffect(() => () => cleanup(), [cleanup])

  const stop = useCallback(
    (reason) => {
      runningRef.current = false
      setRunning(false)
      cleanup()
      const statusBonus = Math.round((envRef.current + budgetRef.current + trustRef.current) / 3)
      const finalScore = Math.max(0, scoreRef.current + statusBonus)
      onDone({
        score: finalScore,
        details: `${reason}; Env ${envRef.current}, Budget ${budgetRef.current}, Trust ${trustRef.current}, Resolved ${resolvedRef.current}.`,
      })
    },
    [cleanup, onDone],
  )

  useSimpleTimer(40, running, () => stop('City shift complete'), setTimeLeft)

  useEffect(() => {
    if (!running) return
    if (env <= 0 || budget <= 0 || trust <= 0) {
      stop('City systems destabilized')
    }
  }, [running, env, budget, trust, stop])

  const spawnEvent = useCallback(() => {
    if (!runningRef.current) return

    const scheduleNext = () => {
      if (!runningRef.current) return
      const nextGapMs = gsap.utils.random(520, 980, 10)
      loopsRef.current.spawnTimeout = setTimeout(() => spawnEvent(), nextGapMs)
    }

    const arena = arenaRef.current
    if (!arena) {
      scheduleNext()
      return
    }

    try {
      const event = cityEvents[Math.floor(gsap.utils.random(0, cityEvents.length, 1))]
      const node = document.createElement('button')
      node.type = 'button'
      node.className = `absolute flex h-12 w-12 items-center justify-center rounded-full text-xl shadow ${
        event.kind === 'policy' ? 'bg-emerald-100' : 'bg-rose-100'
      }`
      node.title = event.label
      node.textContent = event.icon
      node.style.left = `${gsap.utils.random(8, Math.max(8, arena.clientWidth - 56), 1)}px`
      node.style.top = `${gsap.utils.random(10, Math.max(10, arena.clientHeight - 64), 1)}px`
      arena.appendChild(node)

      const eventState = { node, expireTimer: null }

      const removeEvent = () => {
        if (eventState.expireTimer) clearTimeout(eventState.expireTimer)
        eventsRef.current = eventsRef.current.filter((item) => item !== eventState)
        if (node.isConnected) node.remove()
      }

      node.onclick = () => {
        if (!runningRef.current) return
        applyDelta(event.delta)
        setResolved((value) => value + 1)
        gsap.to(node, { scale: 0, opacity: 0, duration: 0.14, onComplete: removeEvent })
      }

      const ttlMs = event.kind === 'policy' ? 2600 : 2200
      eventState.expireTimer = setTimeout(() => {
        if (!node.isConnected) return
        if (event.kind === 'issue' && runningRef.current) {
          applyDelta({ env: -6, budget: -4, trust: -5, score: -6 })
        }
        removeEvent()
      }, ttlMs)

      eventsRef.current.push(eventState)
      gsap.fromTo(node, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.2, ease: 'power1.out' })
    } catch (error) {
      console.error('EcoCitySimulatorGame spawn error:', error)
    } finally {
      scheduleNext()
    }
  }, [applyDelta, cityEvents])

  const start = () => {
    cleanup()
    setScore(0)
    setEnv(60)
    setBudget(60)
    setTrust(60)
    setResolved(0)
    setTimeLeft(40)
    runningRef.current = true
    setRunning(true)
    loopsRef.current.decayInterval = setInterval(() => {
      if (!runningRef.current) return
      applyDelta({ env: -1, budget: -1, trust: -1 })
    }, 1000)
    spawnEvent()
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-white/80 p-4 dark:border-emerald-200/20 dark:bg-emerald-950/40">
        <p className="text-sm font-semibold text-ecoText dark:text-slate-100"><FiHome className="mr-1 inline" /> {timeLeft}s · Score {score} · Resolved {resolved}</p>
        <button type="button" onClick={start} className="rounded-full bg-forest px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">{running ? 'Restart' : 'Start City Shift'}</button>
      </div>
      <div className="grid gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 sm:grid-cols-3">
        <div className="rounded-xl border border-emerald-200 bg-white/80 p-2 dark:border-emerald-200/20 dark:bg-emerald-950/30">Environment: {env}/100</div>
        <div className="rounded-xl border border-emerald-200 bg-white/80 p-2 dark:border-emerald-200/20 dark:bg-emerald-950/30">Budget: {budget}/100</div>
        <div className="rounded-xl border border-emerald-200 bg-white/80 p-2 dark:border-emerald-200/20 dark:bg-emerald-950/30">Public Trust: {trust}/100</div>
      </div>
      <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">Click policy and issue events quickly to stabilize your city before systems collapse.</p>
      <div ref={arenaRef} className="relative h-80 overflow-hidden rounded-2xl border border-emerald-200 bg-gradient-to-b from-emerald-100 via-sky-100 to-emerald-200 dark:border-emerald-200/20 dark:from-emerald-900/35 dark:via-emerald-900/30 dark:to-emerald-900/55">
        <div className="absolute left-1/2 top-1/2 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-emerald-500 bg-emerald-200/80 text-3xl">
          🏙️
        </div>
      </div>
    </div>
  )
}

function MiniGameArena({ topic, onComplete }) {
  const { currentUser } = useEco()
  const [result, setResult] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const gameMeta = {
    'climate-action': { title: 'Climate Action Defender', subtitle: 'Catch low-carbon actions, avoid high-emission triggers.', icon: FiWind, component: ClimateActionGame },
    'recycling-sort': { title: 'Recycling Sort Challenge', subtitle: 'Sort waste with real-time bin matching.', icon: FiTrash2, component: RecyclingGame },
    'habitat-rescue': { title: 'Wildlife Habitat Rescue', subtitle: 'Protect sanctuary from threats and habitat loss.', icon: FiShield, component: HabitatRescueGame },
    'sustainable-choice': { title: 'Sustainable Living Sprint', subtitle: 'Move and catch sustainable habits while avoiding harmful actions.', icon: FiFeather, component: SustainableChoiceGame },
    'clean-ocean': { title: 'Clean the Ocean', subtitle: 'Drag floating trash to bins with wave motion and timer pressure.', icon: FiDroplet, component: CleanOceanGame },
    'eco-city-sim': { title: 'Eco City Policy Simulator', subtitle: 'Handle live city events in real-time to keep environment, budget, and trust stable.', icon: FiHome, component: EcoCitySimulatorGame },
  }
  const selected = gameMeta[topic.game] || gameMeta['recycling-sort']
  const GameComponent = selected.component

  const finalize = async () => {
    if (!result) return
    setSubmitting(true)
    try {
      const token = localStorage.getItem('token')
      const numericUserId = Number(currentUser?.id)
      if (token && Number.isInteger(numericUserId) && numericUserId > 0) {
        const gamesData = await apiGames().catch(() => null)
        const matchedGame = (gamesData?.games || []).find((g) => g.id === topic.game || g.slug === topic.game)
        const safeScore = Math.max(0, Math.floor(Number(result.score) || 0))
        if (matchedGame?.dbId) {
          await apiSaveScore({
            game_id: Number(matchedGame.dbId),
            gameId: topic.game,
            score: safeScore,
          })
        } else {
          await apiSaveScore({
            gameId: topic.game,
            score: safeScore,
          })
        }
      }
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
