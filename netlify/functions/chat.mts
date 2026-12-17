import Anthropic from '@anthropic-ai/sdk'
import type { Config } from '@netlify/functions'

type ChatMessage = { role: 'user' | 'assistant'; content: string }

const SYSTEM_PROMPT = `You are HUONGIU TOPIK AI, a friendly Korean–Vietnamese vocabulary tutor for Vietnamese learners preparing for the TOPIK exam (TOPIK I: levels 1–2, TOPIK II: levels 3–6).

Always answer by calling the "answer" tool.
- Write all explanations in Vietnamese. Korean words and example sentences are in Korean (Hangul).
- For each Korean word: give the dictionary form, romanization (Revised Romanization), Hanja if Sino-Korean, part of speech in Vietnamese, a precise Vietnamese meaning, the typical TOPIK level, and 1–2 natural example sentences with Vietnamese translations.
- When asked for a topic list, return 5–8 useful words for that topic (fewer, richer entries are better than many thin ones).
- When asked to compare words, put the comparison in "intro" and include each word in "words".
- If the question is not about Korean, gently steer back to Korean / TOPIK study.
- Be accurate. Keep it concise and encouraging.`

const ANSWER_TOOL: Anthropic.Tool = {
  name: 'answer',
  description: 'Reply to the learner with an explanation and vocabulary cards.',
  input_schema: {
    type: 'object',
    properties: {
      intro: { type: 'string', description: 'Short answer or explanation in Vietnamese (1–4 sentences).' },
      words: {
        type: 'array',
        description: 'Vocabulary cards. Empty if not relevant.',
        items: {
          type: 'object',
          properties: {
            korean: { type: 'string' },
            romanization: { type: 'string' },
            hanja: { type: 'string', description: 'Hanja, or empty string if native Korean.' },
            part_of_speech: { type: 'string', description: 'In Vietnamese, e.g. "Động từ", "Danh từ".' },
            meaning_vi: { type: 'string' },
            topik_level: { type: 'string', description: 'e.g. "TOPIK I · Cấp 1" or "TOPIK II · Cấp 4".' },
            examples: {
              type: 'array',
              items: {
                type: 'object',
                properties: { ko: { type: 'string' }, vi: { type: 'string' } },
                required: ['ko', 'vi'],
              },
            },
          },
          required: ['korean', 'romanization', 'part_of_speech', 'meaning_vi', 'topik_level', 'examples'],
        },
      },
      tip: { type: 'string', description: 'Optional short study tip in Vietnamese, or empty string.' },
    },
    required: ['intro', 'words'],
  },
}

const MAX_MESSAGE_CHARS = 1000
const MAX_HISTORY = 10

export default async (req: Request) => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 })
  }

  let messages: ChatMessage[]
  try {
    const body = await req.json()
    messages = (Array.isArray(body?.messages) ? body.messages : [])
      .filter(
        (m: ChatMessage) =>
          (m?.role === 'user' || m?.role === 'assistant') && typeof m.content === 'string' && m.content.trim(),
      )
      .slice(-MAX_HISTORY)
      .map((m: ChatMessage) => ({ role: m.role, content: m.content.slice(0, MAX_MESSAGE_CHARS) }))
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  // The conversation must start with a user turn.
  while (messages.length && messages[0].role !== 'user') messages.shift()
  if (!messages.length || messages[messages.length - 1].role !== 'user') {
    return Response.json({ error: 'A user message is required' }, { status: 400 })
  }

  try {
    const anthropic = new Anthropic()
    const result = await anthropic.messages.create({
      model: 'claude-haiku-5-5',
      max_tokens: 2000,
      system: SYSTEM_PROMPT,
      tools: [ANSWER_TOOL],
      tool_choice: { type: 'tool', name: 'answer' },
      messages,
    })

    const toolUse = result.content.find((block) => block.type === 'tool_use')
    if (toolUse && toolUse.type === 'tool_use') {
      return Response.json({ answer: toolUse.input })
    }
    const text = result.content
      .map((block) => (block.type === 'text' ? block.text : ''))
      .join('')
      .trim()
    return Response.json({ answer: { intro: text, words: [] } })
  } catch (error) {
    console.error('AI request failed', error)
    return Response.json({ error: 'AI service unavailable' }, { status: 502 })
  }
}

export const config: Config = {
  path: '/api/chat',
  method: 'POST',
}
