import Head from 'next/head'
import { useEffect } from 'react'

export default function Home() {
  useEffect(() => {
    const tickerItems = [
      'Monthly Draw Live','Jackpot: £4,200','New Winner: Hampshire',
      'Charity: Woodland Trust','2,400+ Members','£18k Donated',
      'Monthly Draw Live','Jackpot: £4,200','New Winner: Hampshire',
      'Charity: Woodland Trust','2,400+ Members','£18k Donated',
    ]
    const ti = document.getElementById('ticker-inner')
    if (ti) tickerItems.forEach(t => {
      ti.innerHTML += `<span class="ticker-item"><span class="dot"></span>${t}</span>`
    })

    function animateCount(el, target, duration) {
      let start = 0
      const step = target / (duration / 16)
      const timer = setInterval(() => {
        start = Math.min(start + step, target)
        el.textContent = Math.round(start).toLocaleString()
        if (start >= target) clearInterval(timer)
      }, 16)
    }

    setTimeout(() => {
      animateCount(document.getElementById('pool-counter'), 10500, 2000)
      animateCount(document.getElementById('charity-counter'), 18340, 2200)
      animateCount(document.getElementById('member-counter'), 2400, 1800)
    }, 800)

    const reveals = document.querySelectorAll('.reveal')
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e, i) => {
        if (e.isIntersecting) {
          setTimeout(() => e.target.classList.add('visible'), i * 80)
          observer.unobserve(e.target)
        }
      })
    }, { threshold: 0.1 })
    reveals.forEach(r => observer.observe(r))

    const trustTargets = [2400, 18, 18, 100]
    const trustIds = ['t1','t2','t3','t4']
    const trustObs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          trustTargets.forEach((t, i) =>
            animateCount(document.getElementById(trustIds[i]), t, 1600))
          trustObs.unobserve(e.target)
        }
      })
    }, { threshold: 0.3 })
    const trustEl = document.querySelector('.trust')
    if (trustEl) trustObs.observe(trustEl)

    const meterObs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        setTimeout(() => {
          const m = document.getElementById('charity-meter')
          if (m) m.style.width = '65%'
        }, 300)
        meterObs.unobserve(entries[0].target)
      }
    }, { threshold: 0.3 })
    const charityEl = document.querySelector('.charity')
    if (charityEl) meterObs.observe(charityEl)
  }, [])

  function runDraw() {
    const userScores = [34, 27, 31, 22, 38]
    const drawn = []
    while (drawn.length < 5) {
      const n = Math.floor(Math.random() * 45) + 1
      if (!drawn.includes(n)) drawn.push(n)
    }
    const userBalls = document.querySelectorAll('#user-balls .ball')
    const drawnBalls = document.querySelectorAll('#drawn-balls .ball')
    userBalls.forEach(b => b.classList.remove('matched'))
    const resultEl = document.getElementById('draw-result')
    if (resultEl) resultEl.style.display = 'none'

    drawnBalls.forEach((ball, i) => {
      setTimeout(() => {
        ball.textContent = drawn[i]
        ball.classList.remove('matched')
        if (userScores.includes(drawn[i])) {
          setTimeout(() => {
            ball.classList.add('matched')
            userBalls.forEach(ub => {
              if (parseInt(ub.textContent) === drawn[i]) ub.classList.add('matched')
            })
          }, 200)
        }
      }, i * 300)
    })

    setTimeout(() => {
      const matches = drawn.filter(d => userScores.includes(d)).length
      if (!resultEl) return
      resultEl.style.display = 'block'
      if (matches >= 5) resultEl.innerHTML = 'Jackpot! All 5 matched!'
      else if (matches >= 4) resultEl.innerHTML = '4-Number Match — You win!'
      else if (matches >= 3) resultEl.innerHTML = '3-Number Match — You win!'
      else resultEl.innerHTML = `${matches} match${matches !== 1 ? 'es' : ''}. Better luck next month!`
      resultEl.style.color = matches >= 3 ? '#5fb882' : 'var(--cream-dim)'
    }, 5 * 300 + 400)
  }

  return (
    <>
      <Head>
        <title>Fairway for Good</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=DM+Sans:wght@300;400;500&family=DM+Mono:wght@400&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href="/style.css" />
      </Head>

      <nav>
        <a className="nav-logo" href="#">Fairway<span>.</span>for<span>.</span>Good</a>
        <ul className="nav-links">
          <li><a href="#how">How It Works</a></li>
          <li><a href="#charity">Charities</a></li>
          <li><a href="#draw">Draw Engine</a></li>
          <li><a href="#pricing">Pricing</a></li>
          
        </ul>
        <a className="nav-cta" href="/signup">Start Today</a>
      </nav>

      <section className="hero" style={{padding:0}}>
        <div className="hero-bg"></div>
        <div className="hero-grain"></div>
        <div className="hero-left">
          <p className="hero-eyebrow">Every swing funds a future</p>
          <h1>Play well.<br /><em>Give more.</em><br />Win big.</h1>
          <p className="hero-desc">The world&apos;s first golf subscription platform where your performance powers charitable giving.</p>
          <div className="hero-actions">
            <a className="btn-primary" href="#pricing">Subscribe Now</a>
            <a className="btn-ghost" href="#how">See how it works</a>
          </div>
        </div>
        <div className="hero-right">
          <div className="hero-stats-card">
            <div className="stat-row">
              <span className="stat-label">Prize Pool · This Month</span>
              <span className="stat-value"><span className="unit">£</span><span id="pool-counter">0</span></span>
              <span className="stat-sub">Jackpot carries forward if unclaimed</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Donated to Charity · 2025</span>
              <span className="stat-value"><span className="unit">£</span><span id="charity-counter">0</span></span>
              <span className="stat-sub">Across 18 partner charities</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Active Members</span>
              <span className="stat-value">
                <span id="member-counter">0</span>
                <span style={{fontSize:'1.4rem',color:'var(--gold)'}}>+</span>
              </span>
              <span className="stat-sub">Golfers making a difference</span>
            </div>
          </div>
        </div>
      </section>

      <div className="ticker">
        <div className="ticker-inner" id="ticker-inner"></div>
      </div>

      <section className="how" id="how">
        <p className="section-label reveal">Platform Overview</p>
        <h2 className="reveal">It&apos;s refreshingly<br /><em>simple.</em></h2>
        <div className="how-grid">
          <div className="how-steps reveal">
            {[
              ['01','Subscribe','Choose monthly or yearly. A portion goes to your charity, another builds the prize pool.'],
              ['02','Log Your Scores','Enter your last 5 Stableford scores (1–45). Your rolling history is your draw ticket.'],
              ['03','Monthly Draw','Match 3, 4, or all 5 to win a share of the prize pool. Jackpot rolls over if unclaimed.'],
              ['04','Impact Tracked','Dashboard shows charity contributions, draws entered, and winnings.'],
            ].map(([num,title,desc]) => (
              <div className="step" key={num}>
                <span className="step-num">{num}</span>
                <div className="step-content">
                  <div className="step-title">{title}</div>
                  <p className="step-desc">{desc}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="how-visual reveal">
            <div className="score-card">
              <div className="score-card-header">
                <span className="score-card-title">Score Ledger · J. Mitchell</span>
                <span className="score-pill">✓ Draw Eligible</span>
              </div>
              <div className="scores-list">
                {[['Mar 18, 2026','34',true],['Mar 04, 2026','27',false],
                  ['Feb 20, 2026','31',false],['Feb 09, 2026','22',false],
                  ['Jan 28, 2026','38',false]].map(([date,score,latest]) => (
                  <div className={`score-row${latest?' latest':''}`} key={date}>
                    <span className="score-row-date">{date}</span>
                    <span className="score-row-val">{score}</span>
                    {latest && <span className="score-row-badge">Latest</span>}
                  </div>
                ))}
              </div>
              <div className="prize-preview">
                {[['5-Number Jackpot','£4,200'],['4-Number Match','£3,675'],
                  ['3-Number Match','£2,625']].map(([label,amt]) => (
                  <div className="prize-row" key={label}>
                    <span className="prize-label">{label}</span>
                    <span className="prize-amount">{amt}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="charity" id="charity">
        <p className="section-label reveal">The Heart of the Platform</p>
        <div className="charity-layout">
          <div className="charity-text reveal">
            <h2>Your game.<br /><em>Their future.</em></h2>
            <p>Minimum 10% of every subscription goes directly to your chosen cause.</p>
            <div className="charity-meter-wrap">
              <div className="meter-label">
                <span>Subscription Allocation</span><span>10% → 100%</span>
              </div>
              <div className="meter-bar">
                <div className="meter-fill" id="charity-meter" style={{width:'10%'}}></div>
              </div>
              <div className="allocation-row">
                {[['Min Charity','10'],['Prize Pool','70'],['Platform','20']].map(([label,val]) => (
                  <div className="allocation-item" key={label}>
                    <div className="allocation-label">{label}</div>
                    <div className="allocation-val">{val}<span>%</span></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="charity-cards reveal">
            {[['🌱','Woodland Trust','Environment'],
              ['⚽','Youth Sport Trust','Youth Development'],
              ['🏥','British Heart Foundation','Health']].map(([icon,name,cat]) => (
              <div className="charity-card" key={name}>
                <div className="charity-icon">{icon}</div>
                <div>
                  <div className="charity-card-name">{name}</div>
                  <div className="charity-card-cat">{cat}</div>
                </div>
                <div className="charity-card-pct">10%</div>
              </div>
            ))}
            <div className="charity-card charity-more">+ 15 more charities</div>
          </div>
        </div>
      </section>

      <section className="draw" id="draw">
        <p className="section-label reveal">Monthly Draw</p>
        <div className="draw-grid">
          <div className="draw-intro reveal">
            <h2>The draw<br /><em>engine.</em></h2>
            <p>Five numbers drawn monthly. Match three or more to win your tier of the prize pool.</p>
            <div className="prize-tiers">
              {[['5','Five-number jackpot','40% pool','Rolls over'],
                ['4','Four-number match','35% pool',null],
                ['3','Three-number match','25% pool',null]].map(([n,name,pct,badge]) => (
                <div className="tier-row" key={n}>
                  <span className="tier-match">{n}</span>
                  <span className="tier-name">{name}</span>
                  <span className="tier-pct">{pct}</span>
                  {badge && <span className="tier-badge">{badge}</span>}
                </div>
              ))}
            </div>
          </div>
          <div className="draw-sim reveal">
            <div className="draw-sim-label">Draw Simulator — Try It</div>
            <div style={{marginBottom:'1rem'}}>
              <div className="draw-section-label">Your Numbers</div>
              <div className="balls-row" id="user-balls">
                {[34,27,31,22,38].map(n => <div className="ball" key={n}>{n}</div>)}
              </div>
            </div>
            <div style={{marginBottom:'1.5rem'}}>
              <div className="draw-section-label">Drawn Numbers</div>
              <div className="balls-row" id="drawn-balls">
                {[1,2,3,4,5].map(n => <div className="ball" key={n}>?</div>)}
              </div>
            </div>
            <button className="run-draw-btn" onClick={runDraw}>Run Monthly Draw</button>
            <div className="draw-result" id="draw-result"></div>
          </div>
        </div>
      </section>

      <div className="trust">
        <div className="trust-grid">
          {[['t1','+','Active subscribers',false],
            ['t2','k','Donated to charity',true],
            ['t3','','Partner charities',false],
            ['t4','%','Secure payments',false]].map(([id,suffix,desc,pound]) => (
            <div className="trust-item reveal" key={id}>
              <div className="trust-num">
                {pound && <span>£</span>}
                <span id={id}>0</span>
                <span>{suffix}</span>
              </div>
              <div className="trust-desc">{desc}</div>
            </div>
          ))}
        </div>
      </div>

      <section className="pricing" id="pricing">
        <p className="section-label reveal">Simple Pricing</p>
        <h2 className="reveal">Two plans.<br /><em>One mission.</em></h2>
        <div className="pricing-grid">
          <div className="plan-card reveal">
            <div className="plan-name">Monthly</div>
            <div className="plan-price"><sup>£</sup>9</div>
            <div className="plan-cadence">per month, billed monthly</div>
            <ul className="plan-features">
              {['Full score dashboard','Monthly draw entry','Charity of your choice',
                'Winner verification portal','Cancel anytime'].map(f => <li key={f}>{f}</li>)}
            </ul>
            <a className="plan-btn plan-btn-outline" href="#">Get Started</a>
          </div>
          <div className="plan-card featured reveal">
            <div className="plan-badge">Best Value</div>
            <div className="plan-name">Yearly</div>
            <div className="plan-price"><sup>£</sup>79</div>
            <div className="plan-cadence">per year — save £29</div>
            <ul className="plan-features">
              {['Everything in Monthly','Priority draw processing',
                'Charity events access','Annual impact report','Lock in rate'].map(f => <li key={f}>{f}</li>)}
            </ul>
            <a className="plan-btn plan-btn-filled" href="#">Start Yearly Plan</a>
          </div>
        </div>
      </section>

      <footer>
        <div className="footer-top">
          <div>
            <div className="footer-brand">Fairway<span>.</span>for<span>.</span>Good</div>
            <div className="footer-brand-sub">Play well. Give more. Win big.</div>
          </div>
          <div className="footer-cols">
            <div>
              <div className="footer-col-title">Platform</div>
              <ul className="footer-links">
                <li><a href="#">How It Works</a></li>
                <li><a href="#">Draw Engine</a></li>
                <li><a href="#">Score Entry</a></li>
              </ul>
            </div>
            <div>
              <div className="footer-col-title">Company</div>
              <ul className="footer-links">
                <li><a href="#">About</a></li>
                <li><a href="#">Privacy Policy</a></li>
                <li><a href="#">Contact</a></li>
              </ul>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 Fairway for Good</span>
          <span>Secured by Stripe · HTTPS enforced</span>
        </div>
      </footer>
    </>
  )
}
