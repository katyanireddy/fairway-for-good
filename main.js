/* ─── TICKER ─── */
const tickerItems = [
  'Monthly Draw Live', 'Jackpot: £4,200', 'New Winner: Hampshire', 'Charity: Woodland Trust',
  '2,400+ Members', '£18k Donated', 'Draw: 27 Mar 2026', 'Stableford Scoring',
  'Stripe Secured', '10%+ to Charity', 'Monthly Draw Live', 'Jackpot: £4,200',
  'New Winner: Hampshire', 'Charity: Woodland Trust', '2,400+ Members', '£18k Donated',
];
const tickerInner = document.getElementById('ticker-inner');
tickerItems.forEach(item => {
  tickerInner.innerHTML += `<span class="ticker-item"><span class="dot"></span>${item}</span>`;
});

/* ─── COUNTER ANIMATION ─── */
function animateCount(el, target, duration) {
  let start = 0;
  const step = target / (duration / 16);
  const timer = setInterval(() => {
    start = Math.min(start + step, target);
    el.textContent = Math.round(start).toLocaleString();
    if (start >= target) clearInterval(timer);
  }, 16);
}

/* ─── HERO COUNTERS ─── */
setTimeout(() => {
  animateCount(document.getElementById('pool-counter'), 10500, 2000);
  animateCount(document.getElementById('charity-counter'), 18340, 2200);
  animateCount(document.getElementById('member-counter'), 2400, 1800);
}, 800);

/* ─── SCROLL REVEAL ─── */
const reveals = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), i * 80);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });
reveals.forEach(r => revealObserver.observe(r));

/* ─── TRUST STRIP COUNTERS ─── */
const trustTargets = [2400, 18, 18, 100];
const trustIds = ['t1', 't2', 't3', 't4'];
const trustObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      trustTargets.forEach((target, i) => {
        animateCount(document.getElementById(trustIds[i]), target, 1600);
      });
      trustObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });
trustObserver.observe(document.querySelector('.trust'));

/* ─── CHARITY METER ANIMATION ─── */
const meterObserver = new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting) {
    setTimeout(() => {
      document.getElementById('charity-meter').style.width = '65%';
    }, 300);
    meterObserver.unobserve(entries[0].target);
  }
}, { threshold: 0.3 });
meterObserver.observe(document.querySelector('.charity'));

/* ─── DRAW SIMULATOR ─── */
const userScores = [34, 27, 31, 22, 38];

function runDraw() {
  const drawn = [];
  while (drawn.length < 5) {
    const n = Math.floor(Math.random() * 45) + 1;
    if (!drawn.includes(n)) drawn.push(n);
  }

  const userBalls = document.querySelectorAll('#user-balls .ball');
  const drawnBalls = document.querySelectorAll('#drawn-balls .ball');

  // Reset state
  userBalls.forEach(b => b.classList.remove('matched'));
  const resultEl = document.getElementById('draw-result');
  resultEl.style.display = 'none';

  // Reveal drawn balls one by one
  drawnBalls.forEach((ball, i) => {
    setTimeout(() => {
      ball.textContent = drawn[i];
      ball.classList.remove('matched');
      if (userScores.includes(drawn[i])) {
        setTimeout(() => {
          ball.classList.add('matched');
          userBalls.forEach(ub => {
            if (parseInt(ub.textContent) === drawn[i]) ub.classList.add('matched');
          });
        }, 200);
      }
    }, i * 300);
  });

  // Show result after all balls revealed
  setTimeout(() => {
    const matches = drawn.filter(d => userScores.includes(d)).length;
    resultEl.style.display = 'block';

    if (matches >= 5) {
      resultEl.innerHTML = '🏆 Jackpot! All 5 numbers matched!';
    } else if (matches >= 4) {
      resultEl.innerHTML = `4-Number Match — You win a share of the prize pool`;
    } else if (matches >= 3) {
      resultEl.innerHTML = `3-Number Match — You win a share of the prize pool`;
    } else {
      resultEl.innerHTML = `${matches} match${matches !== 1 ? 'es' : ''}. Better luck next month — your charity still benefits.`;
    }

    resultEl.style.borderColor = matches >= 3 ? 'rgba(95,184,130,0.4)' : 'rgba(107,120,114,0.3)';
    resultEl.style.background = matches >= 3 ? 'rgba(58,122,85,0.1)' : 'rgba(255,255,255,0.03)';
    resultEl.style.color = matches >= 3 ? '#5fb882' : 'var(--cream-dim)';
  }, 5 * 300 + 400);
}
import Link from "next/link";

export default function Home() {
  return (
    <div>
      <nav>
        <Link href="/login">Login</Link>
        <Link href="/signup">Signup</Link>
      </nav>

      <h1>Fairway for Good 🌱</h1>
    </div>
  );
}