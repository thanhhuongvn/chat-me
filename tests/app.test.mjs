import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import vm from 'node:vm'
import Anthropic from '@anthropic-ai/sdk'
import { DEMO_FILE, buildDemo } from '../scripts/build-demo.mjs'
import { AnswerError, classifyError, normalizeAnswer } from '../netlify/lib/ai.mts'
import { romanize } from '../netlify/lib/romanize.mts'
import { parseRequest } from '../netlify/functions/chat.mts'

for (const file of ['i18n', 'samples']) vm.runInThisContext(await readFile(new URL(`../public/js/${file}.js`, import.meta.url), 'utf8'))
const S = globalThis.HUONGIU_SAMPLES
const I18N = globalThis.HUONGIU_I18N

test('both languages define the same interface texts', () => {
  const shape = (v) => (Array.isArray(v) ? v.length : typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x)])) : typeof v)
  assert.deepEqual(shape(I18N.vi), shape(I18N.ko))
})

test('samples answer the required questions', () => {
  assert.equal(S.find('공부하다 nghĩa là gì?'), 'word|공부하다')
  assert.equal(S.find('향상하다의 뜻과 예문을 알려 주세요.'), 'word|향상하다')
  assert.equal(S.find('Phân biệt 보다 và 구경하다.'), 'compare|0')
  assert.equal(S.find('Từ vựng TOPIK II chủ đề kinh tế.'), 'topic|economy|3|6')
})

test('samples never answer a question they do not cover', () => {
  for (const q of ['사과 nghĩa là gì?', 'đại học là gì?', '작년보다 더워요', '환경과 자연의 차이를 알려 주세요.', '']) assert.equal(S.find(q), null, q)
})

test('every sample word is complete and its examples use the word', () => {
  for (const w of S.words) {
    assert.ok(w.pronunciation && w.romanization && w.meaning_vi && w.def && w.note, w.korean)
    assert.ok(w.level >= 1 && w.level <= 6)
    assert.equal(Boolean(w.hanja), Boolean(w.sino_vietnamese), w.korean)
    assert.ok(w.examples.length >= 2, w.korean)
    // Compare the first syllable without its vowel, which conjugation can change (보다 → 봤어요).
    const stem = w.korean[0].normalize('NFD')[0]
    for (const e of w.examples) assert.ok(e.ko.includes(w.korean[0]) || e.ko.normalize('NFD').includes(stem + '\u116A'), `${w.korean}: ${e.ko}`)
  }
})

test('failures map to a specific, honest code', () => {
  assert.equal(classifyError(new Anthropic.CredentialsError('none')).code, 'credentials_missing')
  assert.equal(classifyError(new Anthropic.APIConnectionTimeoutError()).code, 'timeout')
  assert.equal(classifyError(Anthropic.APIError.generate(429, {}, '', new Headers())).code, 'rate_limited')
  assert.equal(classifyError(Anthropic.APIError.generate(403, {}, '', new Headers())).code, 'auth_rejected')
  assert.equal(classifyError(Anthropic.APIError.generate(503, { error: 'usage_exceeded' }, '', new Headers())).code, 'usage_exceeded')
  assert.equal(classifyError(Anthropic.APIError.generate(500, {}, '', new Headers())).code, 'upstream_error')
  assert.equal(classifyError(new AnswerError('refused', '')).status, 422)
  assert.equal(classifyError(new Error('boom')).code, 'upstream_error')
  for (const code of ['credentials_missing', 'auth_rejected', 'rate_limited', 'usage_exceeded', 'timeout', 'refused', 'bad_output', 'upstream_error']) assert.ok(I18N.ko.errors[code])
})

test('malformed model output is rejected or cleaned', () => {
  assert.throws(() => normalizeAnswer(null), AnswerError)
  assert.throws(() => normalizeAnswer({ intro: '', words: [] }), AnswerError)
  const a = normalizeAnswer({ intro: 'x', words: [{ korean: '맑다', pronunciation: '[막따]', meaning_vi: 'trong', level: 9 }, {}], comparison: { items: ['a', 'b'], rows: [{ aspect: 'x', values: ['1'] }] } })
  assert.equal(a.words.length, 1)
  assert.equal(a.words[0].pronunciation, '막따')
  assert.equal(a.words[0].level, null)
  assert.equal(a.comparison, null)
})

test('chat requests are validated and limited', () => {
  assert.equal(parseRequest({}), null)
  assert.equal(parseRequest({ messages: [{ role: 'assistant', content: 'hi' }] }), null)
  assert.equal(parseRequest({ messages: [{ role: 'user', content: 'a'.repeat(5000) }] }).messages[0].content.length, 1000)
  assert.equal(parseRequest({ messages: [{ role: 'user', content: 'a' }], lang: 'xx' }).lang, 'vi')
})

test('the demo file is current and self-contained', async () => {
  const html = await readFile(DEMO_FILE, 'utf8')
  assert.equal(html, await buildDemo(), 'run: npm run build:demo')
  assert.doesNotMatch(html, /<script src|<link rel="stylesheet"|fonts\.googleapis/)
})

test('romanization follows the official rules', () => {
  for (const w of S.words) assert.equal(romanize(w.korean, w.pronunciation, Boolean(w.hanja)), w.romanization, w.korean)
  for (const [word, said, sino, expected] of [
    ['호전되다', '호전되다', true, 'hojeondoeda'], ['신라', '실라', true, 'silla'], ['축하', '추카', true, 'chukha'], ['입학', '이팍', true, 'iphak'],
    ['좋다', '조타', false, 'jota'], ['같이', '가치', false, 'gachi'], ['환율', '화뉼', true, 'hwanyul'], ['비가 오다', '비가오다', false, 'biga oda'],
    ['무릅쓰다', '무릅쓰다', false, 'mureupsseuda'], ['예의', '예이', true, 'yeui'], ['독립', '동닙', true, 'dongnip'], ['맑다', '막따라', false, ''],
  ]) assert.equal(romanize(word, said, sino), expected, word)
})
