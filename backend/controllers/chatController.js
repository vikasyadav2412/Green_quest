import pool from '../config/database.js';

export const listMessages = async (req, res) => {
  try {
    const room = req.query.room || 'global';
    const limit = Math.min(Number(req.query.limit) || 50, 100);
    const [rows] = await pool.query(
      `SELECT m.id, m.message, m.created_at AS timestamp, m.user_id AS userId, u.name AS userName
       FROM chat_messages m
       JOIN users u ON u.id = m.user_id
       WHERE m.room = ?
       ORDER BY m.id DESC
       LIMIT ?`,
      [room, limit]
    );
    return res.json({ success: true, messages: rows.reverse() });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to load messages' });
  }
};

const cleanText = (value, max = 5000) => String(value || '').replace(/\s+/g, ' ').trim().slice(0, max);

const normalizeHistory = (history) => {
  if (!Array.isArray(history)) return [];
  return history
    .filter((item) => item && (item.role === 'user' || item.role === 'assistant'))
    .map((item) => ({
      role: item.role,
      content: cleanText(item.content, 2000),
    }))
    .filter((item) => item.content.length > 0)
    .slice(-10);
};

const fallbackReply = (message, topicId) => {
  const text = cleanText(message, 1200).toLowerCase();

  if (topicId === 'climate-change' || text.includes('climate')) {
    return [
      'Climate change is long-term warming mainly caused by greenhouse gases from fossil fuels.',
      'Quick action plan: save electricity, use public transport, and reduce food waste.',
      'For your next quiz attempt, revise causes, impacts, and practical mitigation steps.',
    ].join(' ');
  }

  if (topicId === 'recycling' || text.includes('recycl')) {
    return [
      'Use source segregation: paper, plastic, glass/metal, and organic waste in separate bins.',
      'Rinse containers before disposal to improve recyclability and reduce contamination.',
      'In the recycling mini-game, prioritize accuracy first, then speed.',
    ].join(' ');
  }

  if (text.includes('quiz') || text.includes('score')) {
    return [
      'To improve quiz score: read the question twice, eliminate two wrong options, then choose the best evidence-based answer.',
      'After each question, review the explanation and note one key takeaway in one line.',
    ].join(' ');
  }

  return [
    'I can help with theory summaries, quiz reasoning, and game strategy for environmental topics.',
    'Ask me: "Explain this topic simply", "Give 3 exam points", or "How do I win this mini-game?"',
  ].join(' ');
};

const callOpenAI = async ({ message, history, topicId, userName }) => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return { content: fallbackReply(message, topicId), provider: 'fallback' };
  }

  const model = process.env.OPENAI_MODEL || 'gpt-4.1-mini';
  const systemPrompt = [
    'You are Eco AI Tutor for an environmental education platform.',
    'Keep answers accurate, practical, and beginner-friendly.',
    'Use plain language, 4-8 concise sentences, and include one actionable tip.',
    'If user is confused, clarify gently and suggest the next learning step (theory, quiz, or game).',
    'Never provide unsafe, illegal, or harmful guidance.',
    `Current topic id: ${topicId || 'not-provided'}.`,
    `Student name: ${userName || 'Learner'}.`,
  ].join('\n');

  const input = [
    ...history.map((item) => ({
      role: item.role,
      content: [{ type: 'input_text', text: item.content }],
    })),
    {
      role: 'user',
      content: [{ type: 'input_text', text: message }],
    },
  ];

  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      instructions: systemPrompt,
      input,
      max_output_tokens: 280,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const details = await response.text();
    throw new Error(`OpenAI request failed (${response.status}): ${details.slice(0, 400)}`);
  }

  const data = await response.json();
  const content = cleanText(data?.output_text || '');
  if (!content) {
    throw new Error('OpenAI response was empty.');
  }

  return { content, provider: 'openai', model };
};

export const aiTutorReply = async (req, res) => {
  try {
    const message = cleanText(req.body?.message, 2000);
    const topicId = cleanText(req.body?.topicId, 120);
    const history = normalizeHistory(req.body?.history);
    const userName = cleanText(req.user?.name, 120);

    if (!message) {
      return res.status(400).json({ success: false, message: 'Message is required.' });
    }

    const result = await callOpenAI({ message, history, topicId, userName });

    return res.json({
      success: true,
      message: result.content,
      provider: result.provider,
      model: result.model || null,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: 'AI tutor is temporarily unavailable. Please try again in a moment.',
    });
  }
};
