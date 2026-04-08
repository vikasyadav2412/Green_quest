import { motion } from 'framer-motion'
import { useState } from 'react'
import { FiArrowLeft, FiArrowRight, FiCheck, FiHelpCircle, FiX } from 'react-icons/fi'
import ProgressBar from './ProgressBar'

const MotionArticle = motion.article

function QuizPage({ topic, onBack, onComplete }) {
  const [questionIndex, setQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState(Array(topic.questions.length).fill(null))
  const [revealed, setRevealed] = useState(false)

  const question = topic.questions[questionIndex]
  const selectedIndex = answers[questionIndex]
  const isLastQuestion = questionIndex === topic.questions.length - 1
  const quizProgress = ((questionIndex + 1) / topic.questions.length) * 100

  const handleSelect = (optionIndex) => {
    if (revealed) {
      return
    }

    const nextAnswers = [...answers]
    nextAnswers[questionIndex] = optionIndex
    setAnswers(nextAnswers)
    setRevealed(true)

    const isCorrect = optionIndex === question.answer
    try {
      const audioContext = new window.AudioContext()
      const oscillator = audioContext.createOscillator()
      const gain = audioContext.createGain()
      oscillator.connect(gain)
      gain.connect(audioContext.destination)
      oscillator.type = 'sine'
      oscillator.frequency.value = isCorrect ? 660 : 260
      gain.gain.value = 0.08
      oscillator.start()
      oscillator.stop(audioContext.currentTime + 0.12)
    } catch {
      // Ignore audio failures on restricted environments.
    }
  }

  const goNext = () => {
    if (!revealed) {
      return
    }

    if (isLastQuestion) {
      onComplete(answers)
      return
    }

    setQuestionIndex((current) => current + 1)
    setRevealed(false)
  }

  const getOptionClasses = (optionIndex) => {
    const baseClasses =
      'w-full rounded-2xl border p-4 text-left text-sm transition sm:text-base disabled:cursor-not-allowed'

    if (!revealed) {
      return `${baseClasses} border-emerald-200 bg-white/80 text-slate-700 hover:border-forest hover:bg-emerald-50 dark:border-emerald-200/10 dark:bg-emerald-950/35 dark:text-slate-100 dark:hover:border-leaf dark:hover:bg-emerald-900/45`
    }

    const isCorrect = optionIndex === question.answer
    const isSelected = optionIndex === selectedIndex

    if (isCorrect) {
      return `${baseClasses} border-emerald-500 bg-emerald-100 text-emerald-900 dark:border-emerald-400 dark:bg-emerald-900/55 dark:text-emerald-100`
    }

    if (isSelected && !isCorrect) {
      return `${baseClasses} border-rose-500 bg-rose-100 text-rose-900 dark:border-rose-400 dark:bg-rose-900/40 dark:text-rose-100`
    }

    return `${baseClasses} border-slate-200 bg-slate-100/70 text-slate-600 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-300`
  }

  const selectedIsCorrect = selectedIndex === question.answer

  return (
    <section className="space-y-5">
      <div className="glass-panel p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="pill border border-sky/30 bg-sky/20 text-sky-900 dark:border-sky/40 dark:bg-sky/15 dark:text-sky-200">
              Quiz Module
            </p>
            <h1 className="mt-3 font-display text-3xl font-extrabold text-ecoText dark:text-slate-100 sm:text-4xl">
              {topic.topic} Quiz
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              +10 points for each correct answer
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-white/80 px-4 py-2 text-sm font-semibold text-slate-700 dark:border-emerald-200/20 dark:bg-emerald-950/40 dark:text-slate-200">
            Question {questionIndex + 1} / {topic.questions.length}
          </div>
        </div>

        <div className="mt-5">
          <ProgressBar
            label="Quiz Progress"
            value={quizProgress}
            max={100}
            accent="from-sky to-forest"
          />
        </div>
      </div>

      <MotionArticle
        key={questionIndex}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
        className="glass-panel p-6 sm:p-8"
      >
        <div className="flex items-start gap-3">
          <div className="mt-1 flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-sky to-forest text-white">
            <FiHelpCircle />
          </div>
          <h2 className="font-display text-xl font-bold text-ecoText dark:text-slate-100 sm:text-2xl">
            {question.question}
          </h2>
        </div>

        <div className="mt-5 space-y-3">
          {question.options.map((option, optionIndex) => (
            <button
              key={option}
              type="button"
              onClick={() => handleSelect(optionIndex)}
              disabled={revealed}
              className={getOptionClasses(optionIndex)}
            >
              {option}
            </button>
          ))}
        </div>

        {revealed ? (
          <div
            className={`mt-5 rounded-2xl border p-4 text-sm sm:text-base ${
              selectedIsCorrect
                ? 'border-emerald-500 bg-emerald-100 text-emerald-900 dark:border-emerald-400 dark:bg-emerald-900/50 dark:text-emerald-100'
                : 'border-rose-500 bg-rose-100 text-rose-900 dark:border-rose-400 dark:bg-rose-900/45 dark:text-rose-100'
            }`}
          >
            <div className="flex items-center gap-2 font-semibold">
              {selectedIsCorrect ? <FiCheck /> : <FiX />}
              {selectedIsCorrect ? 'Correct answer' : 'Incorrect answer'}
            </div>
            <p className="mt-2">{question.explanation}</p>
          </div>
        ) : null}
      </MotionArticle>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/85 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-emerald-50 dark:border-emerald-200/20 dark:bg-emerald-950/40 dark:text-slate-200 dark:hover:bg-emerald-900/50"
        >
          <FiArrowLeft />
          Back to Theory
        </button>
        <button
          type="button"
          onClick={goNext}
          disabled={!revealed}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
            revealed
              ? 'bg-forest text-white hover:bg-emerald-700'
              : 'cursor-not-allowed bg-slate-300 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
          }`}
        >
          {isLastQuestion ? 'Finish Quiz' : 'Next Question'}
          <FiArrowRight />
        </button>
      </div>
    </section>
  )
}

export default QuizPage
