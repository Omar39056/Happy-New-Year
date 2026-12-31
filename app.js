(() => {
  // If opened without a personal #p= link, open the Owner Login page
  if (!window.location.hash.startsWith("#p=")) {
    window.location.replace("index.html");
    return;
  }

  function decodePersonPayload(hashStr) {
    if (!hashStr || !hashStr.startsWith("#p=")) return null;
    try {
      let b64 = hashStr.slice(3).replace(/-/g, "+").replace(/_/g, "/");
      while (b64.length % 4) b64 += "=";
      const bin = atob(b64);
      const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
      return JSON.parse(new TextDecoder().decode(bytes));
    } catch {
      return null;
    }
  }

  const baseCfg = window.GIFT_CONFIG;
  const customPerson = decodePersonPayload(window.location.hash);
  const cfg = { ...baseCfg };

  if (customPerson) {
    const personName = (customPerson.name || "").trim() || baseCfg.name;
    cfg.name = personName;
    cfg.toLabel = `إلى ${personName}`;
    cfg.greetingName = personName;
    cfg.letterSalutation = `${personName}،`;
    cfg.passcode = customPerson.passcode || "";
    cfg.letterParagraphs = Array.isArray(customPerson.letterParagraphs)
      ? customPerson.letterParagraphs
      : baseCfg.letterParagraphs;
    if (customPerson.signature) cfg.letterSignature = customPerson.signature;
    cfg.questionText = customPerson.question !== undefined ? customPerson.question : baseCfg.questionText;
    if (customPerson.yesText) cfg.yesText = customPerson.yesText;
    if (customPerson.noInitialText) cfg.noInitialText = customPerson.noInitialText;
    if (Array.isArray(customPerson.noDodges) && customPerson.noDodges.length) {
      cfg.noDodges = customPerson.noDodges;
    }
    cfg.yesCelebrationTitle = customPerson.yesCelebrationTitle || "أحلى بداية لـ 2027 سوا ♥";
    cfg.yesCelebrationNote =
      customPerson.yesCelebrationNote || `كل سنة وإنت طيب يا ${personName}، ويارب السنة الجديدة كلها فرحة.`;
  }

  const canvas = document.getElementById("skyCanvas");
  const ctx = canvas.getContext("2d");

  // Screens
  const passcodeScreen = document.getElementById("passcodeScreen");
  const passcodeForm = document.getElementById("passcodeForm");
  const passcodeInput = document.getElementById("passcodeInput");
  const passcodeError = document.getElementById("passcodeError");
  const countdownScreen = document.getElementById("countdownScreen");
  const newYearScreen = document.getElementById("newYearScreen");
  const envelopeScreen = document.getElementById("envelopeScreen");
  const letterScreen = document.getElementById("letterScreen");

  // Elements
  const tDays = document.getElementById("tDays");
  const tHours = document.getElementById("tHours");
  const tMinutes = document.getElementById("tMinutes");
  const tSeconds = document.getElementById("tSeconds");

  const envelopeBtn = document.getElementById("envelopeBtn");
  const yesBtn = document.getElementById("yesBtn");
  const noBtn = document.getElementById("noBtn");
  const noSubHint = document.getElementById("noSubHint");
  const answerStack = document.getElementById("answerStack");
  const yesResultBox = document.getElementById("yesResultBox");

  // URL demo support: `?demo=1` sets a 4-second countdown for testing before midnight
  const params = new URLSearchParams(window.location.search);
  const isDemo = params.get("demo") === "1";
  let targetTime = isDemo
    ? Date.now() + 4500
    : new Date(cfg.targetIsoLocal || "2027-01-01T00:00:00").getTime();

  let width = 0;
  let height = 0;
  let dpr = 1;
  const needsPasscode = Boolean(cfg.passcode && cfg.passcode.trim());
  const sessionKey = `ny27_unlocked_${window.location.hash.slice(0, 32)}`;
  const alreadyUnlocked = !needsPasscode || sessionStorage.getItem(sessionKey) === "1";
  let stage = alreadyUnlocked ? "countdown" : "passcode"; // passcode | countdown | fireworks | envelope | letter
  let fireworksActive = false;
  let fireworkTimer = 0;
  let envelopeOpened = false;
  let noCount = 0;

  // Moving stars in the background
  const stars = Array.from({ length: 130 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.6 + Math.random() * 1.5,
    vx: (Math.random() - 0.5) * 0.008,
    vy: -0.004 - Math.random() * 0.012,
    phase: Math.random() * Math.PI * 2,
    gold: Math.random() > 0.45
  }));

  const sparks = [];

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function populateText() {
    document.title = `2027 • ${cfg.name}`;
    document.getElementById("countdownTitle").textContent = cfg.countdownTitle;
    document.getElementById("countdownHint").textContent = cfg.countdownHint;
    document.getElementById("greetingName").textContent = cfg.greetingName || cfg.name;
    document.getElementById("toLabel").textContent = cfg.toLabel || `إلى ${cfg.name}`;
    document.getElementById("paperPeekText").textContent = cfg.letterSalutation || `${cfg.name}،`;
    document.getElementById("envelopeHint").textContent = cfg.envelopeHint;

    document.getElementById("letterBadge").textContent = cfg.letterBadge;
    document.getElementById("letterSalutation").textContent = cfg.letterSalutation;
    document.getElementById("letterBody").innerHTML = (cfg.letterParagraphs || [])
      .map((p) => `<p>${escapeHtml(p)}</p>`)
      .join("");
    document.getElementById("letterSignature").textContent = cfg.letterSignature;

    // Question
    const qSection = document.getElementById("questionSection");
    if (!cfg.questionText || !cfg.questionText.trim()) {
      qSection.classList.add("hidden-block");
    } else {
      document.getElementById("questionKicker").textContent = cfg.questionKicker;
      document.getElementById("questionText").textContent = cfg.questionText;
      yesBtn.textContent = cfg.yesText;
      noBtn.textContent = cfg.noInitialText;
      noSubHint.textContent = cfg.noSubHint || "";
      document.getElementById("yesCelebrationTitle").textContent = cfg.yesCelebrationTitle;
      document.getElementById("yesCelebrationNote").textContent = cfg.yesCelebrationNote;
    }

    document.getElementById("passcodeTitle").textContent = `أهلاً يا ${cfg.name}`;
    if (stage === "passcode") {
      countdownScreen.classList.add("hidden");
      passcodeScreen.classList.remove("hidden");
    } else {
      countdownScreen.classList.remove("hidden");
    }
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // ==================== FIREWORKS & STARS ====================
  function launchFirework(x, y) {
    const colors = ["#f2d388", "#fff3d1", "#e6b45e", "#f7a8b8", "#ffffff"];
    const baseColor = colors[Math.floor(Math.random() * colors.length)];
    const count = 42;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.15;
      const speed = 55 + Math.random() * 145;
      sparks.push({
        x,
        y,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed,
        color: baseColor,
        size: 1.4 + Math.random() * 1.8,
        life: 1.2 + Math.random() * 0.7,
        maxLife: 1.9
      });
    }
  }

  function launchBurstSet(count = 2) {
    for (let i = 0; i < count; i++) {
      launchFirework(
        width * (0.15 + Math.random() * 0.7),
        height * (0.14 + Math.random() * 0.42)
      );
    }
  }

  let last = performance.now();
  let elapsed = 0;

  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    elapsed += dt;

    ctx.clearRect(0, 0, width, height);

    // Moving background stars
    stars.forEach((s) => {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.x < 0) s.x = 1;
      if (s.x > 1) s.x = 0;
      if (s.y < 0) s.y = 1;
      if (s.y > 1) s.y = 0;

      const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(elapsed * 2.2 + s.phase));
      ctx.fillStyle = s.gold
        ? `rgba(235, 205, 140, ${alpha.toFixed(3)})`
        : `rgba(255, 246, 236, ${(alpha * 0.85).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Fireworks bursts when active
    if (fireworksActive) {
      fireworkTimer += dt;
      if (fireworkTimer > 0.58) {
        fireworkTimer = 0;
        launchBurstSet(1 + (Math.random() > 0.5 ? 1 : 0));
      }
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.985;
      p.vy = p.vy * 0.985 + 48 * dt;
      p.life -= dt;
      if (p.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    requestAnimationFrame(tick);
  }

  // ==================== STAGE FLOW ====================
  function pad2(n) {
    return String(Math.max(0, n)).padStart(2, "0");
  }

  function startMidnightCelebration() {
    if (stage !== "countdown") return;
    stage = "fireworks";
    countdownScreen.classList.add("hidden");
    newYearScreen.classList.remove("hidden");

    fireworksActive = true;
    launchBurstSet(3);

    const duration = cfg.fireworksMs || 10000;
    setTimeout(() => {
      fireworksActive = false;
      stage = "envelope";
      newYearScreen.classList.add("hidden");
      envelopeScreen.classList.remove("hidden");
    }, duration);
  }

  function updateCountdown() {
    if (stage !== "countdown") return;
    const diff = targetTime - Date.now();
    if (diff <= 0) {
      tDays.textContent = "00";
      tHours.textContent = "00";
      tMinutes.textContent = "00";
      tSeconds.textContent = "00";
      startMidnightCelebration();
      return;
    }

    const totalSec = Math.ceil(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;

    tDays.textContent = pad2(days);
    tHours.textContent = pad2(hours);
    tMinutes.textContent = pad2(minutes);
    tSeconds.textContent = pad2(seconds);
  }

  // Envelope click -> flap opens -> paper slides out -> letter screen reveals
  envelopeBtn.addEventListener("click", () => {
    if (envelopeOpened || stage !== "envelope") return;
    envelopeOpened = true;
    envelopeBtn.classList.add("opening");

    setTimeout(() => {
      stage = "letter";
      envelopeScreen.classList.add("hidden");
      letterScreen.classList.remove("hidden");
    }, 1150);
  });

  // Dodging "هفكر" / No button
  noBtn.addEventListener("click", () => {
    noCount += 1;
    const lines = cfg.noDodges || ["مفيش تفكير في الموضوع ده 😄", "يلا بقى دوسي أكيد!"];
    const nextLine = lines[(noCount - 1) % lines.length];
    noBtn.textContent = nextLine;
    noBtn.classList.add("dodging");

    const rect = noBtn.getBoundingClientRect();
    const pad = 16;
    const maxX = Math.max(pad, width - rect.width - pad);
    const maxY = Math.max(pad, height - rect.height - pad);

    let nextX = pad + Math.random() * (maxX - pad);
    let nextY = pad + Math.random() * (maxY - pad);

    if (Math.hypot(nextX - rect.left, nextY - rect.top) < 85) {
      nextX = rect.left < width / 2 ? maxX - pad : pad;
      nextY = rect.top < height / 2 ? maxY - pad : pad;
    }

    noBtn.style.left = `${Math.round(nextX)}px`;
    noBtn.style.top = `${Math.round(nextY)}px`;

    const scale = 1 + Math.min(noCount, 6) * 0.06;
    yesBtn.style.transform = `scale(${scale})`;
  });

  // Yes ("أكيد") button
  yesBtn.addEventListener("click", () => {
    noBtn.classList.add("hidden");
    answerStack.classList.add("hidden-block");
    yesResultBox.classList.remove("hidden-block");
    fireworksActive = true;
    launchBurstSet(4);
    setTimeout(() => {
      fireworksActive = false;
    }, 7000);
  });

  passcodeForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const entered = passcodeInput.value.trim();
    if (entered === String(cfg.passcode).trim()) {
      sessionStorage.setItem(sessionKey, "1");
      passcodeError.classList.add("hidden-block");
      passcodeScreen.classList.add("hidden");
      countdownScreen.classList.remove("hidden");
      if (isDemo) targetTime = Date.now() + 4500;
      stage = "countdown";
      updateCountdown();
    } else {
      passcodeError.classList.remove("hidden-block");
      const card = passcodeScreen.querySelector(".passcode-card");
      card.classList.remove("shake");
      void card.offsetWidth;
      card.classList.add("shake");
    }
  });

  window.addEventListener("resize", resize);

  resize();
  populateText();
  updateCountdown();
  setInterval(updateCountdown, 250);
  requestAnimationFrame(tick);
})();
