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

// Animated Kafka-style pipeline diagram (separate layouts so nothing crops on small screens)
(function buildPipeline() {
  const svg = document.getElementById('pipelineSvg');
  if (!svg) return;

  const palette = { flow: '#5b7fd6', search: '#5eead4', cache: '#fbbf24', archive: '#fb7185' };
  const msgColors = [palette.search, palette.flow, palette.cache, palette.archive];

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

  const box = (x, y, w, h, label, sub, col, fs1, fs2) => `
    <g>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="#12151b" stroke="${col}" stroke-width="1.5"/>
      <rect x="${x}" y="${y}" width="5" height="${h}" rx="2.5" fill="${col}"/>
      <text x="${x + 18}" y="${y + h / 2 - 4}" font-size="${fs1}" font-weight="600" fill="#eef0f3">${label}</text>
      <text x="${x + 18}" y="${y + h / 2 + 16}" font-size="${fs2}" fill="#9aa3b2">${sub}</text>
    </g>`;

  // Shared "topic" renderer: draws the Kafka box + animated scrolling messages.
  // Returns markup; caller supplies the box's geometry.
  function topicMarkup(TX, TY, TW, TH, laneX, laneW, rowGap, rowH, clipId) {
    let t = `
      <rect x="${TX}" y="${TY}" width="${TW}" height="${TH}" rx="16" fill="#0d0f14" stroke="#22262f" stroke-width="1.5"/>
      <text x="${TX + 18}" y="${TY + 26}" font-size="14" font-weight="700" fill="#eef0f3">Kafka Topic</text>
      <text x="${TX + TW - 18}" y="${TY + 26}" font-size="11" text-anchor="end" fill="#9aa3b2">3 partitions · async</text>
      <defs><clipPath id="${clipId}"><rect x="${laneX}" y="${TY + 38}" width="${laneW}" height="${rowGap * 3}"/></clipPath></defs>
    `;
    for (let p = 0; p < 3; p++) {
      const y = TY + 44 + p * rowGap;
      t += `<text x="${laneX - 16}" y="${y + rowH / 2 + 4}" font-size="11" text-anchor="end" fill="#5c6472">P${p}</text>`;
      t += `<rect x="${laneX}" y="${y}" width="${laneW}" height="${rowH}" rx="6" fill="#08090c" stroke="#22262f"/>`;
      t += `<g clip-path="url(#${clipId})">`;
      for (let rep = 0; rep < 2; rep++) {
        t += `<g class="msg" style="--d:${laneW + 60}px;animation-delay:${-p * 1.1 - rep * 2.3}s;animation-duration:${4.2 + p * 0.6}s">`;
        for (let k = 0; k < 10; k++) {
          const x = laneX - 56 - k * 52;
          t += `<rect x="${x}" y="${y + 4}" width="38" height="${rowH - 8}" rx="5" fill="${msgColors[(k + p + rep * 2) % 4]}" opacity="${0.5 + ((k * 31) % 40) / 100}"/>`;
        }
        t += `</g>`;
      }
      t += `</g>`;
    }
    t += `<text x="${TX + TW / 2}" y="${TY + TH - 14}" font-size="11.5" text-anchor="middle" fill="#9aa3b2">Spring Boot consumers · async processing</text>`;
    return t;
  }

  function buildWide() {
    const py = [30, 150, 270];
    const TX = 310, TW = 500, TY = 55, TH = 300;

    let g = '';
    producers.forEach((p, i) => {
      g += `<path class="flow" d="M250 ${py[i] + 40} C285 ${py[i] + 40} 285 ${110 + i * 80} ${TX} ${110 + i * 80}" stroke="${p[2]}" stroke-width="2" fill="none" stroke-dasharray="7 6"/>`;
    });
    sinks.forEach((p, i) => {
      g += `<path class="flow" d="M${TX + TW} ${110 + i * 80} C${TX + TW + 45} ${110 + i * 80} ${TX + TW + 40} ${py[i] + 40} 900 ${py[i] + 40}" stroke="${p[2]}" stroke-width="2" fill="none" stroke-dasharray="7 6"/>`;
    });
    producers.forEach((p, i) => { g += box(20, py[i], 230, 80, p[0], p[1], p[2], 16, 12.5); });
    sinks.forEach((p, i) => { g += box(900, py[i], 260, 80, p[0], p[1], p[2], 16, 12.5); });

    g += topicMarkup(TX, TY, TW, TH, TX + 80, TW - 100, 68, 32, 'lane-wide');

    svg.setAttribute('viewBox', '0 0 1180 420');
    svg.innerHTML = g;
  }

  function buildStacked() {
    // Vertical: producers stack -> arrow -> topic -> arrow -> sinks stack. Nothing sits outside the viewBox.
    const W = 360, PAD = 15, BW = W - PAD * 2, BH = 64, GAP = 10;
    let y = 16;
    let g = '';

    const arrow = (cx, ay) => `
      <line x1="${cx}" y1="${ay}" x2="${cx}" y2="${ay + 30}" stroke="#3a4152" stroke-width="2" stroke-dasharray="5 5" class="flow"/>
      <path d="M${cx - 6} ${ay + 24} L${cx} ${ay + 32} L${cx + 6} ${ay + 24}" fill="none" stroke="#3a4152" stroke-width="2"/>
    `;

    producers.forEach((p) => { g += box(PAD, y, BW, BH, p[0], p[1], p[2], 14.5, 11.5); y += BH + GAP; });
    y -= GAP;
    g += arrow(W / 2, y);
    y += 36;

    const TY = y, TW = BW, TX = PAD, laneX = TX + 54, laneW = TW - 70, rowGap = 56, rowH = 26, TH = 44 + rowGap * 3 + 26;
    g += topicMarkup(TX, TY, TW, TH, laneX, laneW, rowGap, rowH, 'lane-stacked');
    y = TY + TH;

    g += arrow(W / 2, y);
    y += 36;

    sinks.forEach((p) => { g += box(PAD, y, BW, BH, p[0], p[1], p[2], 14.5, 11.5); y += BH + GAP; });
    y += 6;

    svg.setAttribute('viewBox', `0 0 ${W} ${y}`);
    svg.innerHTML = g;
  }

  let mode = null;
  const render = () => {
    const next = window.innerWidth < 720 ? 'stacked' : 'wide';
    if (next === mode) return;
    mode = next;
    if (next === 'stacked') buildStacked(); else buildWide();
  };
  render();
  window.addEventListener('resize', render, { passive: true });
})();
