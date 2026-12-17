(() => {
  const chat = document.getElementById('chat')
  const form = document.getElementById('form')
  const input = document.getElementById('input')
  const send = document.getElementById('send')
  const status = document.getElementById('status')
  const demoBanner = document.getElementById('demoBanner')
  const welcome = document.getElementById('welcome')

  const history = [] // { role, content } sent to the server for context
  let demoMode = false
  let busy = false

  const el = (tag, className, text) => {
    const node = document.createElement(tag)
    if (className) node.className = className
    if (text != null) node.textContent = text
    return node
  }

  const scrollDown = () => requestAnimationFrame(() => (chat.scrollTop = chat.scrollHeight))

  const canSpeak = 'speechSynthesis' in window
  const speak = (text) => {
    if (!canSpeak) return
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'ko-KR'
    u.rate = 0.9
    speechSynthesis.speak(u)
  }
  const speakButton = (text) => {
    const b = el('button', 'speak', '🔊')
    b.type = 'button'
    b.title = 'Nghe phát âm'
    b.setAttribute('aria-label', `Nghe phát âm ${text}`)
    b.addEventListener('click', () => speak(text))
    return b
  }

  const setDemo = (on) => {
    demoMode = on
    demoBanner.hidden = !on
    status.classList.toggle('demo', on)
    status.querySelector('b').textContent = on ? 'Chế độ demo' : 'AI sẵn sàng'
  }

  const addUser = (text) => {
    const row = el('div', 'msg user')
    row.appendChild(el('div', 'bubble', text))
    chat.appendChild(row)
    scrollDown()
  }

  const addTyping = () => {
    const row = el('div', 'msg bot')
    const bubble = el('div', 'bubble')
    const dots = el('div', 'typing')
    dots.append(el('span'), el('span'), el('span'))
    bubble.appendChild(dots)
    row.appendChild(bubble)
    chat.appendChild(row)
    scrollDown()
    return row
  }

  const renderWord = (w) => {
    const card = el('article', 'word')
    const head = el('div', 'word-head')
    const left = el('div')
    const ko = el('div', 'word-ko', w.korean)
    ko.lang = 'ko'
    if (canSpeak) ko.appendChild(speakButton(w.korean))
    const rom = el('div', 'word-rom', w.romanization || '')
    if (w.hanja) rom.appendChild(el('em', null, ` · ${w.hanja}`))
    left.append(ko, rom)
    head.append(left)
    if (w.topik_level) head.append(el('span', 'level', w.topik_level))
    card.appendChild(head)

    const meaning = el('p', 'meaning')
    if (w.part_of_speech) meaning.appendChild(el('span', 'pos', w.part_of_speech))
    meaning.append(w.meaning_vi || '')
    card.appendChild(meaning)

    if (Array.isArray(w.examples) && w.examples.length) {
      const list = el('ul', 'examples')
      w.examples.forEach((ex) => {
        const li = el('li')
        const exKo = el('div', 'ex-ko', ex.ko)
        exKo.lang = 'ko'
        if (canSpeak) exKo.appendChild(speakButton(ex.ko))
        li.append(exKo, el('div', 'ex-vi', ex.vi))
        list.appendChild(li)
      })
      card.appendChild(list)
    }
    return card
  }

  const renderAnswer = (row, answer, isDemo) => {
    const bubble = row.querySelector('.bubble')
    bubble.replaceChildren()
    if (isDemo) bubble.appendChild(el('span', 'tag demo', 'DEMO · CÂU TRẢ LỜI MẪU'))
    if (answer.intro) bubble.appendChild(el('p', 'intro', answer.intro))

    const words = Array.isArray(answer.words) ? answer.words : []
    if (words.length) {
      const box = el('div', 'words')
      words.forEach((w) => box.appendChild(renderWord(w)))
      bubble.appendChild(box)
    }
    if (answer.tip) bubble.appendChild(el('div', 'tip', `💡 ${answer.tip}`))

    // Quick follow-ups for the first word
    if (words[0]?.korean) {
      const k = words[0].korean
      const f = el('div', 'followups')
      ;[`Thêm ví dụ với ${k}`, `Từ đồng nghĩa của ${k}`].forEach((q) => {
        const c = el('button', 'chip', q)
        c.type = 'button'
        c.addEventListener('click', () => ask(q))
        f.appendChild(c)
      })
      bubble.appendChild(f)
    }
    scrollDown()
  }

  // Short plain-text version of an answer, kept as conversation context.
  const summarize = (a) =>
    [a.intro, ...(a.words || []).map((w) => `${w.korean} (${w.romanization}): ${w.meaning_vi}`)]
      .filter(Boolean)
      .join('\n')

  const demoAnswer = (text) => {
    const q = text.toLowerCase()
    const hit = window.DEMO_ANSWERS.find((d) => d.keywords.some((k) => q.includes(k.toLowerCase())))
    return hit ? hit.answer : window.DEMO_FALLBACK
  }

  const fetchAnswer = async () => {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: history.slice(-10) }),
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    if (!data.answer) throw new Error('Empty answer')
    return data.answer
  }

  async function ask(text) {
    text = text.trim()
    if (!text || busy) return
    busy = true
    send.disabled = true
    if (welcome) welcome.remove()

    addUser(text)
    history.push({ role: 'user', content: text })
    const row = addTyping()

    let answer
    let isDemo = false
    try {
      answer = await fetchAnswer()
      if (demoMode) setDemo(false)
    } catch (err) {
      console.warn('AI unavailable, using demo answer:', err)
      setDemo(true)
      isDemo = true
      answer = demoAnswer(text)
      await new Promise((r) => setTimeout(r, 350))
    }

    renderAnswer(row, answer, isDemo)
    history.push({ role: 'assistant', content: summarize(answer) })
    busy = false
    send.disabled = false
    input.focus()
  }

  const autosize = () => {
    input.style.height = 'auto'
    input.style.height = Math.min(input.scrollHeight, 140) + 'px'
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault()
    const text = input.value
    input.value = ''
    autosize()
    ask(text)
  })

  input.addEventListener('input', autosize)
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault()
      form.requestSubmit()
    }
  })

  document.getElementById('suggestions').addEventListener('click', (e) => {
    if (e.target.matches('button')) ask(e.target.textContent)
  })
})()
