;(() => {
  const OFFLINE = globalThis.HUONGIU_OFFLINE === true
  const SITE_URL = 'https://chat-me-my5s.netlify.app/'
  const I18N = globalThis.HUONGIU_I18N
  const SAMPLES = globalThis.HUONGIU_SAMPLES
  const $ = (id) => document.getElementById(id)

  const CLIENT_TIMEOUT_MS = 58_000
  const AUTO_RETRY = new Set(['credentials_missing', 'upstream_error', 'bad_output', 'network'])
  const LEVELS = ['all', '1', '3', '5']

  // ---------- State ----------
  const storedLang = () => {
    try { return localStorage.getItem('huongiu-lang') } catch { return null }
  }
  const initialLang = () => {
    const wanted = [new URLSearchParams(location.search).get('lang'), storedLang()].find((l) => l === 'ko' || l === 'vi')
    return wanted || (navigator.language?.startsWith('ko') ? 'ko' : 'vi')
  }
  let lang = initialLang()
  let turns = [] // { question, lang, status: loading | done | error | sample | nosample, answer, sampleId, code, node }
  let busy = false
  let active = null // AbortController of the running request
  let connection = OFFLINE ? 'offline' : 'checking'
  let verifiedAt = null
  let pickedLevel = 'all'
  let pickedTopic = 'economy'

  const t = (key) => I18N[lang][key]
  const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_, k) => values[k])

  const el = (tag, className, text) => {
    const node = document.createElement(tag)
    if (className) node.className = className
    if (text != null) node.textContent = text
    return node
  }
  const button = (className, text, onClick) => {
    const b = el('button', className, text)
    b.type = 'button'
    b.addEventListener('click', onClick)
    return b
  }
  const korean = (tag, className, text) => {
    const node = el(tag, className, text)
    node.lang = 'ko'
    return node
  }

  // ---------- Speech ----------
  const synth = 'speechSynthesis' in window ? window.speechSynthesis : null
  const koreanVoice = () => synth?.getVoices().find((v) => /^ko\b/i.test(v.lang.replace('_', '-')))
  // Some browsers report voices late or not at all, so an empty list means "unknown", not "unsupported".
  const canSpeak = () => Boolean(synth) && (synth.getVoices().length === 0 || Boolean(koreanVoice()))

  let toastTimer
  const toast = (message) => {
    $('toast').textContent = message
    $('toast').hidden = false
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => ($('toast').hidden = true), 6000)
  }

  const speak = (text) => {
    synth.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'ko-KR'
    u.rate = 0.9
    const voice = koreanVoice()
    if (voice) u.voice = voice
    const noStart = setTimeout(() => toast(t('noVoice')), 2500)
    u.onstart = () => clearTimeout(noStart)
    u.onerror = (e) => {
      clearTimeout(noStart)
      if (e.error !== 'interrupted' && e.error !== 'canceled') toast(t('noVoice'))
    }
    synth.speak(u)
  }

  const speakButton = (text) => {
    const b = button('speak', null, () => speak(text))
    b.setAttribute('aria-label', fill(t('listen'), { text }))
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 010 6M18 6.5a7.8 7.8 0 010 11" /></svg>'
    return b
  }

  // ---------- Answers ----------
  const levelGroup = (level) => (level <= 2 ? 'I' : 'II')

  const renderWord = (w, showLevel) => {
    const card = el('article', 'word')
    const head = el('div', 'word-head')
    const title = el('div', 'word-title')
    title.append(korean('h4', 'word-ko', w.korean))
    if (canSpeak()) title.append(speakButton(w.korean))
    head.append(title)
    if (showLevel) {
      const badge = el('span', 'level', w.level ? fill(t('levelBadge'), { group: levelGroup(w.level), level: w.level }) : t('levelUnknown'))
      badge.title = t('levelTitle')
      head.append(badge)
    }
    card.append(head)

    const meaning = el('p', 'meaning')
    meaning.append(el('span', 'pos', t('partOfSpeech')[w.part_of_speech] || ''))
    const vi = el('span', null, w.meaning_vi)
    vi.lang = 'vi'
    meaning.append(vi)
    card.append(meaning)

    const facts = el('dl', 'facts')
    const fact = (label, value, isKorean) => {
      if (!value) return
      const row = el('div')
      row.append(el('dt', null, label), isKorean ? korean('dd', null, value) : el('dd', null, value))
      facts.append(row)
    }
    const spoken = w.pronunciation ? `[${w.pronunciation}]` : ''
    fact(t('pronunciation'), [spoken, w.romanization].filter(Boolean).join(' '), true)
    fact(t('hanja'), w.hanja, true)
    fact(t('sino'), w.sino_vietnamese)
    fact(t('topic'), w.topic)
    card.append(facts)
    if (w.explanation) card.append(el('p', 'explain', w.explanation))

    if (w.examples?.length) {
      const list = el('ul', 'examples')
      w.examples.forEach((ex) => {
        const li = el('li')
        const line = el('div', 'ex-line')
        line.append(korean('p', 'ex-ko', ex.ko))
        if (canSpeak()) line.append(speakButton(ex.ko))
        const viLine = el('p', 'ex-vi', ex.vi)
        viLine.lang = 'vi'
        li.append(line, viLine)
        list.append(li)
      })
      card.append(list)
    }
    return card
  }

  const renderComparison = ({ items, rows }) => {
    const wrap = el('div', 'compare')
    wrap.tabIndex = 0
    wrap.setAttribute('role', 'region')
    wrap.setAttribute('aria-label', t('comparison'))
    const table = el('table')
    table.append(el('caption', null, t('comparison')))
    const headRow = el('tr')
    const corner = el('th', null, t('aspect'))
    corner.scope = 'col'
    headRow.append(corner)
    items.forEach((w) => {
      const th = korean('th', null, w)
      th.scope = 'col'
      headRow.append(th)
    })
    const thead = el('thead')
    thead.append(headRow)
    const tbody = el('tbody')
    rows.forEach((r) => {
      const tr = el('tr')
      const th = el('th', null, r.aspect)
      th.scope = 'row'
      tr.append(th, ...r.values.map((v) => el('td', null, v)))
      tbody.append(tr)
    })
    table.append(thead, tbody)
    wrap.append(table)
    return wrap
  }

  const renderWords = (answer) => {
    const box = el('div', 'words')
    const levels = [...new Set(answer.words.map((w) => w.level))].sort((a, b) => (a || 9) - (b || 9))
    // Lists are grouped under level headings. One or two words keep the level on the card.
    if (answer.words.length < 4) {
      answer.words.forEach((w) => box.append(renderWord(w, true)))
      return box
    }
    levels.forEach((level) => {
      const group = el('section', 'level-group')
      const h = el('h3', null, level ? fill(t('groupTitle'), { group: levelGroup(level), level }) : t('levelUnknown'))
      h.title = t('levelTitle')
      group.append(h)
      answer.words.filter((w) => w.level === level).forEach((w) => group.append(renderWord(w, false)))
      box.append(group)
    })
    return box
  }

  const chips = (questions) => {
    const box = el('div', 'chips')
    questions.forEach((q) => box.append(button('chip', q, () => ask(q))))
    return box
  }

  const renderAnswer = (body, turn) => {
    const isSample = turn.status === 'sample'
    const answer = isSample ? SAMPLES.get(turn.sampleId, lang) : turn.answer
    const shownLang = isSample ? lang : turn.lang
    const content = el('div', 'content')
    content.lang = shownLang
    content.append(el('span', isSample ? 'tag sample' : 'tag', isSample ? t('sampleTag') : t('aiTag')))
    if (answer.intro) content.append(el('p', 'intro', answer.intro))
    if (answer.comparison) content.append(renderComparison(answer.comparison))
    if (answer.words.length) content.append(renderWords(answer))
    if (answer.tip) {
      const tip = el('p', 'tip')
      tip.append(el('b', null, t('tip')), ` ${answer.tip}`)
      content.append(tip)
    }
    body.append(content)
    if (answer.followups?.length) {
      body.append(el('p', 'follow-label', t('followups')), chips(answer.followups))
    }
    if (!isSample && turn.lang !== lang) {
      body.append(button('btn small reask', t('reask'), () => ask(turn.question)))
    }
    if (isSample && !OFFLINE) body.append(button('btn small reask', t('retry'), () => run(turn)))
  }

  const renderLoading = (body, turn) => {
    const box = el('div', 'loading')
    const label = el('p', 'loading-label', turn.retrying ? t('retrying') : turn.slow ? t('loadingSlow') : t('loading'))
    const skeleton = el('div', 'skeleton')
    skeleton.setAttribute('aria-hidden', 'true')
    skeleton.append(el('span'), el('span'), el('span'))
    box.append(label, skeleton)
    body.append(box)
  }

  const renderError = (body, turn) => {
    const box = el('div', 'error')
    box.setAttribute('role', 'alert')
    box.append(el('h3', null, t('errorTitle')), el('p', null, t('errors')[turn.code] || t('errors').upstream_error))
    const row = el('div', 'row')
    row.append(button('btn primary small', t('retry'), () => run(turn)))
    const sampleId = SAMPLES.find(turn.question)
    if (sampleId) {
      row.append(button('btn small', t('showSample'), () => {
        turn.status = 'sample'
        turn.sampleId = sampleId
        renderTurn(turn)
      }))
    }
    box.append(row)
    body.append(box)
  }

  const renderNoSample = (body) => {
    const box = el('div', 'error soft')
    const link = el('a', 'btn small', t('openSite'))
    link.href = SITE_URL
    link.target = '_blank'
    link.rel = 'noopener'
    box.append(el('h3', null, t('noSampleTitle')), el('p', null, t('noSample')), chips(t('suggestions').map(([, q]) => q)))
    const words = el('details')
    words.append(el('summary', null, t('sampleWords')), korean('p', null, SAMPLES.words.map((w) => w.korean).join(', ')))
    box.append(words, link)
    body.append(box)
  }

  const RENDER = { loading: renderLoading, done: renderAnswer, sample: renderAnswer, error: renderError, nosample: renderNoSample }

  const renderTurn = (turn) => {
    const node = el('section', 'turn')
    const q = el('div', 'question')
    q.append(el('span', 'sr-only', `${t('you')}: `), turn.question)
    const body = el('div', 'reply')
    if (turn.status === 'loading') body.setAttribute('aria-busy', 'true')
    RENDER[turn.status](body, turn)
    node.append(q, body)
    if (turn.node?.isConnected) turn.node.replaceWith(node)
    else $('log').append(node)
    turn.node = node
  }

  // Show the start of the newest turn, so long answers are read from the top.
  const reveal = (turn) =>
    requestAnimationFrame(() => {
      if (!turn.node?.isConnected) return
      const chat = $('chat')
      chat.scrollTop += turn.node.getBoundingClientRect().top - chat.getBoundingClientRect().top - 8
    })

  // ---------- AI connection ----------
  const setConnection = (state, at) => {
    connection = state
    if (at) verifiedAt = new Date(at)
    renderStatus()
  }

  const renderStatus = () => {
    const s = $('status')
    s.className = `status ${connection}`
    const time = verifiedAt?.toLocaleTimeString(lang === 'ko' ? 'ko-KR' : 'vi-VN', { hour: '2-digit', minute: '2-digit' })
    const hint = fill(t(`statusHint_${connection}`), { time })
    s.querySelector('b').textContent = t(`status_${connection}`)
    s.title = hint
    s.setAttribute('aria-label', `${t(`status_${connection}`)}. ${hint}`)
    s.disabled = OFFLINE || connection === 'checking'
    $('banner').hidden = connection !== 'offline' && connection !== 'unavailable'
    $('banner').textContent = connection === 'offline' ? t('demoBanner') : t('unavailableBanner')
  }

  const checkConnection = async () => {
    setConnection('checking')
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch('/api/health')
        const data = await res.json()
        if (res.ok && data.status === 'ready') return setConnection('ready', data.verifiedAt)
      } catch { /* handled below: anything but a verified reply counts as not connected */ }
      if (connection !== 'checking') return // a real answer settled the question meanwhile
    }
    setConnection('unavailable')
  }

  const requestAnswer = async (turn, signal) => {
    const request = new AbortController()
    const stop = () => request.abort()
    signal.addEventListener('abort', stop)
    let timedOut = false
    const timer = setTimeout(() => {
      timedOut = true
      stop()
    }, CLIENT_TIMEOUT_MS)
    let res
    let data
    try {
      res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: conversation(turn), lang: turn.lang }),
        signal: request.signal,
      })
      data = await res.json().catch(() => ({}))
    } catch (error) {
      if (signal.aborted) throw error
      throw Object.assign(new Error('request failed'), { code: timedOut ? 'timeout' : 'network' })
    } finally {
      clearTimeout(timer)
      signal.removeEventListener('abort', stop)
    }
    if (res.ok && data.answer) return data.answer
    const fallback = res.status === 429 ? 'rate_limited' : res.status === 504 ? 'timeout' : 'upstream_error'
    throw Object.assign(new Error(`HTTP ${res.status}`), { code: I18N.vi.errors[data.error] ? data.error : fallback })
  }

  // Only real AI answers become context. Samples and failed turns never do.
  const conversation = (current) => {
    const messages = []
    for (const turn of turns) {
      if (turn === current) break
      if (turn.status !== 'done') continue
      const a = turn.answer
      const words = a.words.map((w) => `${w.korean} (${w.meaning_vi}): ${w.examples.map((e) => e.ko).join(' / ')}`)
      messages.push({ role: 'user', content: turn.question }, { role: 'assistant', content: [a.intro, ...words].filter(Boolean).join('\n') })
    }
    return [...messages.slice(-8), { role: 'user', content: current.question }]
  }

  // ---------- Asking ----------
  const setBusy = (on) => {
    busy = on
    $('send').disabled = on
  }

  async function run(turn) {
    if (busy) return
    if (OFFLINE) {
      turn.sampleId = SAMPLES.find(turn.question)
      turn.status = turn.sampleId ? 'sample' : 'nosample'
      renderTurn(turn)
      reveal(turn)
      return
    }
    setBusy(true)
    const controller = new AbortController()
    active = controller
    Object.assign(turn, { status: 'loading', lang, retrying: false, slow: false })
    renderTurn(turn)
    reveal(turn)
    const slow = setTimeout(() => {
      turn.slow = true
      if (turn.status === 'loading') renderTurn(turn)
    }, 7000)

    try {
      try {
        turn.answer = await requestAnswer(turn, controller.signal)
      } catch (error) {
        if (controller.signal.aborted || !AUTO_RETRY.has(error.code)) throw error
        // These failures are usually gone on the next invocation, so try once more before reporting.
        turn.retrying = true
        renderTurn(turn)
        await new Promise((r) => setTimeout(r, 1200))
        if (controller.signal.aborted) throw error
        turn.answer = await requestAnswer(turn, controller.signal)
      }
      turn.status = 'done'
      setConnection('ready', Date.now())
    } catch (error) {
      if (controller.signal.aborted) return
      turn.status = 'error'
      turn.code = error.code || 'upstream_error'
      // Too many requests or a declined question says nothing about the connection itself.
      if (turn.code !== 'rate_limited' && turn.code !== 'refused') setConnection('unavailable')
    } finally {
      clearTimeout(slow)
      if (active === controller) {
        active = null
        setBusy(false)
      }
    }
    renderTurn(turn)
    reveal(turn)
  }

  function ask(question) {
    question = question.trim()
    if (!question || busy) return false
    closeSide()
    $('welcome').hidden = true
    const turn = { question, lang, status: 'loading' }
    turns.push(turn)
    run(turn)
    return true
  }

  const newChat = () => {
    active?.abort()
    active = null
    setBusy(false)
    synth?.cancel()
    turns = []
    $('log').replaceChildren()
    $('welcome').hidden = false
    $('chat').scrollTop = 0
    $('input').value = ''
    autosize()
    closeSide()
    $('input').focus()
  }

  // ---------- Language ----------
  const option = (group, value, label, checked, disabled) => {
    const wrap = el('label', 'option')
    const input = el('input')
    Object.assign(input, { type: 'radio', name: group, value, checked, disabled })
    wrap.append(input, el('span', null, label))
    return wrap
  }

  const renderExplorer = () => {
    $('levels').replaceChildren(...LEVELS.map((l) => option('level', l, t(`level_${l}`), l === pickedLevel)))
    const topics = Object.entries(t('topics')).filter(([key]) => !OFFLINE || SAMPLES.topics.includes(key))
    $('topics').replaceChildren(...topics.map(([key, label]) => option('topic', key, label, key === pickedTopic)))
  }

  const applyLang = () => {
    document.documentElement.lang = lang
    document.title = OFFLINE ? `${t('pageTitle')} · DEMO` : t('pageTitle')
    document.querySelectorAll('[data-i18n]').forEach((n) => (n.textContent = t(n.dataset.i18n)))
    document.querySelectorAll('[data-i18n-label]').forEach((n) => n.setAttribute('aria-label', t(n.dataset.i18nLabel)))
    document.querySelectorAll('[data-i18n-list]').forEach((n) => n.replaceChildren(...t(n.dataset.i18nList).map((s) => el('li', null, s))))
    document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)))
    $('newChat').setAttribute('aria-label', t('newChat'))
    $('input').placeholder = t('placeholder')
    $('footnote').textContent = OFFLINE ? t('footnoteDemo') : t('footnote')
    $('suggestions').replaceChildren(
      ...t('suggestions').map(([kind, q]) => {
        const b = button('suggestion', null, () => ask(q))
        b.append(el('small', null, kind), el('span', null, q))
        return b
      }),
    )
    renderExplorer()
    renderStatus()
    turns.forEach(renderTurn)
  }

  const setLang = (next) => {
    if (next === lang) return
    lang = next
    try { localStorage.setItem('huongiu-lang', lang) } catch { /* private mode: the choice lasts for this visit */ }
    applyLang()
  }

  // ---------- Side panel (tablet and mobile) ----------
  const narrow = matchMedia('(max-width: 1023px)')
  const sideOpen = () => $('side').classList.contains('open')
  const syncSide = () => {
    $('side').inert = narrow.matches && !sideOpen()
    $('backdrop').hidden = !(narrow.matches && sideOpen())
    $('menu').setAttribute('aria-expanded', String(sideOpen()))
  }
  const openSide = () => {
    $('side').classList.add('open')
    syncSide()
    $('closeSide').focus()
  }
  function closeSide() {
    if (!sideOpen()) return
    $('side').classList.remove('open')
    syncSide()
    $('menu').focus()
  }

  // ---------- Events ----------
  const autosize = () => {
    const input = $('input')
    input.style.height = 'auto'
    input.style.height = `${Math.min(input.scrollHeight, 140)}px`
  }

  $('form').addEventListener('submit', (e) => {
    e.preventDefault()
    if (ask($('input').value)) {
      $('input').value = ''
      autosize()
    }
    $('input').focus()
  })
  $('input').addEventListener('input', autosize)
  $('input').addEventListener('keydown', (e) => {
    // keyCode 229 and isComposing: Enter is confirming a Hangul or Vietnamese syllable, not sending.
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) {
      e.preventDefault()
      $('form').requestSubmit()
    }
  })
  $('explorer').addEventListener('change', (e) => {
    if (e.target.name === 'level') pickedLevel = e.target.value
    if (e.target.name === 'topic') pickedTopic = e.target.value
  })
  $('explorer').addEventListener('submit', (e) => {
    e.preventDefault()
    ask(fill(t('exploreAsk'), { level: t(`levelAsk_${pickedLevel}`), topic: t('topics')[pickedTopic] }))
  })
  document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)))
  $('newChat').addEventListener('click', newChat)
  $('status').addEventListener('click', checkConnection)
  $('menu').addEventListener('click', openSide)
  $('closeSide').addEventListener('click', closeSide)
  $('backdrop').addEventListener('click', closeSide)
  narrow.addEventListener('change', syncSide)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeSide()
  })
  $('aboutOpen').addEventListener('click', () => $('about').showModal())
  $('aboutClose').addEventListener('click', () => $('about').close())
  $('about').addEventListener('click', (e) => {
    if (e.target === $('about')) $('about').close()
  })
  // Voices arrive late in some browsers: redraw so the buttons match what the device supports.
  synth?.addEventListener?.('voiceschanged', () => turns.filter((x) => x.status === 'done' || x.status === 'sample').forEach(renderTurn))

  applyLang()
  syncSide()
  if (!OFFLINE) checkConnection()
})()
