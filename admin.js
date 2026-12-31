(() => {
  const cfg = window.GIFT_CONFIG || {};
  const OWNER_PASS = String(cfg.ownerPassword || "omar2027");
  const STORAGE_KEY = "ny27_admin_people_v1";
  const SESSION_OWNER = "ny27_owner_auth";

  const loginView = document.getElementById("loginView");
  const dashboardView = document.getElementById("dashboardView");
  const ownerLoginForm = document.getElementById("ownerLoginForm");
  const ownerPassInput = document.getElementById("ownerPassInput");
  const loginError = document.getElementById("loginError");

  const usersList = document.getElementById("usersList");
  const showAddBtn = document.getElementById("showAddBtn");
  const personFormWrap = document.getElementById("personFormWrap");
  const formHeading = document.getElementById("formHeading");
  const personForm = document.getElementById("personForm");
  const cancelFormBtn = document.getElementById("cancelFormBtn");
  const toastBox = document.getElementById("toastBox");

  const editIdEl = document.getElementById("editId");
  const pNameEl = document.getElementById("pName");
  const pPassEl = document.getElementById("pPass");
  const pLetterEl = document.getElementById("pLetter");
  const pSignEl = document.getElementById("pSign");
  const pQuestionEl = document.getElementById("pQuestion");
  const pYesEl = document.getElementById("pYes");
  const pNoInitEl = document.getElementById("pNoInit");
  const pNoDodgesEl = document.getElementById("pNoDodges");
  const pYesTitleEl = document.getElementById("pYesTitle");
  const pYesNoteEl = document.getElementById("pYesNote");

  function encodePayload(obj) {
    const json = JSON.stringify(obj);
    const bytes = new TextEncoder().encode(json);
    let bin = "";
    bytes.forEach((b) => {
      bin += String.fromCharCode(b);
    });
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function buildPersonLink(person, demo = false) {
    const payload = {
      name: person.name,
      passcode: person.passcode || "",
      letterParagraphs: person.letterParagraphs,
      signature: person.signature,
      question: person.question,
      yesText: person.yesText,
      noInitialText: person.noInitialText,
      noDodges: person.noDodges,
      yesCelebrationTitle: person.yesCelebrationTitle,
      yesCelebrationNote: person.yesCelebrationNote
    };
    const base = new URL("gift.html", window.location.href);
    if (demo) base.searchParams.set("demo", "1");
    base.hash = `p=${encodePayload(payload)}`;
    return base.toString();
  }

  function loadPeople() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed) && parsed.length) return parsed;
    } catch {
      // ignore storage parse error
    }
    return [
      {
        id: "nour-default",
        name: cfg.name || "نور",
        passcode: "",
        letterParagraphs: cfg.letterParagraphs || [],
        signature: cfg.letterSignature || "— عمر ♥",
        question: cfg.questionText || "نكمّل 2027 سوا؟",
        yesText: cfg.yesText || "أكيد",
        noInitialText: cfg.noInitialText || "هفكر",
        noDodges: cfg.noDodges || [],
        yesCelebrationTitle: cfg.yesCelebrationTitle || "أحلى بداية لـ 2027 سوا ♥",
        yesCelebrationNote: cfg.yesCelebrationNote || "كل سنة وإنتي طيبة يا نور، ويارب السنة الجاية كلها فرحة."
      }
    ];
  }

  function savePeople(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }

  function showToast(msg) {
    toastBox.textContent = msg;
    toastBox.classList.remove("hidden-block");
    setTimeout(() => toastBox.classList.add("hidden-block"), 2800);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderUsers() {
    const people = loadPeople();
    usersList.innerHTML = "";
    if (!people.length) {
      usersList.innerHTML = '<p class="sub">لسه مفيش أشخاص—اضغط "+ إضافة شخص جديد".</p>';
      return;
    }

    people.forEach((person) => {
      const card = document.createElement("div");
      card.className = "user-card";
      const passInfo = person.passcode ? `باسورد: ${escapeHtml(person.passcode)}` : "بدون باسورد";
      const qInfo = person.question ? escapeHtml(person.question) : "بدون سؤال";

      card.innerHTML = `
        <div class="user-meta">
          <h3>${escapeHtml(person.name)}</h3>
          <p>${passInfo} • ${qInfo}</p>
        </div>
        <div class="user-actions">
          <button class="btn-outline copy-btn" type="button">نسخ اللينك</button>
          <a class="btn-outline" href="${escapeHtml(buildPersonLink(person, true))}" target="_blank" rel="noopener">معاينة 5ث</a>
          <button class="btn-outline edit-btn" type="button">تعديل</button>
          <button class="btn-outline del-btn" type="button">حذف</button>
        </div>
      `;

      card.querySelector(".copy-btn").addEventListener("click", async () => {
        const url = buildPersonLink(person, false);
        try {
          await navigator.clipboard.writeText(url);
          showToast(`تم نسخ لينك ${person.name}!`);
        } catch {
          prompt("انسخ اللينك ده:", url);
        }
      });

      card.querySelector(".edit-btn").addEventListener("click", () => {
        openForm(person);
      });

      card.querySelector(".del-btn").addEventListener("click", () => {
        const next = loadPeople().filter((p) => p.id !== person.id);
        savePeople(next);
        renderUsers();
      });

      usersList.appendChild(card);
    });
  }

  function openForm(person = null) {
    personFormWrap.classList.remove("hidden-block");
    if (person) {
      formHeading.textContent = `تعديل بيانات: ${person.name}`;
      editIdEl.value = person.id;
      pNameEl.value = person.name || "";
      pPassEl.value = person.passcode || "";
      pLetterEl.value = (person.letterParagraphs || []).join("\n");
      pSignEl.value = person.signature || "— عمر ♥";
      pQuestionEl.value = person.question || "";
      pYesEl.value = person.yesText || "أكيد";
      pNoInitEl.value = person.noInitialText || "هفكر";
      pNoDodgesEl.value = (person.noDodges || []).join("\n");
      pYesTitleEl.value = person.yesCelebrationTitle || "أحلى بداية لـ 2027 سوا ♥";
      pYesNoteEl.value = person.yesCelebrationNote || "كل سنة وإنتي طيبة، ويارب السنة الجديدة كلها فرحة.";
    } else {
      formHeading.textContent = "إضافة شخص جديد";
      editIdEl.value = "";
      pNameEl.value = "";
      pPassEl.value = "";
      pLetterEl.value = "";
      pSignEl.value = "— عمر ♥";
      pQuestionEl.value = "نكمّل 2027 سوا؟";
      pYesEl.value = "أكيد";
      pNoInitEl.value = "هفكر";
      pNoDodgesEl.value = "مفيش تفكير في الموضوع ده 😄\nعشان خاطري 🥺\nيلا بقى دوسي أكيد!\nعمر هيزعل كده 😢";
      pYesTitleEl.value = "أحلى بداية لـ 2027 سوا ♥";
      pYesNoteEl.value = "كل سنة وإنتي طيبة، ويارب السنة الجديدة كلها فرحة.";
    }
    personFormWrap.scrollIntoView({ behavior: "smooth" });
  }

  showAddBtn.addEventListener("click", () => openForm(null));
  cancelFormBtn.addEventListener("click", () => personFormWrap.classList.add("hidden-block"));

  personForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const list = loadPeople();
    const id = editIdEl.value || `p_${Date.now()}`;
    const entry = {
      id,
      name: pNameEl.value.trim(),
      passcode: pPassEl.value.trim(),
      letterParagraphs: pLetterEl.value
        .split(/\n+/)
        .map((s) => s.trim())
        .filter(Boolean),
      signature: pSignEl.value.trim() || "— عمر ♥",
      question: pQuestionEl.value.trim(),
      yesText: pYesEl.value.trim() || "أكيد",
      noInitialText: pNoInitEl.value.trim() || "هفكر",
      noDodges: pNoDodgesEl.value
        .split(/\n+/)
        .map((s) => s.trim())
        .filter(Boolean),
      yesCelebrationTitle: pYesTitleEl.value.trim() || "أحلى بداية لـ 2027 سوا ♥",
      yesCelebrationNote: pYesNoteEl.value.trim() || "كل سنة وإنتي طيبة، ويارب السنة الجديدة كلها فرحة."
    };

    const existingIdx = list.findIndex((p) => p.id === id);
    if (existingIdx !== -1) list[existingIdx] = entry;
    else list.push(entry);

    savePeople(list);
    renderUsers();
    personFormWrap.classList.add("hidden-block");

    const link = buildPersonLink(entry, false);
    try {
      await navigator.clipboard.writeText(link);
      showToast(`تم حفظ ${entry.name} ونسخ اللينك الخاص!`);
    } catch {
      showToast(`تم حفظ ${entry.name}! اضغط "نسخ اللينك".`);
    }
  });

  function unlockDashboard() {
    loginView.classList.add("hidden-block");
    dashboardView.classList.remove("hidden-block");
    renderUsers();
  }

  ownerLoginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (ownerPassInput.value.trim() === OWNER_PASS) {
      sessionStorage.setItem(SESSION_OWNER, "1");
      loginError.classList.add("hidden-block");
      unlockDashboard();
    } else {
      loginError.classList.remove("hidden-block");
    }
  });

  if (sessionStorage.getItem(SESSION_OWNER) === "1") {
    unlockDashboard();
  }
})();
