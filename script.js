// Scroll-reveal
const revealEls = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('in-view'), i * 40);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
revealEls.forEach(el => revealObserver.observe(el));

// Animated stat counters
const statEls = document.querySelectorAll('.stat-num');
const statObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCount(entry.target);
      statObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });
statEls.forEach(el => statObserver.observe(el));

function animateCount(el) {
  const target = parseInt(el.dataset.count, 10);
  const duration = 1200;
  const start = performance.now();
  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(eased * target);
    if (progress < 1) requestAnimationFrame(tick);
    else el.textContent = target;
  }
  requestAnimationFrame(tick);
}

// Navbar scroll state
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 20);
}, { passive: true });

// Mobile nav toggle
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
navToggle.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  navToggle.classList.toggle('open');
});
navLinks.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => navLinks.classList.remove('open'));
});

// Active nav link on scroll
const sections = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-link');
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.getAttribute('id');
      navAnchors.forEach(a => {
        a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
      });
    }
  });
}, { rootMargin: '-45% 0px -45% 0px' });
sections.forEach(s => sectionObserver.observe(s));

// Cursor glow (desktop only)
const glow = document.getElementById('cursorGlow');
const hoverCapable = window.matchMedia('(hover: hover)').matches;
if (hoverCapable) {
  window.addEventListener('mousemove', (e) => {
    glow.style.left = e.clientX + 'px';
    glow.style.top = e.clientY + 'px';
  }, { passive: true });
} else {
  glow.style.display = 'none';
}

// Tilt-on-hover for cards (desktop only)
function addTilt(selector, intensity) {
  document.querySelectorAll(selector).forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(700px) rotateX(${(-y * intensity).toFixed(2)}deg) rotateY(${(x * intensity).toFixed(2)}deg) translateY(-4px)`;
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });
}
if (hoverCapable) {
  addTilt('.work-card', 7);
  addTilt('.stat-card', 5);
  addTilt('.achieve-card', 5);
  addTilt('.contact-card', 4);
}

// Click-to-copy email
const emailCard = document.getElementById('emailCard');
if (emailCard) {
  emailCard.addEventListener('click', async (e) => {
    e.preventDefault();
    const label = emailCard.querySelector('small');
    const original = label.textContent;
    try {
      await navigator.clipboard.writeText('gauravk.sde@gmail.com');
      label.textContent = 'Copied ✓';
    } catch (err) {
      window.location.href = 'mailto:gauravk.sde@gmail.com';
    }
    setTimeout(() => { label.textContent = original; }, 2200);
  });
}

// Animated Kafka-style pipeline diagram
(function buildPipeline() {
  const svg = document.getElementById('pipelineSvg');
  if (!svg) return;

  const palette = { flow: '#5b7fd6', search: '#5eead4', cache: '#fbbf24', archive: '#fb7185' };

  const box = (x, y, w, h, label, sub, col) => `
    <g>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="#12151b" stroke="${col}" stroke-width="1.5"/>
      <rect x="${x}" y="${y}" width="5" height="${h}" rx="2.5" fill="${col}"/>
      <text x="${x + 20}" y="${y + h / 2 - 5}" font-size="16" font-weight="600" fill="#eef0f3">${label}</text>
      <text x="${x + 20}" y="${y + h / 2 + 17}" font-size="12.5" fill="#9aa3b2">${sub}</text>
    </g>`;

  const producers = [
    ['Merchandising Hub', "Lowe's · REST producers", palette.flow],
    ['Firefly Templates', 'Infosys · email · SMS · push', palette.flow],
    ['Comm. Tracking', 'Infosys · validate · enrich', palette.flow],
  ];
  const sinks = [
    ['Elasticsearch', 'real-time search & analytics', palette.search],
    ['Redis Cache', '80% faster reads', palette.cache],
    ['Archive Store', '200M+ docs / day', palette.archive],
  ];

  const py = [30, 150, 270];
  const TX = 310, TW = 500, TY = 55, TH = 270;

  let g = '';
  producers.forEach((p, i) => {
    g += `<path class="flow" d="M250 ${py[i] + 40} C285 ${py[i] + 40} 285 ${110 + i * 80} ${TX} ${110 + i * 80}" stroke="${p[2]}" stroke-width="2" fill="none" stroke-dasharray="7 6"/>`;
  });
  sinks.forEach((p, i) => {
    g += `<path class="flow" d="M${TX + TW} ${110 + i * 80} C${TX + TW + 45} ${110 + i * 80} ${TX + TW + 40} ${py[i] + 40} 900 ${py[i] + 40}" stroke="${p[2]}" stroke-width="2" fill="none" stroke-dasharray="7 6"/>`;
  });
  producers.forEach((p, i) => { g += box(20, py[i], 230, 80, p[0], p[1], p[2]); });
  sinks.forEach((p, i) => { g += box(900, py[i], 260, 80, p[0], p[1], p[2]); });

  g += `
    <rect x="${TX}" y="${TY}" width="${TW}" height="${TH}" rx="16" fill="#0d0f14" stroke="#22262f" stroke-width="1.5"/>
    <text x="${TX + 20}" y="${TY + 30}" font-size="15" font-weight="700" fill="#eef0f3">Kafka Topic</text>
    <text x="${TX + TW - 20}" y="${TY + 30}" font-size="12" text-anchor="end" fill="#9aa3b2">3 partitions · async</text>
    <defs><clipPath id="lane"><rect x="${TX + 80}" y="${TY + 42}" width="${TW - 100}" height="${TH - 70}"/></clipPath></defs>
  `;

  const msgColors = [palette.search, palette.flow, palette.cache, palette.archive];
  for (let p = 0; p < 3; p++) {
    const y = TY + 50 + p * 78;
    g += `<text x="${TX + 18}" y="${y + 28}" font-size="12.5" fill="#5c6472">P${p}</text>`;
    g += `<rect x="${TX + 80}" y="${y + 6}" width="${TW - 100}" height="36" rx="7" fill="#08090c" stroke="#22262f"/>`;
    g += `<g clip-path="url(#lane)">`;
    for (let rep = 0; rep < 2; rep++) {
      g += `<g class="msg" style="--d:${TW - 100 + 60}px;animation-delay:${-p * 1.1 - rep * 2.3}s;animation-duration:${4.2 + p * 0.6}s">`;
      for (let k = 0; k < 9; k++) {
        const x = TX + 80 - 60 - k * 56;
        g += `<rect x="${x}" y="${y + 10}" width="42" height="28" rx="5" fill="${msgColors[(k + p + rep * 2) % 4]}" opacity="${0.5 + ((k * 31) % 40) / 100}"/>`;
      }
      g += `</g>`;
    }
    g += `</g>`;
  }
  g += `<text x="${TX + TW / 2}" y="${TY + TH - 14}" font-size="12.5" text-anchor="middle" fill="#9aa3b2">Spring Boot consumers · asynchronous event processing</text>`;

  svg.innerHTML = g;

  const resizeViewBox = () => {
    svg.setAttribute('viewBox', window.innerWidth < 680 ? '280 10 620 380' : '0 0 1180 400');
  };
  resizeViewBox();
  window.addEventListener('resize', resizeViewBox, { passive: true });
})();
