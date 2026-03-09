'use client'

import { useEffect, useRef, useState } from 'react'

export default function WaitlistPage() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [count, setCount] = useState<number | null>(null)
  const cursorRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const navRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let mx = 0, my = 0, rx = 0, ry = 0
    const onMove = (e: MouseEvent) => {
      mx = e.clientX; my = e.clientY
      if (cursorRef.current) { cursorRef.current.style.left = mx + 'px'; cursorRef.current.style.top = my + 'px' }
    }
    document.addEventListener('mousemove', onMove)
    const anim = () => {
      rx += (mx - rx) * 0.13; ry += (my - ry) * 0.13
      if (ringRef.current) { ringRef.current.style.left = rx + 'px'; ringRef.current.style.top = ry + 'px' }
      requestAnimationFrame(anim)
    }
    anim()
    return () => document.removeEventListener('mousemove', onMove)
  }, [])

  useEffect(() => {
    const onScroll = () => navRef.current?.classList.toggle('scrolled', window.scrollY > 50)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible') })
    }, { threshold: 0.2 })
    document.querySelectorAll('[data-observe]').forEach(el => io.observe(el))
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const target = 247
    const el = document.getElementById('waitlist-section')
    if (!el) return
    const cObs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        let v = 0
        const step = target / (1800 / 16)
        const t = setInterval(() => {
          v += step
          if (v >= target) { setCount(target); clearInterval(t) } else setCount(Math.floor(v))
        }, 16)
        cObs.disconnect()
      }
    }, { threshold: 0.4 })
    cObs.observe(el)
    return () => cObs.disconnect()
  }, [])

  const addHover = () => ringRef.current?.classList.add('hover')
  const removeHover = () => ringRef.current?.classList.remove('hover')

  const handleSubmit = async () => {
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus('error'); setTimeout(() => setStatus('idle'), 1500); return
    }
    setStatus('loading')
    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      if (res.ok) { setStatus('success'); setCount(c => (c ?? 247) + 1) }
      else setStatus('error')
    } catch { setStatus('error') }
  }

  return (
    <>
      <style>{`
        *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
        :root { --bg:#080808;--surface:#111111;--border:rgba(255,255,255,0.07);--text:#e8e4dc;--muted:rgba(232,228,220,0.5);--accent:#c8a96e;--accent-dim:rgba(200,169,110,0.12);--green:#6eb89e; }
        html { scroll-behavior: smooth; }
        body { background:var(--bg);color:var(--text);font-family:'Zen Kaku Gothic New',sans-serif;font-weight:300;overflow-x:hidden;cursor:none; }
        body::before { content:'';position:fixed;inset:0;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E");pointer-events:none;z-index:1000;opacity:0.35; }
        .cursor { position:fixed;width:7px;height:7px;background:var(--accent);border-radius:50%;pointer-events:none;z-index:9999;transform:translate(-50%,-50%);mix-blend-mode:difference; }
        .cursor-ring { position:fixed;width:28px;height:28px;border:1px solid rgba(200,169,110,0.35);border-radius:50%;pointer-events:none;z-index:9998;transform:translate(-50%,-50%);transition:all 0.16s ease; }
        .cursor-ring.hover { transform:translate(-50%,-50%) scale(1.8);border-color:rgba(200,169,110,0.7); }
        nav { position:fixed;top:0;left:0;right:0;z-index:100;padding:28px 52px;display:flex;justify-content:space-between;align-items:center;transition:all 0.4s; }
        nav.scrolled { background:rgba(8,8,8,0.88);backdrop-filter:blur(16px);border-bottom:1px solid var(--border);padding:20px 52px; }
        .logo { font-family:'Space Mono',monospace;font-size:17px;letter-spacing:0.18em;color:var(--accent);text-decoration:none;display:flex;align-items:center;gap:10px; }
        .logo-svg { width:20px;height:20px;animation:spin 10s linear infinite; }
        @keyframes spin { to { transform:rotate(360deg); } }
        .nav-badge { font-family:'Space Mono',monospace;font-size:10px;letter-spacing:0.2em;color:var(--muted);text-transform:uppercase;border:1px solid var(--border);padding:5px 12px; }
        .hero { min-height:100vh;display:grid;place-items:center;padding:120px 52px 80px;position:relative;overflow:hidden; }
        .hero-glow { position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 55% 45% at 65% 35%,rgba(200,169,110,0.055) 0%,transparent 65%),radial-gradient(ellipse 35% 50% at 15% 75%,rgba(110,184,158,0.025) 0%,transparent 60%); }
        .hero-grid { position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(to right,var(--border) 1px,transparent 1px),linear-gradient(to bottom,var(--border) 1px,transparent 1px);background-size:80px 80px;mask-image:radial-gradient(ellipse 80% 80% at 50% 50%,black 0%,transparent 70%);opacity:0.4; }
        .hero-inner { max-width:780px;text-align:center;position:relative;z-index:1; }
        .hero-eyebrow { font-family:'Space Mono',monospace;font-size:10px;letter-spacing:0.35em;color:var(--accent);text-transform:uppercase;margin-bottom:36px;opacity:0;animation:fadeUp 0.7s 0.2s forwards;display:flex;align-items:center;justify-content:center;gap:14px; }
        .hero-eyebrow::before,.hero-eyebrow::after { content:'';width:40px;height:1px;background:var(--accent);opacity:0.5; }
        .hero-title { font-family:'Noto Serif JP',serif;font-weight:300;font-size:clamp(38px,5.5vw,74px);line-height:1.3;margin-bottom:36px;opacity:0;animation:fadeUp 0.9s 0.4s forwards; }
        .hero-title .accent-line { color:var(--accent);display:block;font-weight:400; }
        .hero-sub { font-size:clamp(14px,1.6vw,16px);line-height:2;color:var(--muted);max-width:480px;margin:0 auto 52px;opacity:0;animation:fadeUp 1s 0.6s forwards; }
        .hero-cta-group { display:flex;flex-direction:column;align-items:center;gap:16px;opacity:0;animation:fadeUp 1s 0.8s forwards; }
        .cta-primary { display:inline-flex;align-items:center;gap:14px;background:var(--accent);color:#080808;text-decoration:none;padding:16px 36px;font-family:'Space Mono',monospace;font-size:12px;letter-spacing:0.2em;transition:all 0.25s;position:relative;overflow:hidden; }
        .cta-primary::before { content:'';position:absolute;inset:0;background:rgba(255,255,255,0.2);transform:translateX(-100%);transition:transform 0.3s; }
        .cta-primary:hover::before { transform:translateX(0); }
        .cta-primary:hover { transform:translateY(-2px);box-shadow:0 12px 40px rgba(200,169,110,0.2); }
        .cta-note { font-size:11px;color:var(--muted);letter-spacing:0.05em; }
        .scroll-indicator { position:absolute;bottom:40px;left:50%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:8px;opacity:0;animation:fadeIn 1s 1.4s forwards; }
        .scroll-line { width:1px;height:52px;background:linear-gradient(to bottom,var(--accent),transparent);animation:lineAnim 2s ease-in-out infinite; }
        @keyframes lineAnim { 0%,100%{opacity:.3;transform:scaleY(.6);transform-origin:top}50%{opacity:1;transform:scaleY(1)} }
        .scroll-label { font-family:'Space Mono',monospace;font-size:8px;letter-spacing:0.3em;color:var(--muted);text-transform:uppercase; }
        .story { padding:140px 52px; }
        .chapter { max-width:1080px;margin:0 auto 120px;display:grid;grid-template-columns:180px 1fr;gap:60px;align-items:start;opacity:0;transform:translateY(28px);transition:opacity 0.85s ease,transform 0.85s ease; }
        .chapter.visible { opacity:1;transform:translateY(0); }
        .chapter:last-child { margin-bottom:0; }
        .chapter-meta { padding-top:6px;position:sticky;top:40vh; }
        .chapter-num { font-family:'Space Mono',monospace;font-size:56px;font-weight:700;color:rgba(255,255,255,0.04);line-height:1;display:block;margin-bottom:12px; }
        .chapter-tag { font-family:'Space Mono',monospace;font-size:9px;letter-spacing:0.3em;color:var(--accent);text-transform:uppercase; }
        .chapter-heading { font-family:'Noto Serif JP',serif;font-weight:400;font-size:clamp(22px,2.8vw,34px);line-height:1.55;margin-bottom:24px; }
        .chapter-text { font-size:15px;line-height:2.05;color:var(--muted); }
        .chapter-text strong { color:var(--text);font-weight:400; }
        .chapter-text+.chapter-text { margin-top:16px; }
        .chapter-quote { margin:28px 0;padding:20px 28px;border-left:2px solid var(--accent);background:var(--accent-dim);font-family:'Noto Serif JP',serif;font-size:16px;line-height:1.8;color:var(--text);font-weight:300; }
        .divider { height:1px;background:linear-gradient(to right,transparent,var(--border) 20%,var(--border) 80%,transparent);margin:0 52px; }
        .how { padding:120px 52px; }
        .section-header { text-align:center;margin-bottom:72px; }
        .section-tag { font-family:'Space Mono',monospace;font-size:9px;letter-spacing:0.35em;color:var(--accent);text-transform:uppercase;margin-bottom:14px; }
        .section-title { font-family:'Noto Serif JP',serif;font-weight:300;font-size:clamp(26px,3.5vw,44px); }
        .steps { display:grid;grid-template-columns:repeat(4,1fr);border:1px solid var(--border);max-width:1100px;margin:0 auto; }
        .step { padding:48px 36px;border-right:1px solid var(--border);position:relative;overflow:hidden;opacity:0;transform:translateY(16px);transition:opacity 0.7s ease,transform 0.7s ease,background 0.3s; }
        .step:last-child { border-right:none; }
        .step.visible { opacity:1;transform:translateY(0); }
        .step:nth-child(2) { transition-delay:0.1s; }
        .step:nth-child(3) { transition-delay:0.2s; }
        .step:nth-child(4) { transition-delay:0.3s; }
        .step:hover { background:var(--surface); }
        .step-line { position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(to right,var(--accent),var(--green));transform:scaleX(0);transform-origin:left;transition:transform 0.4s; }
        .step:hover .step-line { transform:scaleX(1); }
        .step-num { font-family:'Space Mono',monospace;font-size:10px;letter-spacing:0.25em;color:var(--accent);margin-bottom:20px; }
        .step-icon { font-size:28px;margin-bottom:16px; }
        .step-title { font-family:'Noto Serif JP',serif;font-size:18px;margin-bottom:12px;font-weight:400; }
        .step-desc { font-size:13px;line-height:1.9;color:var(--muted); }
        .founder { padding:120px 52px;position:relative; }
        .founder-inner { max-width:800px;margin:0 auto;display:grid;grid-template-columns:1fr 2px 1fr;gap:64px;align-items:center;opacity:0;transform:translateY(24px);transition:opacity 0.85s ease,transform 0.85s ease; }
        .founder-inner.visible { opacity:1;transform:translateY(0); }
        .founder-left { text-align:right; }
        .founder-tag { font-family:'Space Mono',monospace;font-size:9px;letter-spacing:0.3em;color:var(--accent);text-transform:uppercase;margin-bottom:20px;display:block; }
        .founder-heading { font-family:'Noto Serif JP',serif;font-weight:300;font-size:clamp(20px,2.4vw,28px);line-height:1.6;margin-bottom:20px; }
        .founder-name { font-family:'Space Mono',monospace;font-size:11px;letter-spacing:0.2em;color:var(--muted); }
        .founder-divider { width:1px;background:linear-gradient(to bottom,transparent,var(--accent) 30%,var(--accent) 70%,transparent);align-self:stretch;min-height:200px; }
        .founder-quote { font-family:'Noto Serif JP',serif;font-weight:300;font-size:clamp(15px,1.8vw,18px);line-height:1.85;color:var(--text);margin-bottom:20px; }
        .founder-quote::before { content:'\u201C';font-size:60px;line-height:0;vertical-align:-0.35em;color:var(--accent);opacity:0.4;font-family:Georgia,serif;margin-right:6px; }
        .founder-sub { font-size:13px;line-height:1.9;color:var(--muted); }
        .founder-sub strong { color:var(--text);font-weight:400; }
        .waitlist { padding:160px 52px;position:relative;overflow:hidden; }
        .waitlist::before { content:'';position:absolute;inset:0;background:radial-gradient(ellipse 70% 55% at 50% 50%,rgba(200,169,110,0.045) 0%,transparent 65%);pointer-events:none; }
        .waitlist-inner { max-width:560px;margin:0 auto;text-align:center;position:relative;z-index:1; }
        .counter-row { display:flex;justify-content:center;align-items:baseline;gap:8px;margin-bottom:16px; }
        .counter-num { font-family:'Space Mono',monospace;font-size:36px;font-weight:700;color:var(--accent);line-height:1; }
        .counter-label { font-family:'Space Mono',monospace;font-size:9px;letter-spacing:0.25em;color:var(--muted);text-transform:uppercase; }
        .waitlist-badge { display:inline-flex;align-items:center;gap:8px;border:1px solid rgba(200,169,110,0.25);padding:7px 18px;margin-bottom:32px;font-family:'Space Mono',monospace;font-size:10px;letter-spacing:0.2em;color:var(--accent); }
        .waitlist-badge::before { content:'';width:6px;height:6px;background:var(--accent);border-radius:50%;animation:blink 2s ease-in-out infinite; }
        @keyframes blink { 0%,100%{opacity:1}50%{opacity:.3} }
        .waitlist-title { font-family:'Noto Serif JP',serif;font-weight:300;font-size:clamp(28px,4vw,48px);line-height:1.45;margin-bottom:20px; }
        .waitlist-sub { font-size:14px;color:var(--muted);line-height:1.95;margin-bottom:48px; }
        .input-wrap { display:flex;border:1px solid var(--border);background:var(--surface);overflow:hidden;transition:border-color 0.3s;margin-bottom:10px; }
        .input-wrap:focus-within { border-color:rgba(200,169,110,0.4); }
        .input-wrap.error { border-color:rgba(212,100,74,0.5); }
        .email-input { flex:1;background:transparent;border:none;outline:none;padding:17px 22px;font-family:'Zen Kaku Gothic New',sans-serif;font-size:14px;color:var(--text);font-weight:300; }
        .email-input::placeholder { color:rgba(232,228,220,0.22); }
        .submit-btn { background:var(--accent);border:none;padding:17px 28px;font-family:'Space Mono',monospace;font-size:11px;letter-spacing:0.18em;color:#080808;cursor:none;white-space:nowrap;transition:background 0.2s;position:relative;overflow:hidden; }
        .submit-btn:disabled { opacity:0.6; }
        .submit-btn::after { content:'';position:absolute;inset:0;background:rgba(255,255,255,0.18);transform:translateX(-100%);transition:transform 0.3s; }
        .submit-btn:hover::after { transform:translateX(0); }
        .success-state { padding:28px 32px;border:1px solid rgba(110,184,158,0.3);background:rgba(110,184,158,0.06);margin-bottom:10px; }
        .success-icon { font-size:28px;margin-bottom:10px; }
        .success-title { font-family:'Noto Serif JP',serif;font-size:18px;margin-bottom:8px; }
        .success-sub { font-size:12px;color:var(--muted);letter-spacing:0.05em; }
        .form-note { font-size:11px;color:var(--muted);letter-spacing:0.05em; }
        footer { border-top:1px solid var(--border);padding:36px 52px;display:flex;justify-content:space-between;align-items:center;font-family:'Space Mono',monospace;font-size:10px;color:var(--muted);letter-spacing:0.1em; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)} }
        @keyframes fadeIn { from{opacity:0}to{opacity:1} }
        @media (max-width:768px) {
          nav,nav.scrolled{padding:18px 24px}
          .hero,.story,.how,.waitlist,.founder{padding-left:24px;padding-right:24px}
          .divider{margin:0 24px}
          footer{padding:28px 24px;flex-direction:column;gap:10px;text-align:center}
          .chapter{grid-template-columns:1fr;gap:24px}
          .chapter-meta{position:static}
          .chapter-num{font-size:36px}
          .steps{grid-template-columns:1fr 1fr}
          .step{border-bottom:1px solid var(--border)}
          .step:nth-child(odd){border-right:1px solid var(--border)}
          .step:nth-child(even){border-right:none}
          .step:nth-last-child(-n+2){border-bottom:none}
          .founder-inner{grid-template-columns:1fr;gap:32px}
          .founder-left{text-align:left}
          .founder-divider{width:40px;height:1px;min-height:auto;background:linear-gradient(to right,transparent,var(--accent) 50%)}
          .input-wrap{flex-direction:column}
          .submit-btn{padding:16px}
        }
      `}</style>

      <div className="cursor" ref={cursorRef} />
      <div className="cursor-ring" ref={ringRef} />

      <nav ref={navRef}>
        <a href="#" className="logo">
          <svg className="logo-svg" viewBox="0 0 20 20" fill="none">
            <circle cx="10" cy="10" r="9" stroke="#c8a96e" strokeWidth="1"/>
            <path d="M10 2.5 L11.8 9.2 L10 10.8 L8.2 9.2 Z" fill="#c8a96e"/>
            <path d="M10 17.5 L8.2 10.8 L10 9.2 L11.8 10.8 Z" fill="rgba(200,169,110,0.3)"/>
          </svg>
          COMPASS
        </a>
        <div className="nav-badge">Beta 2025</div>
      </nav>

      <section className="hero">
        <div className="hero-glow" />
        <div className="hero-grid" />
        <div className="hero-inner">
          <div className="hero-eyebrow">This is our story</div>
          <h1 className="hero-title">
            大学選び、<br />
            <span className="accent-line">偏差値だけで決めてない？</span>
          </h1>
          <p className="hero-sub">
            旧帝大を卒業した。でも、ずっと居心地が悪かった。<br />
            偏差値ではなく、価値観で選んでいたら——<br />
            そんな後悔から、Compassは生まれました。
          </p>
          <div className="hero-cta-group">
            <a href="#waitlist-section" className="cta-primary" onMouseEnter={addHover} onMouseLeave={removeHover}>
              <span>先行登録する</span><span>→</span>
            </a>
            <span className="cta-note">無料 · スパムなし · いつでも退会可</span>
          </div>
        </div>
        <div className="scroll-indicator">
          <div className="scroll-line" />
          <span className="scroll-label">Scroll</span>
        </div>
      </section>

      <section className="story">
        {[
          { num: '01', tag: 'あの感覚', heading: '「とりあえず偏差値で\n選んだ」って、なんか違う。',
            body: <>進路を考えるとき、たいていこうなる。<br />模試の結果を見て、行けそうな大学を探す。知名度で絞る。家族に相談する。<br /><br />それの何が悪いの？って思うかもしれない。<br />でも心のどこかで、<strong>「これで本当にいいのかな」</strong>って感じてない？</>,
            quote: '「なんで大学行くの？って聞かれたら、\nうまく答えられなかった。」',
            after: '多くの高校生が、同じ気持ちを抱えている。' },
          { num: '02', tag: '本当のこと', heading: '偏差値は「入れるか」を教えてくれるけど、\n「合うか」は教えてくれない。',
            body: <>大学ってすごく違う。少人数で議論が好きな学風の大学、とにかく自由でサークルが活発な大学、研究に本気で打ち込める環境の大学。<br /><br />でも偏差値ランキングを見ても、<strong>そういうことは全然わからない。</strong></>,
            body2: <>あなたが4年間過ごす場所だから、「入れたか」じゃなくて<strong>「合ってるか」</strong>で選んでほしい。</> },
          { num: '03', tag: 'Compassとは', heading: 'いくつかの問いに答えるだけで、\n「自分に合う大学」が見えてくる。',
            body: <>Compassが聞くのはテストじゃない。<br />「休日、ひとりと友達どっちが好き？」「熱中してること、いまある？」「都会と地方、どっちに惹かれる？」<br /><br />そういう問いへの答えから、<strong>あなたの価値観マップ</strong>が作られる。そしてその価値観に合う大学が、ずらっと並ぶ。</>,
            quote: '「知らなかった大学なのに、\nなんかここが一番しっくりきた。」' },
        ].map((c, i) => (
          <div key={i} className="chapter" data-observe>
            <div className="chapter-meta">
              <span className="chapter-num">{c.num}</span>
              <span className="chapter-tag">{c.tag}</span>
            </div>
            <div>
              <h2 className="chapter-heading">{c.heading.split('\n').map((l, j) => <span key={j}>{l}{j === 0 && <br />}</span>)}</h2>
              <p className="chapter-text">{c.body}</p>
              {c.body2 && <p className="chapter-text">{c.body2}</p>}
              {c.quote && <div className="chapter-quote">{c.quote.split('\n').map((l, j) => <span key={j}>{l}{j === 0 && <br />}</span>)}</div>}
              {c.after && <p className="chapter-text">{c.after}</p>}
            </div>
          </div>
        ))}
      </section>

      <div className="divider" />

      <section className="how">
        <div className="section-header">
          <p className="section-tag">How it works</p>
          <h2 className="section-title">3分で、新しい選択肢に出会える。</h2>
        </div>
        <div className="steps">
          {[
            { num: 'STEP 01', icon: '🧭', title: '問いに答える', desc: 'テストじゃないから、正解も不正解もない。直感で答えてOK。どんな問いも、あなたのことを理解するためのもの。' },
            { num: 'STEP 02', icon: '🗺️', title: '価値観マップを受け取る', desc: '「自由を大切にして、挑戦志向が高い」みたいに、あなたの価値観が可視化される。自分でも気づいていなかった一面が見えるかも。' },
            { num: 'STEP 03', icon: '✨', title: '大学を「発見」する', desc: 'あなたの価値観との一致度が高い大学が並ぶ。名前すら知らなかった大学が、一番上に来ることもある。' },
            { num: 'STEP 04', icon: '💬', title: '在学生と話してみる', desc: '気になった大学の在学生に、直接話を聞ける。パンフレットには載っていないリアルな声が、最後の一押しになる。' },
          ].map((s, i) => (
            <div key={i} className="step" data-observe onMouseEnter={addHover} onMouseLeave={removeHover}>
              <div className="step-line" />
              <div className="step-num">{s.num}</div>
              <div className="step-icon">{s.icon}</div>
              <h3 className="step-title">{s.title}</h3>
              <p className="step-desc">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="divider" />

      <section className="founder">
        <div className="founder-inner" data-observe>
          <div className="founder-left">
            <span className="founder-tag">Why we built this</span>
            <h2 className="founder-heading">九州大学に進んだ。<br />でも、4年間<br />居心地が悪かった。</h2>
            <span className="founder-name">— Compass 開発者</span>
          </div>
          <div className="founder-divider" />
          <div>
            <p className="founder-quote">九州大学に合格して、周りからは「すごいね」と言われた。でも入学してすぐ、何かがずれていると感じ始めた。</p>
            <p className="founder-sub">競争や序列を好む空気、「どこに就職するか」が会話の中心になる雰囲気——それ自体は悪くない。<strong>でも、僕には合わなかった。</strong><br /><br />卒業してようやくわかった。問題は大学のレベルじゃなく、価値観が合っていなかったのだと。もし高校生のときに、そういう視点で大学を探せていたら——その後悔が、Compassを作るきっかけになった。</p>
          </div>
        </div>
      </section>

      <div className="divider" />

      <section className="waitlist" id="waitlist-section">
        <div className="waitlist-inner">
          <div className="counter-row">
            <span className="counter-num">{count !== null ? count.toLocaleString() : '—'}</span>
            <span className="counter-label">people waiting</span>
          </div>
          <div className="waitlist-badge">NOW ACCEPTING</div>
          <h2 className="waitlist-title">最初に使う高校生に、<br />なってほしい。</h2>
          <p className="waitlist-sub">Compassはまだベータ版です。先行登録しておくと、公開日に真っ先に使えます。<br />あと、フィードバックをもとに一緒に育てていきたいと思ってる。</p>

          {status === 'success' ? (
            <div className="success-state">
              <div className="success-icon">🧭</div>
              <div className="success-title">登録完了！</div>
              <div className="success-sub">確認メールを送りました。公開時にもご連絡します。</div>
            </div>
          ) : (
            <div className={`input-wrap${status === 'error' ? ' error' : ''}`}>
              <input
                type="email" className="email-input"
                placeholder="メールアドレスを入力"
                value={email} onChange={e => setEmail(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                autoComplete="email"
              />
              <button className="submit-btn" onClick={handleSubmit} disabled={status === 'loading'}
                onMouseEnter={addHover} onMouseLeave={removeHover}>
                {status === 'loading' ? '送信中...' : '先行登録する'}
              </button>
            </div>
          )}
          <p className="form-note">無料・スパムなし・いつでも退会できます</p>
        </div>
      </section>

      <footer>
        <span style={{fontFamily:"'Space Mono',monospace",fontSize:'14px',color:'var(--accent)'}}>COMPASS</span>
        <span>偏差値じゃない、価値観で選ぶ大学探し</span>
        <span>© 2025 Compass</span>
      </footer>
    </>
  )
}
