// Revised Romanization (국어의 로마자 표기법) computed from the spelling and the standard pronunciation,
// so the learner never depends on the model for it.
const INITIALS = ['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h']
const VOWELS = ['a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i']
// Index = final consonant. In pronunciation only ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅇ occur; other finals mean the input is not a pronunciation.
const FINALS: Record<number, string> = { 0: '', 1: 'k', 4: 'n', 7: 't', 8: 'l', 16: 'm', 17: 'p', 21: 'ng' }
// Tensing is not written in romanization: ㄲ→ㄱ, ㄸ→ㄷ, ㅃ→ㅂ, ㅆ→ㅅ, ㅉ→ㅈ.
const LAX: Record<number, number> = { 1: 0, 4: 3, 8: 7, 10: 9, 13: 12 }
const [L, H] = [5, 18]

const split = (ch: string) => {
  const code = ch.charCodeAt(0) - 0xac00
  if (code < 0 || code > 11171) return null
  return { initial: Math.floor(code / 588), vowel: Math.floor((code % 588) / 28), final: code % 28 }
}

/** Returns '' when the pronunciation doesn't line up with the word, rather than a guess. */
export function romanize(word: string, pronunciation: string, isSinoKorean: boolean): string {
  const said = [...pronunciation.replace(/\s/g, '')].map(split)
  const written = [...word.normalize('NFC')]
  if (said.length !== written.filter((c) => c !== ' ').length || said.includes(null)) return ''

  let out = ''
  let i = 0
  let previousFinal = 0
  for (const ch of written) {
    if (ch === ' ') {
      out += ' '
      previousFinal = 0
      continue
    }
    const spelled = split(ch)
    const next = said[i + 1]
    const nextSpelled = split([...word.replace(/\s/g, '')][i + 1] ?? '')
    const { vowel, ...syllable } = said[i]!
    let { initial, final } = syllable
    if (!spelled) return ''
    if (LAX[initial] === spelled.initial) initial = spelled.initial
    // In nouns such as 축하 and 입학, ㅎ stays visible after ㄱ, ㄷ, ㅂ.
    if (isSinoKorean && spelled.initial === H && initial !== H && [15, 16, 17].includes(initial)) initial = H
    if (isSinoKorean && nextSpelled?.initial === H && next && [15, 16, 17].includes(next.initial) && final === 0)
      final = spelled.final
    if (!(final in FINALS)) return ''
    out += previousFinal === 8 && initial === L ? 'l' : INITIALS[initial]
    // ㅢ is always written "ui", even where it is pronounced ㅣ (예의 [예이] → yeui).
    out += (spelled.vowel === 19 ? 'ui' : VOWELS[vowel]) + FINALS[final]
    previousFinal = final
    i++
  }
  return out
}
