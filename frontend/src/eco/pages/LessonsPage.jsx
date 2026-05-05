import { useEffect, useMemo, useState } from 'react'
import { FiAlertCircle, FiCheckCircle, FiLoader, FiPlayCircle, FiRefreshCw } from 'react-icons/fi'
import { apiLessons, apiMarkLessonVideoWatched } from '../../api/client'

const cleanUrl = (value) => String(value || '').trim()

const getYouTubeEmbedUrl = (value) => {
  const urlText = cleanUrl(value)
  if (!urlText || urlText === '#') return ''

  try {
    const url = new URL(urlText)
    const host = url.hostname.replace(/^www\./, '')
    if (host === 'youtu.be') {
      const id = url.pathname.split('/').filter(Boolean)[0]
      return id ? `https://www.youtube.com/embed/${id}?rel=0` : ''
    }
    if (host.endsWith('youtube.com')) {
      if (url.pathname.startsWith('/embed/')) return urlText
      const id = url.searchParams.get('v')
      return id ? `https://www.youtube.com/embed/${id}?rel=0` : ''
    }
  } catch {
    return ''
  }

  return ''
}

const isPlayableFile = (value) => /^(https?:\/\/|\/)/i.test(cleanUrl(value))

function LessonsPage() {
  const [lessons, setLessons] = useState([])
  const [activeLessonId, setActiveLessonId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [videoError, setVideoError] = useState('')
  const [markingWatched, setMarkingWatched] = useState(false)
  const [watchedIds, setWatchedIds] = useState(() => new Set())

  const activeLesson = useMemo(
    () => lessons.find((lesson) => Number(lesson.id) === Number(activeLessonId)) || lessons[0],
    [lessons, activeLessonId],
  )

  const activeVideoUrl = cleanUrl(activeLesson?.videoUrl || activeLesson?.video_url)
  const youtubeEmbedUrl = getYouTubeEmbedUrl(activeVideoUrl)
  const canUseHtmlVideo = !youtubeEmbedUrl && isPlayableFile(activeVideoUrl)

  const loadLessons = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await apiLessons()
      if (!data?.success) throw new Error(data?.message || 'Could not load lessons.')
      const nextLessons = data.lessons || []
      setLessons(nextLessons)
      setActiveLessonId((current) => current || nextLessons[0]?.id || null)
    } catch (loadError) {
      setError(loadError?.response?.data?.message || loadError.message || 'Could not load lessons.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadLessons()
  }, [])

  useEffect(() => {
    setVideoError('')
  }, [activeLesson?.id])

  const markWatched = async () => {
    if (!activeLesson?.id || markingWatched) return
    setMarkingWatched(true)
    try {
      await apiMarkLessonVideoWatched(activeLesson.id)
      setWatchedIds((prev) => new Set(prev).add(Number(activeLesson.id)))
    } catch {
      setVideoError('Progress could not be saved, but you can continue watching.')
    } finally {
      setMarkingWatched(false)
    }
  }

  if (loading) {
    return (
      <section className="glass-panel flex min-h-[24rem] items-center justify-center p-8">
        <div className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-200">
          <FiLoader className="animate-spin" /> Loading lessons...
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="glass-panel p-6">
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-900/20 dark:text-rose-200">
          <FiAlertCircle className="mr-2 inline" />
          {error}
        </div>
        <button
          type="button"
          onClick={loadLessons}
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-forest px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          <FiRefreshCw /> Retry
        </button>
      </section>
    )
  }

  if (!lessons.length) {
    return (
      <section className="glass-panel p-8 text-center">
        <h1 className="font-display text-3xl font-bold text-ecoText dark:text-slate-100">Lessons</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          No lessons are available yet.
        </p>
      </section>
    )
  }

  return (
    <section className="grid gap-5 lg:grid-cols-[20rem_1fr]">
      <aside className="glass-panel h-fit overflow-hidden p-4">
        <div className="flex items-center justify-between gap-3">
          <h1 className="font-display text-2xl font-bold text-ecoText dark:text-slate-100">Lessons</h1>
          <button
            type="button"
            onClick={loadLessons}
            className="rounded-full border border-emerald-200 bg-white p-2 text-slate-700 hover:bg-emerald-50 dark:border-emerald-200/20 dark:bg-emerald-950/40 dark:text-slate-200"
            aria-label="Refresh lessons"
          >
            <FiRefreshCw />
          </button>
        </div>

        <div className="mt-4 max-h-[calc(100vh-15rem)] space-y-2 overflow-y-auto pr-1">
          {lessons.map((lesson) => {
            const isActive = Number(activeLesson?.id) === Number(lesson.id)
            const isWatched = watchedIds.has(Number(lesson.id)) || lesson.lessonStatus?.videoWatched
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => setActiveLessonId(lesson.id)}
                className={`w-full rounded-2xl border p-3 text-left transition ${
                  isActive
                    ? 'border-forest bg-emerald-50 text-ecoText shadow-card dark:bg-emerald-900/40 dark:text-slate-100'
                    : 'border-emerald-100 bg-white/75 text-slate-700 hover:border-emerald-300 dark:border-emerald-200/10 dark:bg-emerald-950/35 dark:text-slate-200'
                }`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase text-forest dark:text-leaf">
                    {lesson.courseTitle || 'Learning Module'}
                  </span>
                  {isWatched ? <FiCheckCircle className="text-emerald-600" /> : <FiPlayCircle />}
                </span>
                <span className="mt-1 block text-sm font-bold">{lesson.title}</span>
                <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
                  {lesson.duration || 'Self-paced'}
                </span>
              </button>
            )
          })}
        </div>
      </aside>

      <article className="glass-panel overflow-hidden">
        <div className="border-b border-emerald-100 p-5 dark:border-emerald-200/10 sm:p-6">
          <p className="pill border border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-200/20 dark:bg-emerald-900/30 dark:text-emerald-100">
            {activeLesson?.type || 'video'} lesson
          </p>
          <h2 className="mt-3 font-display text-3xl font-extrabold text-ecoText dark:text-slate-100">
            {activeLesson?.title}
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
            {activeLesson?.description || activeLesson?.theoryContent || 'Watch the lesson and review the notes before continuing.'}
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <div className="aspect-video overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 dark:border-emerald-200/10">
            {youtubeEmbedUrl ? (
              <iframe
                key={youtubeEmbedUrl}
                title={activeLesson?.title}
                src={youtubeEmbedUrl}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="h-full w-full"
              />
            ) : canUseHtmlVideo ? (
              <video
                key={activeVideoUrl}
                src={activeVideoUrl}
                controls
                preload="metadata"
                playsInline
                onEnded={markWatched}
                onError={() => setVideoError('This video could not be played. Please check the lesson video URL.')}
                className="h-full w-full bg-black"
              />
            ) : (
              <div className="flex h-full items-center justify-center p-6 text-center text-sm font-semibold text-slate-200">
                No playable video URL is configured for this lesson.
              </div>
            )}
          </div>

          {videoError ? (
            <p className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-900/20 dark:text-amber-100">
              {videoError}
            </p>
          ) : null}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {activeVideoUrl && activeVideoUrl !== '#' ? 'Video loads only when this lesson is opened.' : 'Add a YouTube or uploaded video URL in MySQL to enable playback.'}
            </p>
            <button
              type="button"
              onClick={markWatched}
              disabled={markingWatched || !activeLesson?.id}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-white ${
                markingWatched ? 'cursor-not-allowed bg-slate-400' : 'bg-forest hover:bg-emerald-700'
              }`}
            >
              {markingWatched ? <FiLoader className="animate-spin" /> : <FiCheckCircle />}
              {markingWatched ? 'Saving...' : 'Mark watched'}
            </button>
          </div>
        </div>
      </article>
    </section>
  )
}

export default LessonsPage
