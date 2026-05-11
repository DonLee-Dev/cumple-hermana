/* ═══════════════════════════════════════════════
   PLAN DE VUELO: LUISIANI LEE // SCRIPT.JS
   - Scroll reveal
   - Typewriter (bitácora)
   - Decryption unlock con scramble + sonido
═══════════════════════════════════════════════ */

/*  1. SCROLL REVEAL . */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.reveal-section').forEach(el => {
  revealObserver.observe(el);
});


/*  2.TYPEWRITER EFFECT*/
function initTypewriter() {
  const el = document.getElementById('typewriter');
  if (!el) return;

  const originalHTML = el.innerHTML;
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = originalHTML;
  const fullText = tempDiv.textContent ||   tempDiv.innerText;

  el.innerHTML = '';
  el.style.visibility = 'visible';

  const lines = fullText.split('\n').filter(l => l.trim() !== '' || l === '');
  let charIndex = 0;
  const flatText = fullText;
  const speed = 18; // ms por carácter

  const cursor = document.querySelector('.bit-cursor');

  function typeChar() {
    if (charIndex < flatText.length) {
      const char = flatText[charIndex];
      if (char === '\n') {
        el.innerHTML += '<br>';
      } else {
        el.innerHTML += char === '<' ? '' : char;
      }
      charIndex++;
      setTimeout(typeChar, speed);
    } else {
      // remove cursor blink when done
      if (cursor) setTimeout(() => cursor.style.display = 'none', 2000);
    }
  }

  // Start when section is visible
  const bitacora = document.querySelector('.bitacora');
  const tw_observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      setTimeout(typeChar, 400);
      tw_observer.disconnect();
    }
  }, { threshold: 0.3 });

  tw_observer.observe(bitacora);
}

initTypewriter();


/* 3. CLICK SOUND (Web Audio API, sin archivos externos) */
function playClickSound() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();

    // Capa 1: tono base
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.type = 'square';
    osc1.frequency.setValueAtTime(180, ctx.currentTime);
    osc1.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.15);
    gain1.gain.setValueAtTime(0.15, ctx.currentTime);
    gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
    osc1.start(ctx.currentTime);
    osc1.stop(ctx.currentTime + 0.15);

    // Capa 2: click seco
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(400, ctx.currentTime);
    gain2.gain.setValueAtTime(0.1, ctx.currentTime);
    gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
    osc2.start(ctx.currentTime);
    osc2.stop(ctx.currentTime + 0.06);

  } catch(e) {
    // silencioso si no hay soporte
  }
}


/*  4. DECRYPTION UNLOCK */
const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%^&*!?><';

function scrambleText(el, finalText, duration = 1200) {
  const totalFrames = Math.floor(duration / 40);
  let frame = 0;

  const interval = setInterval(() => {
    const progress = frame / totalFrames;
    const revealedChars = Math.floor(progress * finalText.length);

    let scrambled = '';
    for (let i = 0; i < finalText.length; i++) {
      if (finalText[i] === ' ') { scrambled += ' '; continue; }
      if (finalText[i] === '\n') { scrambled += '\n'; continue; }
      if (i < revealedChars) {
        scrambled += finalText[i];
      } else {
        scrambled += CHARS[Math.floor(Math.random() * CHARS.length)];
      }
    }
    el.textContent = scrambled;
    frame++;

    if (frame > totalFrames) {
      clearInterval(interval);
      el.textContent = finalText;
    }
  }, 40);
}


function unlockFiles() {
  playClickSound();

  const btn = document.getElementById('unlock-btn');
  const locked = document.getElementById('enc-locked');
  const content = document.getElementById('enc-content');
  const hash = document.getElementById('enc-hash');

  // 1. Scramble hash spans
  hash.querySelectorAll('span').forEach((span, i) => {
    const original = span.textContent;
    setTimeout(() => scrambleText(span, '--------', 400), i * 120);
  });

  // 2. Cambiar estado del botón
  btn.style.pointerEvents = 'none';
  btn.innerHTML = '<span class="btn-bracket">[</span> DESENCRIPTANDO... <span class="btn-bracket">]</span>';

  // Scramble del texto del botón
  scrambleText(btn.querySelector
    ? btn : btn, '[ ACCESO CONCEDIDO ]', 900);

  // 3. Después de la animación, mostrar contenido
  setTimeout(() => {
    playClickSound();

    locked.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    locked.style.opacity = '0';
    locked.style.transform = 'scale(0.97)';

    setTimeout(() => {
      locked.style.display = 'none';
      content.classList.add('visible');

      // Scramble del header de desencriptado
      const decTag = document.querySelector('.dec-tag');
      if (decTag) scrambleText(decTag, '◀ ARCHIVOS DESENCRIPTADOS ▶', 1000);

      // Stagger reveal de las photo-cards
      document.querySelectorAll('.photo-card').forEach((card, i) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(16px)';
        card.style.transition = `opacity 0.5s ease ${i * 0.12}s, transform 0.5s ease ${i * 0.12}s`;
        setTimeout(() => {
          card.style.opacity = '1';
          card.style.transform = 'translateY(0)';
        }, 50 + i * 120);
      });

      // Sonido final de confirmación
      playClickSound();

    }, 500);
  }, 1400);
}


/* 5. HASH SCRAMBLE PASIVO (decorativo, section visible)*/
function initHashAnimation() {
  const hash = document.getElementById('enc-hash');
  if (!hash) return;

  setInterval(() => {
    // Solo si aún está visible el locked panel
    const locked = document.getElementById('enc-locked');
    if (!locked || locked.style.display === 'none') return;

    const spans = hash.querySelectorAll('span');
    const target = spans[Math.floor(Math.random() * spans.length)];
    if (!target) return;

    const original = target.dataset.original || target.textContent;
    target.dataset.original = original;

    let i = 0;
    const scramble = setInterval(() => {
      target.textContent = Array.from(original)
        .map((c, idx) => idx < i ? c : CHARS[Math.floor(Math.random() * CHARS.length)])
        .join('');
      i++;
      if (i > original.length) {
        clearInterval(scramble);
        target.textContent = original;
      }
    }, 50);

  }, 2500);
}

initHashAnimation();
