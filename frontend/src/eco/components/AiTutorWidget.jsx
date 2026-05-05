import { useEffect, useMemo, useRef, useState } from 'react'
import { FiLoader, FiMessageCircle, FiSend, FiX } from 'react-icons/fi'
import { apiChatAiReply } from '../../api/client'
import { useEco } from '../context/EcoContext'
import { topics } from '../data/learningContent'

const quickPrompts = [
  'Explain climate change simply',
  'How to score better in quizzes?',
  'Give me one daily eco habit',
  'What should I study next?',
]

const DEFAULT_EMPTY_PROMPT_REPLY = 'Please enter something so I can help you.'

const sanitizeText = (value, max = 1000) => String(value || '').replace(/\s+/g, ' ').trim().slice(0, max)
const normalize = (value) => sanitizeText(value, 1000).toLowerCase()
const sanitizeAssistantReply = (value) => sanitizeText(value, 2200)

const extractSubject = (message) => {
  const clean = sanitizeText(message, 300)
  const match = clean.match(/\b(?:what is|what are|define|explain|tell me about)\s+(.+?)(?:\?|$)/i)
  if (match?.[1]) return sanitizeText(match[1], 120)
  return clean.split(/\s+/).slice(0, 4).join(' ')
}

const buildFallbackResponse = (message) => {
  const text = normalize(message)
  const subject = extractSubject(message)
  const climate = topics.find((topic) => topic.id === 'climate-change')
  const recycling = topics.find((topic) => topic.id === 'recycling')

  if (text.includes('climate')) {
    return `Climate change means long-term global warming due to greenhouse gases.\nTip: focus on "${climate?.bulletPoints?.[0] || 'fossil fuel emissions'}" first, then revise impacts and solutions.`
  }
  if (text.includes('quiz') || text.includes('score')) {
    return 'Quiz strategy: read every option, eliminate wrong ones, and review explanations after each attempt. You earn +10 XP per correct answer.'
  }
  if (text.includes('recycle') || text.includes('waste')) {
    return `For recycling: segregate paper, plastic, and organic waste at source.\nStart with this action today: "${recycling?.ecoAction || 'sort waste correctly'}".`
  }
  if (text.includes('air pollution') || text.includes('smog') || text.includes('aqi') || text.includes('air quality')) {
    return 'Air pollution is when harmful gases and tiny particles make the air unsafe to breathe. Major causes are vehicle exhaust, factory smoke, open burning, and dust.'
  }
  if (text.includes('soil')) {
    return 'Soil is the top layer of Earth where plants grow. It contains minerals, organic matter, water, air, and microbes, and it is essential for food production and healthy ecosystems.'
  }
  if (text.includes('next') || text.includes('study')) {
    return 'Best path: Theory -> Quiz (60%+) -> Mini Game -> Daily Question. This gives steady XP, keeps streak alive, and unlocks badges faster.'
  }

  if (subject) {
    return `${subject} is a specific concept that can be explained clearly by its definition, key parts, and real-life use. In simple terms, understand what it is, how it works, and why it is important.`
  }

  return 'I can explain concepts clearly with examples and simple steps. Ask any topic like soil, air pollution, climate change, recycling, or quiz strategy.'
}

function AiTutorWidget() {
  const { currentUser, continueTopicId } = useEco()
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hi! I am your Eco AI Tutor. Ask me concepts, quiz doubts, or game strategy.',
    },
  ])
  const endRef = useRef(null)
  const messageCounter = useRef(1)
  const typingTimerRef = useRef(null)

  const canSend = useMemo(() => sanitizeText(input, 500).length > 0, [input])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, isSending])

  useEffect(
    () => () => {
      if (typingTimerRef.current) {
        clearInterval(typingTimerRef.current)
        typingTimerRef.current = null
      }
    },
    [],
  )

  const animateAssistantText = (messageId, fullText) =>
    new Promise((resolve) => {
      if (typingTimerRef.current) {
        clearInterval(typingTimerRef.current)
        typingTimerRef.current = null
      }

      const text = String(fullText || '').trim()
      if (!text) {
        setMessages((prev) =>
          prev.map((item) =>
            item.id === messageId
              ? { ...item, text: 'Here is a simple approach: define the topic, explain how it works, and share one real-life example. Ask your topic again and I will explain it clearly.' }
              : item,
          ),
        )
        resolve()
        return
      }

      let index = 0
      const charsPerTick = text.length > 280 ? 4 : 2
      const intervalMs = 14

      typingTimerRef.current = setInterval(() => {
        index = Math.min(text.length, index + charsPerTick)
        const nextText = text.slice(0, index)
        setMessages((prev) =>
          prev.map((item) => (item.id === messageId ? { ...item, text: nextText } : item)),
        )

        if (index >= text.length) {
          clearInterval(typingTimerRef.current)
          typingTimerRef.current = null
          resolve()
        }
      }, intervalMs)
    })

  const sendMessage = async (text) => {
    const prompt = sanitizeText(text, 500)
    if (isSending) return
    if (!prompt) {
      messageCounter.current += 1
      const assistantId = `a-${messageCounter.current}`
      setMessages((prev) => [...prev, { id: assistantId, role: 'assistant', text: DEFAULT_EMPTY_PROMPT_REPLY }])
      return
    }

    messageCounter.current += 1
    const userMessage = { id: `u-${messageCounter.current}`, role: 'user', text: prompt }
    messageCounter.current += 1
    const assistantId = `a-${messageCounter.current}`
    const pendingAssistant = { id: assistantId, role: 'assistant', text: '' }

    const history = messages
      .slice(-8)
      .map((entry) => ({ role: entry.role, content: sanitizeText(entry.text, 700) }))
      .filter((entry) => entry.content)

    setMessages((prev) => [...prev, userMessage, pendingAssistant])
    setInput('')
    setIsSending(true)

    try {
      const response = await apiChatAiReply({
        message: prompt,
        topicId: continueTopicId,
        history,
      })

      const aiText = sanitizeAssistantReply(response?.message) || buildFallbackResponse(prompt)
      await animateAssistantText(assistantId, aiText)
    } catch {
      await animateAssistantText(assistantId, buildFallbackResponse(prompt))
    } finally {
      setIsSending(false)
    }
  }

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2 rounded-full bg-forest px-4 py-3 text-sm font-semibold text-white shadow-soft hover:bg-emerald-700"
        >
          <FiMessageCircle /> AI Tutor
        </button>
      )}

      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 flex h-[34rem] w-[22rem] flex-col overflow-hidden rounded-3xl border border-emerald-200 bg-white shadow-2xl dark:border-emerald-200/20 dark:bg-ecoDarkSurface sm:w-[24rem]">
          <div className="flex items-center justify-between bg-gradient-to-r from-forest to-leaf px-4 py-3 text-white">
            <h3 className="font-display text-lg font-bold">Eco AI Tutor</h3>
            <button type="button" onClick={() => setIsOpen(false)} className="rounded-full p-1 hover:bg-white/20">
              <FiX />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-3 dark:bg-ecoDark">
            {messages.map((message) => (
              <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[86%] rounded-2xl px-3 py-2 text-sm whitespace-pre-line ${
                    message.role === 'user'
                      ? 'bg-forest text-white'
                      : 'bg-white text-slate-700 shadow-sm dark:bg-emerald-950/60 dark:text-slate-200'
                  }`}
                >
                  {message.text || (isSending && message.role === 'assistant' ? 'Typing...' : '')}
                </div>
              </div>
            ))}
            {isSending && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-2xl bg-white px-3 py-2 text-xs text-slate-500 shadow-sm dark:bg-emerald-950/60 dark:text-slate-300">
                  <FiLoader className="animate-spin" /> Thinking...
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="border-t border-emerald-100 bg-white p-3 dark:border-emerald-200/10 dark:bg-ecoDarkSurface">
            <div className="mb-2 flex flex-wrap gap-2">
              {quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  disabled={isSending}
                  className="rounded-full border border-emerald-200 px-2.5 py-1 text-xs text-slate-700 hover:bg-emerald-50 dark:border-emerald-200/20 dark:text-slate-200 dark:hover:bg-emerald-900/30"
                >
                  {prompt}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && canSend && !isSending) sendMessage(input)
                }}
                placeholder="Ask your eco question..."
                disabled={isSending}
                className="flex-1 rounded-full border border-emerald-200 px-3 py-2 text-sm outline-none focus:border-forest dark:border-emerald-200/20 dark:bg-ecoDark dark:text-slate-100"
              />
              <button
                type="button"
                disabled={!canSend || isSending}
                onClick={() => sendMessage(input)}
                className={`rounded-full p-2 text-white ${
                  canSend && !isSending ? 'bg-forest hover:bg-emerald-700' : 'cursor-not-allowed bg-slate-400'
                }`}
              >
                {isSending ? <FiLoader className="animate-spin" /> : <FiSend />}
              </button>
            </div>
            <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
              {currentUser?.name ? `Learning with ${currentUser.name}` : 'Eco Tutor mode'} - real-time answers enabled.
            </p>
          </div>
        </div>
      )}
    </>
  )
}

export default AiTutorWidget
