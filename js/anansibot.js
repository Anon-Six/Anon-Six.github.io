// ANANSIBOT — Chatbot portfolio d'Anansi Six
// Bilingue FR/EN · Style terminal cyberpunk · CTA contact intégré
// Source de connaissance : bot-context.md (embarquée ici pour standalone)

(() => {
  // ─── BASE DE CONNAISSANCE ────────────────────────────────────────────
  const KB = {
    identity: {
      name: 'Anansi Six',
      alias: 'Anon6ix',
      location: 'Marseille, France',
      tagline_fr: "Ils ont dit que c'était impossible — alors je l'ai fait.",
      tagline_en: "They said it was impossible — so I did it.",
      status_fr: 'Creative Dev · Graphiste 3D · Cybersécurité',
      status_en: 'Creative Dev · 3D Artist · Cybersecurity',
    },
    contact: {
      github: 'github.com/Anon-Six',
      instagram: '@anon_6ix',
      twitter: '@anon_six',
      youtube: '@Anon6ix',
      kick: 'Anon6ix',
      linkedin: 'linkedin.com/in/anansi-marel-8b80743a8',
      email: 'anansi6ix@gmail.com',
    },
    skills_fr: ['Three.js · WebGL · GLSL', 'Rust · React · TypeScript · Python', 'IA · LLM · Stable Diffusion · Vision', 'Cyber · Reverse Engineering · Tauri'],
    skills_en: ['Three.js · WebGL · GLSL', 'Rust · React · TypeScript · Python', 'AI · LLM · Stable Diffusion · Vision', 'Cyber · Reverse Engineering · Tauri'],
    projects_fr: [
      { name: 'MARIE Desktop', desc: 'Assistante IA multimodale — app native Rust + React, 100% locale', url: null },
      { name: 'MARIE CLI', desc: 'Agent IA vocal en ligne de commande — Python, LLM, TTS, STT', url: null },
      { name: 'Création IA', desc: "Images génératives, sketchs stand-up avec message caché, art glitch", url: null },
      { name: 'Portfolio 3D', desc: 'Ce portfolio lui-même — Three.js, GLSL, personnage 3D animé', url: null },
    ],
    projects_en: [
      { name: 'MARIE Desktop', desc: 'Multimodal AI assistant — native Rust + React app, 100% local', url: null },
      { name: 'MARIE CLI', desc: 'Vocal AI agent in command line — Python, LLM, TTS, STT', url: null },
      { name: 'AI Creation', desc: 'Generative images, stand-up sketches with hidden messages, glitch art', url: null },
      { name: '3D Portfolio', desc: 'This very portfolio — Three.js, GLSL, animated 3D character', url: null },
    ],
    availability_fr: "Ouvert à discuter d'alternances, partenariats, ou missions freelance. Basé à Marseille.",
    availability_en: "Open to apprenticeships, partnerships, or freelance missions. Based in Marseille.",
  };

  // ─── RÈGLES DE RÉPONSE ───────────────────────────────────────────────
  const RULES = [
    // Identité / qui
    {
      patterns_fr: ['qui es', 'c\'est qui', 'présent', 'anansi', 'vous êtes', 'tu es'],
      patterns_en: ['who are', 'who is', 'about you', 'introduce', 'tell me'],
      reply_fr: () => `// ANANSI SIX — ${KB.identity.status_fr}\n${KB.identity.tagline_fr}\n\nMarseille · GitHub: ${KB.contact.github}`,
      reply_en: () => `// ANANSI SIX — ${KB.identity.status_en}\n${KB.identity.tagline_en}\n\nMarseille · GitHub: ${KB.contact.github}`,
      cta: true,
    },
    // Projets
    {
      patterns_fr: ['projet', 'travail', 'portefeuille', 'réalis', 'crée', 'fait'],
      patterns_en: ['project', 'work', 'portfolio', 'built', 'made', 'created'],
      reply_fr: () => `// PROJETS :\n${KB.projects_fr.map(p => `→ ${p.name} — ${p.desc}`).join('\n')}`,
      reply_en: () => `// PROJECTS :\n${KB.projects_en.map(p => `→ ${p.name} — ${p.desc}`).join('\n')}`,
      cta: true,
    },
    // MARIE
    {
      patterns_fr: ['marie', 'assistante', 'ia vocal', 'multimodal'],
      patterns_en: ['marie', 'assistant', 'voice ai', 'multimodal'],
      reply_fr: () => `// MARIE — Projet signature.\nPlateforme IA multimodale 100% locale.\n→ Desktop : app native Rust + React avec voix, vision, mémoire\n→ CLI : agent vocal Python avec LLM local\nPas de cloud. Pas de Big Tech. Tout tourne en local.\n\nC'est ce que "impossible" ressemble une fois terminé.`,
      reply_en: () => `// MARIE — Signature project.\n100% local multimodal AI platform.\n→ Desktop: native Rust + React app with voice, vision, memory\n→ CLI: Python vocal agent with local LLM\nNo cloud. No Big Tech. Runs entirely offline.\n\nThis is what "impossible" looks like once it's done.`,
      cta: true,
    },
    // Skills / stack
    {
      patterns_fr: ['skill', 'compétence', 'stack', 'techno', 'sais faire', 'maîtris', 'langage', 'outil'],
      patterns_en: ['skill', 'stack', 'tech', 'know', 'language', 'tool', 'expertise'],
      reply_fr: () => `// STACK TECHNIQUE :\n${KB.skills_fr.map(s => `→ ${s}`).join('\n')}`,
      reply_en: () => `// TECH STACK :\n${KB.skills_en.map(s => `→ ${s}`).join('\n')}`,
      cta: true,
    },
    // Cyber / sécurité
    {
      patterns_fr: ['cyber', 'sécurité', 'reverse', 'pentest', 'hacking', 'hack', 'securité'],
      patterns_en: ['cyber', 'security', 'reverse', 'pentest', 'hacking', 'hack'],
      reply_fr: () => `// CYBERSÉCURITÉ :\nAuto-formé en cybersécurité, reverse engineering et audit.\nObjectif : alternance ou certification pour devenir consultant cyber.\nL'approche : comprendre les systèmes en profondeur — pas juste les utiliser.`,
      reply_en: () => `// CYBERSECURITY :\nSelf-taught in cybersecurity, reverse engineering and auditing.\nGoal: apprenticeship or certification to become a cyber consultant.\nThe approach: understanding systems deeply — not just using them.`,
      cta: true,
    },
    // Dispo / contact / mission
    {
      patterns_fr: ['dispo', 'disponible', 'embauche', 'recrut', 'mission', 'alternance', 'partena', 'collabor', 'travaille', 'contact'],
      patterns_en: ['available', 'hire', 'recruit', 'mission', 'apprentice', 'partner', 'collabor', 'work', 'contact'],
      reply_fr: () => `// DISPONIBILITÉ :\n${KB.availability_fr}\n\n→ Alternance · Partenariat · Freelance\n→ Basé Marseille · Remote OK`,
      reply_en: () => `// AVAILABILITY :\n${KB.availability_en}\n\n→ Apprenticeship · Partnership · Freelance\n→ Marseille-based · Remote OK`,
      cta: true,
      cta_urgent: true,
    },
    // Parcours / formation
    {
      patterns_fr: ['parcours', 'formation', 'étude', 'diplôme', 'école', 'autodidact', 'expérience'],
      patterns_en: ['background', 'education', 'training', 'degree', 'school', 'self-taught', 'experience'],
      reply_fr: () => `// PARCOURS :\n★ Infographiste généraliste 3D\n★ Web Designer\n★ Architecte d'intérieur\n★ Auto-formé : Cybersécurité · Reverse Engineering · IA\n\nAutodidacte depuis 2019 · Marseille`,
      reply_en: () => `// BACKGROUND :\n★ 3D Generalist Graphic Designer\n★ Web Designer\n★ Interior Architect\n★ Self-taught: Cybersecurity · Reverse Engineering · AI\n\nSelf-taught since 2019 · Marseille`,
      cta: true,
    },
    // Hobbies
    {
      patterns_fr: ['hobby', 'loisir', 'passion', 'intérêt', 'moto', 'musique', 'lecture', 'stand'],
      patterns_en: ['hobby', 'interest', 'passion', 'motorcycle', 'music', 'reading', 'stand'],
      reply_fr: () => `// HORS ÉCRAN :\n→ Cyberpunk · glitch · esthétique dystopique\n→ Stand-up · création visuelle · message caché\n→ Moto · routes de nuit\n→ Synthwave · sound design · SF`,
      reply_en: () => `// OFF SCREEN :\n→ Cyberpunk · glitch · dystopian aesthetics\n→ Stand-up · visual creation · hidden messages\n→ Motorcycle · night roads\n→ Synthwave · sound design · sci-fi`,
      cta: false,
    },
    // Réseaux sociaux
    {
      patterns_fr: ['réseau', 'social', 'instagram', 'twitter', 'youtube', 'github', 'linkedin', 'kick', 'suivre', 'trouver'],
      patterns_en: ['social', 'network', 'instagram', 'twitter', 'youtube', 'github', 'linkedin', 'kick', 'follow', 'find'],
      reply_fr: () => `// RÉSEAUX :\n→ GitHub    ${KB.contact.github}\n→ Instagram ${KB.contact.instagram}\n→ X/Twitter ${KB.contact.twitter}\n→ YouTube   ${KB.contact.youtube}\n→ Kick      ${KB.contact.kick}`,
      reply_en: () => `// SOCIALS :\n→ GitHub    ${KB.contact.github}\n→ Instagram ${KB.contact.instagram}\n→ X/Twitter ${KB.contact.twitter}\n→ YouTube   ${KB.contact.youtube}\n→ Kick      ${KB.contact.kick}`,
      cta: true,
    },
    // Impossible / philosophie
    {
      patterns_fr: ['impossible', 'philosophi', 'valeur', 'vision', 'approche', 'pourquoi'],
      patterns_en: ['impossible', 'philosoph', 'values', 'vision', 'approach', 'why'],
      reply_fr: () => `// PHILOSOPHIE :\n"${KB.identity.tagline_fr}"\n\nL'impossible est un challenge, pas une limite.\nTout ce que je crée a un sens, un message.\nLa forme suit le fond — l'esthétique n'est jamais gratuite.`,
      reply_en: () => `// PHILOSOPHY :\n"${KB.identity.tagline_en}"\n\nImpossible is a challenge, not a limit.\nEverything I create has meaning, a message.\nForm follows content — aesthetics are never arbitrary.`,
      cta: false,
    },
  ];

  // ─── MESSAGES SYSTÈME ────────────────────────────────────────────────
  const MSGS = {
    welcome_fr: `// ANANSIBOT v1.0 — LIGNE OUVERTE\nAnansi Six · Creative Dev · Marseille\n\nPose-moi une question sur ses projets, skills, dispo ou philosophie.\nType en FR ou EN.`,
    welcome_en: `// ANANSIBOT v1.0 — LINE OPEN\nAnansi Six · Creative Dev · Marseille\n\nAsk me about his projects, skills, availability, or philosophy.\nType in FR or EN.`,
    fallback_fr: `// Hmm — reformule ta question ou essaie :\n→ "projets" · "skills" · "MARIE" · "cyber" · "contact"\n\nOu tape directement ce qui t'intéresse.`,
    fallback_en: `// Hmm — rephrase your question or try:\n→ "projects" · "skills" · "MARIE" · "cyber" · "contact"\n\nOr just type what you're looking for.`,
    cta_fr: `\n\n// INTÉRESSÉ ?\n→ Contacte Anansi directement ↓`,
    cta_en: `\n\n// INTERESTED ?\n→ Contact Anansi directly ↓`,
    cta_urgent_fr: `\n\n// PARLONS-EN — maintenant ↓`,
    cta_urgent_en: `\n\n// LET'S TALK — right now ↓`,
  };

  // ─── DÉTECTION LANGUE ────────────────────────────────────────────────
  function detectLang(text) {
    const frWords = ['qui', 'quoi', 'quel', 'comment', 'est-ce', 'tu es', 'vous', 'il', 'elle', 'les', 'des', 'une', 'avec', 'pour', 'dans', 'sur', 'par', 'pas', 'mais'];
    const lower = text.toLowerCase();
    const frScore = frWords.filter(w => lower.includes(w)).length;
    return frScore >= 1 ? 'fr' : 'en';
  }

  // ─── MATCHING ────────────────────────────────────────────────────────
  function match(input) {
    const lower = input.toLowerCase().trim();
    const lang = detectLang(lower);
    const patterns_key = lang === 'fr' ? 'patterns_fr' : 'patterns_en';
    const reply_key = lang === 'fr' ? 'reply_fr' : 'reply_en';

    for (const rule of RULES) {
      const patterns = rule[patterns_key] || [];
      if (patterns.some(p => lower.includes(p))) {
        let reply = rule[reply_key]();
        if (rule.cta_urgent) {
          reply += lang === 'fr' ? MSGS.cta_urgent_fr : MSGS.cta_urgent_en;
        } else if (rule.cta) {
          reply += lang === 'fr' ? MSGS.cta_fr : MSGS.cta_en;
        }
        return { text: reply, lang, showCTA: !!(rule.cta || rule.cta_urgent) };
      }
    }
    // Fallback
    return {
      text: lang === 'fr' ? MSGS.fallback_fr : MSGS.fallback_en,
      lang,
      showCTA: false,
    };
  }

  // ─── INJECT HTML ─────────────────────────────────────────────────────
  function buildUI() {
    const css = `
      #abot-btn {
        position: fixed; bottom: 28px; right: 28px; z-index: 9000;
        width: 52px; height: 52px; border-radius: 50%;
        border: 2px solid var(--primary, #00e6ff);
        background: rgba(3,7,13,0.92);
        color: var(--primary, #00e6ff);
        font-size: 22px; cursor: pointer;
        box-shadow: 0 0 18px color-mix(in oklab, var(--primary, #00e6ff) 55%, transparent);
        transition: all .25s; display: flex; align-items: center; justify-content: center;
        font-family: monospace;
      }
      #abot-btn:hover { transform: scale(1.12); box-shadow: 0 0 32px var(--primary, #00e6ff); }
      #abot-btn.open { border-color: var(--secondary, #ff2a6d); color: var(--secondary, #ff2a6d); }

      #abot-panel {
        position: fixed; bottom: 92px; right: 28px; z-index: 9000;
        width: 380px; max-height: 520px;
        background: rgba(3,7,13,0.97);
        border: 1px solid color-mix(in oklab, var(--primary, #00e6ff) 30%, transparent);
        box-shadow: 0 0 40px color-mix(in oklab, var(--primary, #00e6ff) 20%, transparent);
        display: none; flex-direction: column;
        font-family: 'JetBrains Mono', 'IBM Plex Mono', monospace;
        font-size: 12px;
        transform: translateY(10px); opacity: 0;
        transition: opacity .2s, transform .2s;
      }
      #abot-panel.visible { display: flex; opacity: 1; transform: translateY(0); }

      #abot-header {
        padding: 12px 16px; border-bottom: 1px solid color-mix(in oklab, var(--primary, #00e6ff) 18%, transparent);
        display: flex; justify-content: space-between; align-items: center;
        color: var(--primary, #00e6ff); font-size: 11px; font-weight: 700; letter-spacing: 2px;
      }
      #abot-header span { color: var(--dim, #3a5566); font-size: 10px; font-weight: 400; }

      #abot-msgs {
        flex: 1; overflow-y: auto; padding: 14px 16px;
        display: flex; flex-direction: column; gap: 12px;
        scrollbar-width: thin; scrollbar-color: var(--primary, #00e6ff) transparent;
      }
      #abot-msgs::-webkit-scrollbar { width: 4px; }
      #abot-msgs::-webkit-scrollbar-thumb { background: var(--primary, #00e6ff); border-radius: 2px; }

      .abot-msg { display: flex; flex-direction: column; gap: 4px; }
      .abot-msg.user { align-items: flex-end; }
      .abot-msg.bot { align-items: flex-start; }

      .abot-bubble {
        padding: 8px 12px; border-radius: 4px;
        max-width: 90%; line-height: 1.6; white-space: pre-wrap;
        font-size: 11.5px;
      }
      .abot-msg.user .abot-bubble {
        background: color-mix(in oklab, var(--primary, #00e6ff) 12%, transparent);
        border: 1px solid color-mix(in oklab, var(--primary, #00e6ff) 25%, transparent);
        color: var(--fg, #d6f4ff);
      }
      .abot-msg.bot .abot-bubble {
        background: rgba(255,255,255,0.03);
        border: 1px solid rgba(255,255,255,0.06);
        color: var(--fg, #d6f4ff);
      }
      .abot-msg.bot .abot-bubble .abot-comment {
        color: var(--primary, #00e6ff); font-weight: 600;
      }

      .abot-cta-row {
        display: flex; gap: 8px; margin-top: 6px; flex-wrap: wrap;
      }
      .abot-cta {
        padding: 5px 10px; border: 1px solid var(--primary, #00e6ff);
        background: transparent; color: var(--primary, #00e6ff);
        font-family: inherit; font-size: 10px; font-weight: 700;
        letter-spacing: 1px; cursor: pointer; text-decoration: none;
        border-radius: 2px; transition: all .2s; display: inline-block;
      }
      .abot-cta:hover {
        background: color-mix(in oklab, var(--primary, #00e6ff) 15%, transparent);
        box-shadow: 0 0 12px color-mix(in oklab, var(--primary, #00e6ff) 40%, transparent);
      }
      .abot-cta.sec { border-color: var(--dim, #3a5566); color: var(--dim, #3a5566); }
      .abot-cta.sec:hover { border-color: var(--primary, #00e6ff); color: var(--primary, #00e6ff); }

      .abot-typing { display: flex; gap: 5px; align-items: center; padding: 6px 0; }
      .abot-typing span {
        width: 5px; height: 5px; border-radius: 50%;
        background: var(--primary, #00e6ff); animation: abot-blink 1s infinite;
      }
      .abot-typing span:nth-child(2) { animation-delay: .2s; }
      .abot-typing span:nth-child(3) { animation-delay: .4s; }
      @keyframes abot-blink { 0%,100% { opacity: .2; } 50% { opacity: 1; } }

      #abot-form {
        padding: 12px 14px; border-top: 1px solid color-mix(in oklab, var(--primary, #00e6ff) 18%, transparent);
        display: flex; gap: 8px;
      }
      #abot-input {
        flex: 1; background: rgba(255,255,255,0.04); border: 1px solid color-mix(in oklab, var(--primary, #00e6ff) 22%, transparent);
        color: var(--fg, #d6f4ff); font-family: inherit; font-size: 12px;
        padding: 8px 10px; outline: none; border-radius: 2px;
        transition: border-color .2s;
      }
      #abot-input::placeholder { color: var(--dim, #3a5566); }
      #abot-input:focus { border-color: color-mix(in oklab, var(--primary, #00e6ff) 55%, transparent); }
      #abot-send {
        padding: 8px 14px; background: transparent;
        border: 1px solid var(--primary, #00e6ff); color: var(--primary, #00e6ff);
        font-family: inherit; font-size: 11px; font-weight: 700; cursor: pointer;
        letter-spacing: 1px; border-radius: 2px; transition: all .2s;
      }
      #abot-send:hover { background: color-mix(in oklab, var(--primary, #00e6ff) 15%, transparent); }

      @media (max-width: 480px) {
        #abot-panel { width: calc(100vw - 24px); right: 12px; bottom: 84px; }
        #abot-btn { bottom: 16px; right: 16px; }
      }
    `;

    const styleEl = document.createElement('style');
    styleEl.textContent = css;
    document.head.appendChild(styleEl);

    document.body.insertAdjacentHTML('beforeend', `
      <button id="abot-btn" title="AnansiBot" aria-label="Ouvrir AnansiBot">⬡</button>

      <div id="abot-panel" role="dialog" aria-label="AnansiBot">
        <div id="abot-header">
          // ANANSIBOT
          <span>ANANSI SIX · MARSEILLE</span>
        </div>
        <div id="abot-msgs"></div>
        <form id="abot-form" autocomplete="off">
          <input id="abot-input" type="text" placeholder="Pose ta question..." aria-label="Message" maxlength="200" />
          <button id="abot-send" type="submit">SEND</button>
        </form>
      </div>
    `);
  }

  // ─── CTA LINKS ───────────────────────────────────────────────────────
  function buildCTALinks(lang) {
    const links = [];
    if (KB.contact.email) {
      links.push({ label: lang === 'fr' ? '✉ Email' : '✉ Email', href: `mailto:${KB.contact.email}` });
    }
    links.push({ label: 'GitHub', href: `https://${KB.contact.github}` });
    links.push({ label: 'Instagram', href: `https://instagram.com/${KB.contact.instagram.replace('@', '')}` });
    if (KB.contact.linkedin) {
      links.push({ label: 'LinkedIn', href: `https://${KB.contact.linkedin}`, sec: true });
    }
    return links;
  }

  // ─── RENDER MSG ──────────────────────────────────────────────────────
  function renderMsg(role, text, { showCTA = false, lang = 'fr' } = {}) {
    const msgs = document.getElementById('abot-msgs');
    const wrap = document.createElement('div');
    wrap.className = `abot-msg ${role}`;

    const bubble = document.createElement('div');
    bubble.className = 'abot-bubble';

    // Colorise les lignes commençant par //
    if (role === 'bot') {
      bubble.innerHTML = text.split('\n').map(line => {
        if (line.startsWith('//')) return `<span class="abot-comment">${escapeHtml(line)}</span>`;
        return escapeHtml(line);
      }).join('\n');
    } else {
      bubble.textContent = text;
    }

    wrap.appendChild(bubble);

    if (showCTA && role === 'bot') {
      const ctaRow = document.createElement('div');
      ctaRow.className = 'abot-cta-row';
      buildCTALinks(lang).forEach(link => {
        const a = document.createElement('a');
        a.href = link.href;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.className = `abot-cta${link.sec ? ' sec' : ''}`;
        a.textContent = link.label;
        ctaRow.appendChild(a);
      });
      wrap.appendChild(ctaRow);
    }

    msgs.appendChild(wrap);
    msgs.scrollTop = msgs.scrollHeight;
  }

  function escapeHtml(s) {
    return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  function showTyping() {
    const msgs = document.getElementById('abot-msgs');
    const el = document.createElement('div');
    el.className = 'abot-msg bot';
    el.id = 'abot-typing-indicator';
    el.innerHTML = '<div class="abot-typing"><span></span><span></span><span></span></div>';
    msgs.appendChild(el);
    msgs.scrollTop = msgs.scrollHeight;
  }

  function removeTyping() {
    document.getElementById('abot-typing-indicator')?.remove();
  }

  // ─── LOGIQUE ─────────────────────────────────────────────────────────
  let isOpen = false;
  let welcomed = false;

  function togglePanel() {
    const panel = document.getElementById('abot-panel');
    const btn = document.getElementById('abot-btn');
    isOpen = !isOpen;

    if (isOpen) {
      panel.style.display = 'flex';
      requestAnimationFrame(() => panel.classList.add('visible'));
      btn.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
      document.getElementById('abot-input').focus();

      if (!welcomed) {
        welcomed = true;
        const lang = navigator.language?.startsWith('fr') ? 'fr' : 'en';
        renderMsg('bot', lang === 'fr' ? MSGS.welcome_fr : MSGS.welcome_en, { lang });
      }
    } else {
      panel.classList.remove('visible');
      btn.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
      setTimeout(() => { if (!isOpen) panel.style.display = 'none'; }, 220);
    }
  }

  function handleSend(e) {
    e?.preventDefault();
    const input = document.getElementById('abot-input');
    const text = input.value.trim();
    if (!text) return;

    renderMsg('user', text);
    input.value = '';

    showTyping();
    setTimeout(() => {
      removeTyping();
      const result = match(text);
      renderMsg('bot', result.text, { showCTA: result.showCTA, lang: result.lang });
    }, 600 + Math.random() * 400);
  }

  // ─── INIT ─────────────────────────────────────────────────────────────
  function init() {
    buildUI();

    document.getElementById('abot-btn').addEventListener('click', togglePanel);
    document.getElementById('abot-form').addEventListener('submit', handleSend);

    // Fermer avec Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen) togglePanel();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
