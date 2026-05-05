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

const DEFAULT_EMPTY_REPLY = 'Ask any question and I will explain it clearly in simple language.';

const cleanText = (value, max = 5000) => String(value || '').replace(/\s+/g, ' ').trim().slice(0, max);
const normalizeText = (value, max = 5000) => cleanText(value, max).toLowerCase();

const INTENT_RULES = [
  { name: 'definition', keywords: ['what is', 'what are', 'define', 'meaning of', 'explain'] },
  { name: 'how_to', keywords: ['how to', 'how do', 'how does', 'steps', 'way to'] },
  { name: 'why', keywords: ['why', 'reason'] },
  { name: 'comparison', keywords: ['difference', 'compare', 'vs', 'versus', 'better than'] },
  { name: 'list', keywords: ['types of', 'examples of', 'benefits of', 'uses of', 'list'] },
];

const detectIntent = (message, topicId) => {
  const source = normalizeText(`${message} ${topicId || ''}`, 3000);
  if (!source) return { name: 'empty', confidence: 1 };

  let best = { name: 'general', score: 0 };
  for (const rule of INTENT_RULES) {
    const score = rule.keywords.reduce(
      (total, keyword) => total + (source.includes(keyword) ? 1 : 0),
      0
    );
    if (score > best.score) best = { name: rule.name, score };
  }

  if (best.score > 0) {
    return { name: best.name, confidence: Math.min(1, 0.4 + best.score * 0.2) };
  }

  if (source.includes('?')) return { name: 'question', confidence: 0.45 };
  return { name: 'general', confidence: 0.35 };
};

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

const SUBJECT_PATTERNS = [
  /\b(?:what is|what are|define|meaning of|explain)\s+(.+?)(?:\?|$)/i,
  /\b(?:how to|how do i|how does)\s+(.+?)(?:\?|$)/i,
  /\b(?:why is|why are|why does|why do)\s+(.+?)(?:\?|$)/i,
  /\b(?:tell me about)\s+(.+?)(?:\?|$)/i,
];

const STOP_WORDS = new Set([
  'what', 'is', 'are', 'the', 'a', 'an', 'of', 'about', 'to', 'in', 'for', 'on', 'and', 'does', 'do', 'i',
  'you', 'please', 'tell', 'me', 'explain', 'define', 'how', 'why', 'can', 'could', 'would', 'should',
  'with', 'by', 'from', 'at', 'it', 'this', 'that', 'topic'
]);

const toTitleCase = (text) =>
  String(text || '')
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(' ');

const extractSubject = (message) => {
  const cleaned = cleanText(message, 400);
  if (!cleaned) return '';

  for (const pattern of SUBJECT_PATTERNS) {
    const match = cleaned.match(pattern);
    if (match?.[1]) {
      const subject = match[1].replace(/[?.!,]+$/g, '').trim();
      if (subject) return subject;
    }
  }

  const tokens = normalizeText(cleaned, 400)
    .split(/[^a-z0-9.+-]+/)
    .filter((token) => token && !STOP_WORDS.has(token));

  return tokens.slice(0, 4).join(' ').trim();
};

const inferDefinitionFrame = (subject) => {
  const value = normalizeText(subject, 140);

  if (value.includes('soil')) {
    return {
      lead: `${toTitleCase(subject)} is the upper layer of Earth made of minerals, organic matter, water, air, and living microbes.`,
      detail: 'It supports plant growth, nutrient cycling, and food production.',
      relevance: 'Healthy soil is important for agriculture, water retention, and ecosystem stability.',
    };
  }

  if (value.includes('pollution')) {
    return {
      lead: `${toTitleCase(subject)} is the contamination of the environment by harmful substances or energy.`,
      detail: 'It can affect air, water, or soil through emissions, waste, chemicals, and other human activities.',
      relevance: 'Controlling pollution protects health, biodiversity, and long-term environmental quality.',
    };
  }

  if (value.includes('ecosystem') || value.includes('environment')) {
    return {
      lead: `${toTitleCase(subject)} refers to a natural system where living organisms interact with each other and with their surroundings.`,
      detail: 'These interactions include energy flow, nutrient cycles, and habitat relationships.',
      relevance: 'Understanding it helps explain biodiversity, climate balance, and resource sustainability.',
    };
  }

  if (value.includes('energy')) {
    return {
      lead: `${toTitleCase(subject)} is the capacity to do work or produce change in a system.`,
      detail: 'It appears in forms like heat, light, motion, chemical, and electrical energy.',
      relevance: 'Energy concepts are important for understanding technology, environment, and daily life decisions.',
    };
  }

  if (value.includes('cycle') || value.includes('process') || value.endsWith('tion') || value.endsWith('sis')) {
    return {
      lead: `${toTitleCase(subject)} is a process that describes how something changes over time through connected steps.`,
      detail: 'The steps usually involve inputs, transformation, and outputs.',
      relevance: 'Knowing the process helps you predict outcomes and apply the concept correctly.',
    };
  }

  if (value.includes('system') || value.includes('network') || value.includes('model')) {
    return {
      lead: `${toTitleCase(subject)} is a structured system made of connected parts working together.`,
      detail: 'Each part has a role, and the behavior of the whole depends on their interaction.',
      relevance: 'This view helps in analysis, troubleshooting, and better decision making.',
    };
  }

  return {
    lead: `${toTitleCase(subject)} is a concept or entity with a specific meaning and real-world use.`,
    detail: 'You can understand it by identifying what it is, its key components, and how it works.',
    relevance: 'This makes the topic easier to apply in examples, exams, and practical situations.',
  };
};

const looksTooGenericModelReply = (text) => {
  const value = normalizeText(text, 600);
  if (!value) return true;
  return [
    'can be understood as a concept',
    'share one specific part',
    'if you want i can',
    'here is a useful way to answer that question',
  ].some((fragment) => value.includes(fragment));
};

const KNOWLEDGE_HINTS = [
  {
    keys: ['soil'],
    summary:
      'Soil is the top layer of Earth where plants grow. It is a living system, not just dirt.',
    details:
      'It contains mineral particles, organic matter, water, air, and microbes that help cycle nutrients.',
    importance:
      'Healthy soil supports crops, stores water, captures carbon, and protects ecosystems.',
  },
  {
    keys: ['air pollution', 'smog', 'aqi', 'air quality'],
    summary:
      'Air pollution means harmful gases and tiny particles are present in the air at unsafe levels.',
    details:
      'Common sources include vehicle exhaust, factory emissions, open burning, and dust.',
    importance:
      'It affects lungs, heart health, visibility, and climate, so reducing emissions is important.',
  },
  {
    keys: ['climate change', 'global warming', 'greenhouse'],
    summary:
      'Climate change is long-term warming and weather disruption mainly caused by greenhouse gas emissions.',
    details:
      'Burning fossil fuels increases gases like carbon dioxide, which trap heat in the atmosphere.',
    importance:
      'It increases heatwaves, floods, droughts, and ecosystem stress, so mitigation and adaptation both matter.',
  },
  {
    keys: ['recycling', 'waste segregation', 'circular economy'],
    summary:
      'Recycling converts used materials into new products so fewer raw resources are consumed.',
    details:
      'Segregating waste at source keeps paper, plastic, metal, and organic streams cleaner and more usable.',
    importance:
      'It reduces landfill pressure, saves energy, and lowers pollution across the production cycle.',
  },
];

const lookupKnowledgeHint = (message, subject) => {
  const source = normalizeText(`${message} ${subject}`, 500);
  return (
    KNOWLEDGE_HINTS.find((hint) =>
      hint.keys.some((key) => source.includes(normalizeText(key, 80)))
    ) || null
  );
};

const buildLocalAssistantReply = ({ message, topicId, intent, history }) => {
  const subject = extractSubject(message);
  const subjectTitle = toTitleCase(subject || topicId || 'your question');
  const hint = lookupKnowledgeHint(message, subject);
  const intentName = intent?.name || 'general';

  if (intentName === 'empty') {
    return DEFAULT_EMPTY_REPLY;
  }

  if (hint && (intentName === 'definition' || intentName === 'question' || intentName === 'general')) {
    return `${hint.summary} ${hint.details} ${hint.importance}`;
  }

  if (subject && (intentName === 'definition' || intentName === 'question' || intentName === 'general')) {
    const frame = inferDefinitionFrame(subject);
    return `${frame.lead} ${frame.detail} ${frame.relevance}`;
  }

  if (intentName === 'how_to') {
    return [
      `A practical way to approach ${subjectTitle} is:`,
      '1) Start with the basic concept and key terms.',
      '2) Break it into simple cause-effect steps.',
      '3) Apply one real-world example and one actionable step.',
      `If you want, I can now give a short step-by-step guide focused only on ${subjectTitle}.`,
    ].join(' ');
  }

  if (intentName === 'comparison') {
    return [
      `A clear way to compare ${subjectTitle} is to look at purpose, process, and outcome.`,
      'Purpose: what each option is meant to achieve.',
      'Process: how each one works in practice.',
      'Outcome: cost, impact, and long-term result.',
      'Share the exact two items you want compared and I will provide a precise side-by-side comparison.',
    ].join(' ');
  }

  if (intentName === 'why') {
    return [
      `In simple terms, ${subjectTitle} matters because it affects systems around us through cause and effect.`,
      'Usually there is a chain: source -> process -> impact.',
      'When we identify that chain, solutions become easier to design and measure.',
      `If you want, I can explain the chain for ${subjectTitle} in 3 short points.`,
    ].join(' ');
  }

  const lastUserPrompt = history
    .filter((entry) => entry.role === 'user')
    .map((entry) => entry.content)
    .slice(-1)[0];

  if (subject) {
    const frame = inferDefinitionFrame(subject);
    return `${frame.lead} ${frame.detail} ${frame.relevance}`;
  }

  if (lastUserPrompt) {
    return [
      'Here is a useful way to answer that question:',
      'Start with the core definition, then add one real-world example, then conclude with why it is important.',
      'This structure gives clear, human-like explanations for both simple and advanced topics.',
      'Send any specific term and I will explain it directly in simple language.',
    ].join(' ');
  }

  return [
    'Great question. A good explanation should include meaning, key parts, and practical importance.',
    'Share the exact term or sentence you want explained, and I will give a clear answer in simple language.',
  ].join(' ');
};

const safeReply = (candidate, backup) => {
  const text = cleanText(candidate, 2400);
  if (text) return text;
  return cleanText(backup, 2400) || 'Here is a clear explanation based on your question.';
};

const GEMINI_MODEL_FALLBACKS = [
  'gemini-2.0-flash',
  'gemini-2.0-flash-lite',
  'gemini-1.5-flash',
];

const buildAiSystemPrompt = ({ topicId, userName, intent }) =>
  [
    'You are GreenQuest Edu AI Tutor, a friendly learning assistant for environmental education.',
    'Give clear, accurate, context-aware answers in simple language.',
    'Use the recent conversation when it helps, but do not invent user progress or hidden facts.',
    'Prefer concise explanations, examples, and practical next steps.',
    'If an answer is uncertain, say what is uncertain and give a safe learning direction.',
    `Detected user intent: ${intent?.name || 'general'}.`,
    `Current lesson/topic context: ${topicId || 'general GreenQuest learning'}.`,
    `Student name: ${userName || 'Learner'}.`,
  ].join('\n');

const callOpenAi = async ({ message, history, topicId, userName, intent, localBackup }) => {
  const apiKey = cleanText(process.env.OPENAI_API_KEY, 512);
  if (!apiKey) {
    return null;
  }

  const model = cleanText(process.env.OPENAI_MODEL, 100) || 'gpt-4.1-mini';
  const baseUrl = cleanText(process.env.OPENAI_BASE_URL, 300) || 'https://api.openai.com/v1';
  const url = `${baseUrl.replace(/\/+$/g, '')}/chat/completions`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: buildAiSystemPrompt({ topicId, userName, intent }) },
        ...history,
        { role: 'user', content: message },
      ],
      temperature: 0.55,
      max_tokens: 500,
    }),
  });

  if (!response.ok) {
    const details = await response.text();
    throw new Error(`OpenAI request failed (${response.status}): ${details.slice(0, 400)}`);
  }

  const data = await response.json();
  const content = cleanText(data?.choices?.[0]?.message?.content || '');
  return { content: safeReply(content, localBackup), provider: 'openai', model };
};

const callGemini = async ({ message, history, topicId, userName, intent, localBackup }) => {
  const apiKey = cleanText(process.env.GEMINI_API_KEY, 256);

  if (!apiKey) {
    return { content: localBackup, provider: 'local_fallback', model: null };
  }

  const preferredModel = cleanText(process.env.GEMINI_MODEL, 80) || GEMINI_MODEL_FALLBACKS[0];
  const candidateModels = Array.from(new Set([preferredModel, ...GEMINI_MODEL_FALLBACKS]));

  const systemPrompt = buildAiSystemPrompt({ topicId, userName, intent });

  const contents = [
    ...history.map((item) => ({
      role: item.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: item.content }],
    })),
    {
      role: 'user',
      parts: [{ text: message }],
    },
  ];

  let lastError = null;

  for (const model of candidateModels) {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents,
          systemInstruction: {
            parts: [{ text: systemPrompt }],
          },
          generationConfig: {
            maxOutputTokens: 420,
            temperature: 0.55,
          },
        }),
      }
    );

    if (!response.ok) {
      const details = await response.text();
      lastError = new Error(
        `Gemini request failed for ${model} (${response.status}): ${details.slice(0, 400)}`
      );

      // Continue to next candidate model for model issues or temporary quota/service states.
      if (response.status === 404 || response.status === 429 || response.status === 503) {
        continue;
      }

      throw lastError;
    }

    const data = await response.json();
    const content = cleanText(data?.candidates?.[0]?.content?.parts?.[0]?.text || '');
    if (!content) {
      lastError = new Error(`Gemini response was empty for model ${model}.`);
      continue;
    }

    return { content: safeReply(content, localBackup), provider: 'gemini', model };
  }

  throw lastError || new Error('Gemini request failed for all candidate models.');
};

export const aiTutorReply = async (req, res) => {
  const message = cleanText(req.body?.message, 2000);
  const topicId = cleanText(req.body?.topicId, 120);
  const history = normalizeHistory(req.body?.history);
  const userName = cleanText(req.user?.name, 120);
  const intent = detectIntent(message, topicId);

  if (!message) {
    return res.json({
      success: true,
      message: DEFAULT_EMPTY_REPLY,
      provider: 'local_fallback',
      model: null,
      intent: intent.name,
      timestamp: new Date().toISOString(),
    });
  }

  const localBackup = buildLocalAssistantReply({ message, topicId, intent, history });

  try {
    let result = null;
    try {
      result = await callOpenAi({
        message,
        history,
        topicId,
        userName,
        intent,
        localBackup,
      });
    } catch (providerErr) {
      console.error('OpenAI tutor request failed:', providerErr?.message || providerErr);
    }

    if (!result) {
      result = await callGemini({
        message,
        history,
        topicId,
        userName,
        intent,
        localBackup,
      });
    }

    const modelReply = safeReply(result?.content, localBackup);
    const finalReply = looksTooGenericModelReply(modelReply) ? localBackup : modelReply;

    return res.json({
      success: true,
      message: finalReply,
      provider: result.provider || 'local_fallback',
      model: result.model || null,
      intent: intent.name,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error('aiTutorReply failed:', err?.message || err);
    return res.json({
      success: true,
      message: localBackup,
      provider: 'local_fallback',
      model: null,
      intent: intent.name,
      timestamp: new Date().toISOString(),
    });
  }
};
