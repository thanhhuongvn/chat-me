import Anthropic from '@anthropic-ai/sdk'
import { romanize } from './romanize.mts'

// The Netlify AI Gateway supplies the credentials on the server at runtime.
// They are never sent to the browser and never written in this repository.
export const MODEL = 'claude-haiku-5-5'

export type Lang = 'vi' | 'ko'

export type ErrorCode =
  | 'credentials_missing'
  | 'auth_rejected'
  | 'rate_limited'
  | 'usage_exceeded'
  | 'timeout'
  | 'refused'
  | 'bad_output'
  | 'upstream_error'

export class AnswerError extends Error {
  readonly code: ErrorCode
  constructor(code: ErrorCode, message: string) {
    super(message)
    this.code = code
  }
}

const HTTP_STATUS: Record<ErrorCode, number> = {
  credentials_missing: 503,
  auth_rejected: 502,
  rate_limited: 429,
  usage_exceeded: 503,
  timeout: 504,
  refused: 422,
  bad_output: 502,
  upstream_error: 502,
}

/** Turns any failure into a stable code the interface can explain honestly. */
export function classifyError(error: unknown): { code: ErrorCode; status: number } {
  let code: ErrorCode = 'upstream_error'
  if (error instanceof AnswerError) code = error.code
  else if (error instanceof Anthropic.APIConnectionTimeoutError) code = 'timeout'
  else if (error instanceof Anthropic.RateLimitError) code = 'rate_limited'
  else if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError)
    code = 'auth_rejected'
  // AI Gateway's own reply when the account's AI allowance is used up for now.
  else if (error instanceof Anthropic.APIError && (error.error as { error?: unknown } | undefined)?.error === 'usage_exceeded')
    code = 'usage_exceeded'
  // Thrown before any request is sent, when this invocation received no gateway credentials.
  else if (error instanceof Anthropic.CredentialsError) code = 'credentials_missing'
  return { code, status: HTTP_STATUS[code] }
}

/** One very small real model call. Succeeds only if the AI actually responded. */
export async function verifyConnection(): Promise<void> {
  const client = new Anthropic({ timeout: 12_000, maxRetries: 1 })
  await client.messages.create({
    model: MODEL,
    max_tokens: 64,
    output_config: { effort: 'low' },
    messages: [{ role: 'user', content: 'Reply with: OK' }],
  })
}

const PARTS_OF_SPEECH = [
  'noun', 'verb', 'adjective', 'adverb', 'pronoun', 'numeral', 'determiner', 'particle', 'interjection', 'ending',
  'expression',
] as const

const str = (description: string) => ({ type: 'string' as const, description })
const strictObject = (properties: Record<string, unknown>) => ({
  type: 'object' as const,
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
})

const ANSWER_SCHEMA = strictObject({
  intro: str('Direct answer to the question, 1-4 sentences, in the explanation language.'),
  words: {
    type: 'array',
    description: 'Vocabulary cards. Empty only when no Korean word is relevant.',
    items: strictObject({
      korean: str('Dictionary form in Hangul.'),
      pronunciation: str('Standard pronunciation in Hangul after sound changes, without brackets, e.g. 막따 for 맑다.'),
      hanja: str('Hanja for the Sino-Korean part of the word. Empty string for native Korean words, loanwords, or when unsure.'),
      sino_vietnamese: str('Sino-Vietnamese (Hán Việt) reading of that hanja, lowercase. Empty string if there is no hanja.'),
      part_of_speech: { type: 'string', enum: [...PARTS_OF_SPEECH] },
      meaning_vi: str('Precise meaning in Vietnamese. Always Vietnamese.'),
      explanation: str('One short sentence on usage or nuance, in the explanation language. For Korean, a dictionary-style definition.'),
      level: { type: 'integer', enum: [1, 2, 3, 4, 5, 6], description: 'Estimated TOPIK level.' },
      topic: str('Topic of the word, 1-3 words, in the explanation language.'),
      examples: {
        type: 'array',
        description: '2 natural sentences (1 each when listing 4 or more words).',
        items: strictObject({ ko: str('Korean sentence.'), vi: str('Faithful Vietnamese translation.') }),
      },
    }),
  },
  comparison: {
    ...strictObject({
      items: { type: 'array', items: { type: 'string' }, description: 'The Korean words compared, in column order.' },
      rows: {
        type: 'array',
        items: strictObject({
          aspect: str('What is compared, e.g. meaning, nuance, typical objects, formality.'),
          values: { type: 'array', items: { type: 'string' }, description: 'One value per item, same order.' },
        }),
      },
    }),
    description: 'Fill in only when comparing words. Otherwise both arrays are empty.',
  },
  tip: str('Short study tip in the explanation language, or empty string.'),
  followups: {
    type: 'array',
    items: { type: 'string' },
    description: '2-3 short requests written in the voice of the learner, ready to send to the tutor, in the explanation language. Never address the learner.',
  },
})

const systemPrompt = (lang: Lang) => `You are HUONGIU TOPIK AI, a Korean vocabulary tutor for Vietnamese learners preparing for TOPIK (TOPIK I: levels 1-2, TOPIK II: levels 3-6).

Explanation language: ${lang === 'ko' ? 'Korean (polite 해요체 or 합니다체). Write every explanation field in Korean, even when the question is in Vietnamese' : 'Vietnamese. Write every explanation field in Vietnamese, even when the question is in Korean'}. "meaning_vi" and example translations are always Vietnamese.

Content:
- One word asked: one card with 2 examples. Include a related word only if it is needed for the answer.
- Several words asked: one card for each of them.
- Topic list: always exactly 6 different useful words, ordered from easier to harder, 1 example each. If a level range is requested, choose only words whose estimated level is inside it, so skip basic words for levels 5-6.
- Comparison: one card per word, and fill in "comparison" with 3-5 rows. Say when the words are interchangeable and when they are not.
- Follow-up questions refer to the conversation so far. When asked for more examples, write new sentences that have not appeared yet.
- If a Korean word is misspelled or does not exist, say so and suggest the likely intended word. Never invent a word or a meaning.
- If the question is unrelated to Korean, say briefly that you only help with Korean vocabulary and suggest a Korean question.

Accuracy:
- TOPIK does not publish an official level for each word, so "level" is your estimate from how common and how abstract the word is.
- Give hanja only when you are certain. Native Korean words (보다, 배우다, 구경하다, 날씨) have none.
- Apply standard pronunciation rules (경음화, 비음화, 유음화, 구개음화, 연음): 물가(物價) 물까, 약속 약쏙, 금리 금니, 환율(換率) 화뉼, 재활용 재화룡. Link the final consonant when ㄴ is not inserted: 면역 며녁, 면역력 며녕녁.
- Point out false friends between Hán Việt and Vietnamese where useful, e.g. 환경(環境, hoàn cảnh) means "môi trường".
- Example sentences must be natural, grammatical modern Korean at about the level of the word. Vary the endings.`

type Obj = Record<string, unknown>
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v)
const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : [])

/** Checks the model output and keeps only well-formed content. */
export function normalizeAnswer(raw: unknown) {
  if (!isObj(raw)) throw new AnswerError('bad_output', 'Answer is not an object')
  const words = list(raw.words)
    .filter(isObj)
    .map((w) => ({
      korean: text(w.korean),
      pronunciation: text(w.pronunciation).replace(/[[\]ː:]/g, ''),
      romanization: romanize(text(w.korean), text(w.pronunciation).replace(/[[\]ː:]/g, ''), Boolean(text(w.hanja))),
      hanja: text(w.hanja),
      sino_vietnamese: text(w.hanja) ? text(w.sino_vietnamese) : '',
      part_of_speech: PARTS_OF_SPEECH.find((p) => p === w.part_of_speech) ?? 'expression',
      meaning_vi: text(w.meaning_vi),
      explanation: text(w.explanation),
      level: Number.isInteger(w.level) && Number(w.level) >= 1 && Number(w.level) <= 6 ? Number(w.level) : null,
      topic: text(w.topic),
      examples: list(w.examples)
        .filter(isObj)
        .map((e) => ({ ko: text(e.ko), vi: text(e.vi) }))
        .filter((e) => e.ko && e.vi),
    }))
    .filter((w) => w.korean && w.meaning_vi)

  const cmp = isObj(raw.comparison) ? raw.comparison : {}
  const items = list(cmp.items).map(text).filter(Boolean)
  const rows = list(cmp.rows)
    .filter(isObj)
    .map((r) => ({ aspect: text(r.aspect), values: list(r.values).map(text) }))
    .filter((r) => r.aspect && r.values.length === items.length)

  const intro = text(raw.intro)
  if (!intro && !words.length) throw new AnswerError('bad_output', 'Answer is empty')
  return {
    intro,
    words,
    comparison: items.length >= 2 && rows.length ? { items, rows } : null,
    tip: text(raw.tip),
    followups: list(raw.followups).map(text).filter(Boolean).slice(0, 3),
  }
}

export async function answerQuestion(messages: Anthropic.MessageParam[], lang: Lang) {
  const client = new Anthropic({ timeout: 26_000, maxRetries: 1 })
  const result = await client.messages.create({
    model: MODEL,
    max_tokens: 6000,
    // Vocabulary cards don't gain from extended thinking, and it nearly doubled the wait.
    thinking: { type: 'disabled' },
    system: systemPrompt(lang),
    output_config: { effort: 'low', format: { type: 'json_schema', schema: ANSWER_SCHEMA } },
    messages,
  })
  if (result.stop_reason === 'refusal') throw new AnswerError('refused', 'The model declined the request')
  if (result.stop_reason !== 'end_turn') throw new AnswerError('bad_output', `Unexpected stop: ${result.stop_reason}`)
  const body = result.content.map((b) => (b.type === 'text' ? b.text : '')).join('')
  try {
    return normalizeAnswer(JSON.parse(body))
  } catch (error) {
    if (error instanceof AnswerError) throw error
    throw new AnswerError('bad_output', 'Answer is not valid JSON')
  }
}
