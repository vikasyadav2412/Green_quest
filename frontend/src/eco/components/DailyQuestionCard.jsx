import { useMemo, useState } from 'react'
import { FiCheckCircle, FiFlag, FiHelpCircle, FiXCircle } from 'react-icons/fi'
import { useEco } from '../context/EcoContext'
import { getTodayKey } from '../utils/storage'

function DailyQuestionCard() {
  const { currentUser, getTodayQuestion, submitDailyQuestion } = useEco()
  const todayQuestion = getTodayQuestion()
  const todayKey = getTodayKey()
  const todayRecord = currentUser.progress.dailyQuestions?.[todayKey]
  const [selectedIndex, setSelectedIndex] = useState(null)
  const [feedback, setFeedback] = useState(null)

  const hasAnswered = Boolean(todayRecord)
  const options = todayQuestion?.options || []

  const statusLabel = useMemo(() => {
    if (!todayRecord) return 'Daily question pending'
    return todayRecord.isCorrect ? 'Completed (correct)' : 'Completed (try again tomorrow)'
  }, [todayRecord])

  if (!todayQuestion) {
    return null
  }

  return (
    <article className="glass-panel p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="section-title flex items-center gap-2 text-xl">
          <FiHelpCircle /> Daily Eco Question
        </h2>
        <span className="pill border border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-200/20 dark:bg-emerald-900/30 dark:text-emerald-100">
          <FiFlag className="mr-1 inline" /> {statusLabel}
        </span>
      </div>

      <p className="mt-3 text-sm font-semibold text-ecoText dark:text-slate-100">{todayQuestion.question}</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {options.map((option, index) => (
          <button
            key={option}
            type="button"
            disabled={hasAnswered}
            onClick={() => setSelectedIndex(index)}
            className={`rounded-xl border px-3 py-2 text-left text-sm transition ${
              selectedIndex === index
                ? 'border-forest bg-emerald-50 text-forest dark:bg-emerald-900/40'
                : 'border-emerald-200 bg-white hover:border-forest dark:border-emerald-200/20 dark:bg-emerald-950/30'
            } ${hasAnswered ? 'cursor-not-allowed opacity-70' : ''}`}
          >
            {option}
          </button>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={hasAnswered || selectedIndex === null}
          onClick={() => {
            const result = submitDailyQuestion(selectedIndex)
            setFeedback(result)
          }}
          className={`rounded-full px-4 py-2 text-sm font-semibold text-white ${
            hasAnswered || selectedIndex === null
              ? 'cursor-not-allowed bg-slate-400'
              : 'bg-forest hover:bg-emerald-700'
          }`}
        >
          Submit Daily Answer
        </button>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Correct answer gives +20 XP and protects your streak.
        </p>
      </div>

      {(feedback || todayRecord) && (
        <div
          className={`mt-3 rounded-xl border p-3 text-sm ${
            (feedback?.isCorrect || todayRecord?.isCorrect)
              ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-900/30 dark:text-emerald-100'
              : 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-500/30 dark:bg-rose-900/30 dark:text-rose-100'
          }`}
        >
          {(feedback?.isCorrect || todayRecord?.isCorrect) ? (
            <>
              <FiCheckCircle className="mr-1 inline" /> Great work. Your daily streak is safe.
            </>
          ) : (
            <>
              <FiXCircle className="mr-1 inline" /> Not correct today, but keep learning and come back tomorrow.
            </>
          )}
        </div>
      )}
    </article>
  )
}

export default DailyQuestionCard
