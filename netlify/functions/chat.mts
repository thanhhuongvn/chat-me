import type Anthropic from '@anthropic-ai/sdk'
import type { Config } from '@netlify/functions'
import { MODEL, answerQuestion, classifyError, type Lang } from '../lib/ai.mts'

const MAX_QUESTION_CHARS = 1000
const MAX_CONTEXT_CHARS = 3000
const MAX_HISTORY = 10

export function parseRequest(body: unknown): { messages: Anthropic.MessageParam[]; lang: Lang } | null {
  const input = (body ?? {}) as { messages?: unknown; lang?: unknown }
  const messages = (Array.isArray(input.messages) ? input.messages : [])
    .filter((m) => (m?.role === 'user' || m?.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-MAX_HISTORY)
    .map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content.slice(0, m.role === 'user' ? MAX_QUESTION_CHARS : MAX_CONTEXT_CHARS),
    }))
  // The conversation must start and end with a learner turn.
  while (messages.length && messages[0].role !== 'user') messages.shift()
  if (messages.at(-1)?.role !== 'user') return null
  return { messages, lang: input.lang === 'ko' ? 'ko' : 'vi' }
}

export default async (req: Request) => {
  let parsed: ReturnType<typeof parseRequest>
  try {
    parsed = parseRequest(await req.json())
  } catch {
    return Response.json({ error: 'invalid_json' }, { status: 400 })
  }
  if (!parsed) return Response.json({ error: 'question_required' }, { status: 400 })

  try {
    const answer = await answerQuestion(parsed.messages, parsed.lang)
    return Response.json({ answer, model: MODEL }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    const { code, status } = classifyError(error)
    console.error(`AI answer failed [${code}]`, error)
    return Response.json({ error: code }, { status, headers: { 'Cache-Control': 'no-store' } })
  }
}

export const config: Config = {
  path: '/api/chat',
  method: 'POST',
  // Keeps one visitor from using up the project's AI credits.
  rateLimit: { windowSize: 60, windowLimit: 30, aggregateBy: ['ip', 'domain'] },
}
