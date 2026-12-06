// Xevrali Translate — бургер-меню, тема и эффекты появления

const menuBtn = document.getElementById("menuBtn");
const themeToggle = document.getElementById("themeToggle");
const drawer = document.getElementById("drawer");
const terms = document.getElementById("terms");
const termsClose = document.getElementById("termsClose");
const navItems = document.querySelectorAll(".nav-item");

// ---------- Эффект появления ----------
// Контейнеры 0–80мс, иконки/текст 120–420мс,
// контуры 400–800мс, цветовая схема 700–1250мс.
function playReveal(el) {
  if (!el) return;
  el.classList.remove("reveal");
  void el.offsetWidth; // перезапуск анимации
  el.classList.add("reveal");
  clearTimeout(el._revealTimer);
  el._revealTimer = setTimeout(() => el.classList.remove("reveal"), 1300);
}

// ---------- Тема ----------
function applyTheme(theme) {
  const dark = theme === "dark";
  document.body.classList.toggle("dark", dark);

  document
    .querySelectorAll("#themeToggle .material-symbols-rounded, #sidebarThemeToggle .material-symbols-rounded")
    .forEach((icon) => {
      icon.textContent = dark ? "light_mode" : "dark_mode";
    });

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = dark ? "#000000" : "#f1eff7";

  localStorage.setItem("xevrali-theme", theme);
}

function initTheme() {
  const saved = localStorage.getItem("xevrali-theme");
  if (saved) return applyTheme(saved);
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(prefersDark ? "dark" : "light");
}

themeToggle.addEventListener("click", () => {
  const next = document.body.classList.contains("dark") ? "light" : "dark";
  applyTheme(next);
});

// ---------- Левая капсула (десктоп) ----------
const sidebar = document.getElementById("sidebar");
const sidebarMenuBtn = document.getElementById("sidebarMenuBtn");
const sidebarThemeToggle = document.getElementById("sidebarThemeToggle");
const menuBackdrop = document.getElementById("menuBackdrop");

function setSidebarExpanded(expanded) {
  if (!sidebar) return;
  sidebar.classList.toggle("is-expanded", expanded);
  if (sidebarMenuBtn) {
    sidebarMenuBtn.setAttribute("aria-expanded", expanded ? "true" : "false");
    const burger = sidebarMenuBtn.querySelector(".sidebar__burger");
    if (burger) burger.textContent = expanded ? "menu_open" : "menu";
  }
  if (menuBackdrop) menuBackdrop.classList.toggle("is-visible", expanded);
  document.body.classList.toggle("menu-open", expanded);
}

if (sidebarMenuBtn) {
  sidebarMenuBtn.addEventListener("click", () => {
    setSidebarExpanded(!sidebar.classList.contains("is-expanded"));
  });
}

if (menuBackdrop) {
  menuBackdrop.addEventListener("click", () => setSidebarExpanded(false));
}

if (sidebarThemeToggle) {
  sidebarThemeToggle.addEventListener("click", () => {
    const next = document.body.classList.contains("dark") ? "light" : "dark";
    applyTheme(next);
  });
}

// На мобильной ширине всегда сворачиваем капсулу
const desktopQuery = window.matchMedia("(min-width: 1000px)");
if (desktopQuery.addEventListener) {
  desktopQuery.addEventListener("change", (e) => {
    if (!e.matches) setSidebarExpanded(false);
  });
}

// ---------- Бургер-меню ----------
function openDrawer() {
  drawer.classList.add("is-open");
  drawer.setAttribute("aria-hidden", "false");
  playReveal(drawer);
}

function closeDrawer() {
  drawer.classList.remove("is-open");
  drawer.setAttribute("aria-hidden", "true");
}

function openTerms() {
  terms.classList.add("is-open");
  terms.setAttribute("aria-hidden", "false");
  terms.scrollTop = 0;
  playReveal(terms);
}

function closeTerms() {
  terms.classList.remove("is-open");
  terms.setAttribute("aria-hidden", "true");
  setActive("home");
}

function setActive(name) {
  navItems.forEach((item) =>
    item.classList.toggle("is-active", item.dataset.nav === name)
  );
}

menuBtn.addEventListener("click", openDrawer);
termsClose.addEventListener("click", closeTerms);

navItems.forEach((item) => {
  item.addEventListener("click", () => {
    const nav = item.dataset.nav;
    setActive(nav);
    closeDrawer();
    setSidebarExpanded(false);
    if (nav === "terms") openTerms();
  });
});

document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (langPicker.classList.contains("is-open")) return closeLanguagePicker();
  if (recorder.classList.contains("is-open")) return closeRecorder();
  if (terms.classList.contains("is-open")) return closeTerms();
  if (sidebar && sidebar.classList.contains("is-expanded")) return setSidebarExpanded(false);
  if (drawer.classList.contains("is-open")) return closeDrawer();
});

// ---------- Поля, счётчик, озвучка и копирование ----------
const sourceText = document.getElementById("sourceText");
const resultText = document.getElementById("resultText");
const charCounter = document.getElementById("charCounter");
const micBtn = document.getElementById("micBtn");
const speakSourceBtn = document.getElementById("speakSourceBtn");
const speakResultBtn = document.getElementById("speakResultBtn");
const copyBtn = document.getElementById("copyBtn");

const MAX_CHARS = 5000;

// 5000 -> "5.000"
function formatCount(n) {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function updateCounter() {
  const len = sourceText.value.length;
  charCounter.textContent = `${formatCount(len)}/${formatCount(MAX_CHARS)}`;
  charCounter.classList.toggle("is-full", len >= MAX_CHARS);
}

sourceText.addEventListener("input", updateCounter);
updateCounter();

// Поле перевода: пока пусто — виден плейсхолдер "Перевод"
function setResult(text) {
  resultText.textContent = text || "";
  resultText.classList.toggle("has-value", Boolean(text));
  // Новый перевод всегда начинается с первой строки
  resultText.scrollTop = 0;
}

function flashIcon(btn, name, ms = 1400) {
  const icon = btn.querySelector(".material-symbols-rounded");
  if (!icon) return;
  if (!icon.dataset.original) icon.dataset.original = icon.textContent;
  icon.textContent = name;
  clearTimeout(btn._flashTimer);
  btn._flashTimer = setTimeout(() => {
    icon.textContent = icon.dataset.original;
  }, ms);
}

// ---------- Озвучка (Web Speech API) ----------
let speakingBtn = null;

function setSpeaking(btn, on) {
  btn.classList.toggle("is-speaking", on);
  const icon = btn.querySelector(".material-symbols-rounded");
  if (icon) icon.textContent = on ? "stop_circle" : "volume_up";
}

function stopSpeaking() {
  if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel();
  if (speakingBtn) {
    setSpeaking(speakingBtn, false);
    speakingBtn = null;
  }
}

function speak(btn, text, lang) {
  const value = text.trim();
  if (!value) return;
  if (speakingBtn === btn) return stopSpeaking();

  stopSpeaking();
  const utterance = new SpeechSynthesisUtterance(value);
  utterance.lang = lang;
  utterance.rate = 1;

  const done = () => {
    if (speakingBtn !== btn) return;
    setSpeaking(btn, false);
    speakingBtn = null;
  };
  utterance.onend = done;
  utterance.onerror = done;

  speakingBtn = btn;
  setSpeaking(btn, true);
  speechSynthesis.speak(utterance);
}

speakSourceBtn.addEventListener("click", () =>
  speak(speakSourceBtn, sourceText.value, sourceLocale)
);

speakResultBtn.addEventListener("click", () =>
  speak(speakResultBtn, resultText.textContent, targetLocale)
);

// ---------- Копирование ----------
copyBtn.addEventListener("click", async () => {
  const text = resultText.textContent.trim();
  if (!text) return;

  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Запасной вариант для http/старых браузеров
    const tmp = document.createElement("textarea");
    tmp.value = text;
    tmp.style.position = "fixed";
    tmp.style.opacity = "0";
    document.body.appendChild(tmp);
    tmp.select();
    document.execCommand("copy");
    tmp.remove();
  }

  flashIcon(copyBtn, "check");

  // Подпись кнопки: «Скопировать» → «Скопировано»
  const copyLabel = copyBtn.querySelector(".action-btn__label");
  if (copyLabel) {
    if (!copyLabel.dataset.original) copyLabel.dataset.original = copyLabel.textContent;
    copyLabel.textContent = "Скопировано";
    clearTimeout(copyBtn._labelTimer);
    copyBtn._labelTimer = setTimeout(() => {
      copyLabel.textContent = copyLabel.dataset.original || "Скопировать";
    }, 1400);
  }
});

// ---------- Выбор языка ----------
const langPicker = document.getElementById("langPicker");
const langPickerContent = langPicker.querySelector(".lang-picker__content");
const recentSection = document.getElementById("recentSection");
const recentList = document.getElementById("recentList");
const langList = document.getElementById("langList");
const langPickerClose = document.getElementById("langPickerClose");
const sourceLangBtn = document.getElementById("sourceLangBtn");
const targetLangBtn = document.getElementById("targetLangBtn");
const sourceLangLabel = document.getElementById("sourceLangLabel");
const targetLangLabel = document.getElementById("targetLangLabel");
const swapBtn = document.getElementById("swapBtn");
const langsBar = document.querySelector(".langs");

const LANGUAGES = [
  { code: "RUS", name: "Русский", locale: "ru-RU" },
  { code: "ENG", name: "Английский", label: "English", locale: "en-US" },
  { code: "KAZ", name: "Казахский", locale: "kk-KZ" },
  { code: "UKR", name: "Украинский", locale: "uk-UA" },
  { code: "BEL", name: "Белорусский", locale: "be-BY" },
  { code: "DEU", name: "Немецкий", locale: "de-DE" },
  { code: "FRA", name: "Французский", locale: "fr-FR" },
  { code: "SPA", name: "Испанский", locale: "es-ES" },
  { code: "ITA", name: "Итальянский", locale: "it-IT" },
  { code: "POR", name: "Португальский", locale: "pt-PT" },
  { code: "POL", name: "Польский", locale: "pl-PL" },
  { code: "CES", name: "Чешский", locale: "cs-CZ" },
  { code: "SLK", name: "Словацкий", locale: "sk-SK" },
  { code: "BUL", name: "Болгарский", locale: "bg-BG" },
  { code: "SRP", name: "Сербский", locale: "sr-RS" },
  { code: "HRV", name: "Хорватский", locale: "hr-HR" },
  { code: "SLV", name: "Словенский", locale: "sl-SI" },
  { code: "RON", name: "Румынский", locale: "ro-RO" },
  { code: "HUN", name: "Венгерский", locale: "hu-HU" },
  { code: "ELL", name: "Греческий", locale: "el-GR" },
  { code: "TUR", name: "Турецкий", locale: "tr-TR" },
  { code: "AZE", name: "Азербайджанский", locale: "az-AZ" },
  { code: "HYE", name: "Армянский", locale: "hy-AM" },
  { code: "KAT", name: "Грузинский", locale: "ka-GE" },
  { code: "UZB", name: "Узбекский", locale: "uz-UZ" },
  { code: "KIR", name: "Киргизский", locale: "ky-KG" },
  { code: "TGK", name: "Таджикский", locale: "tg-TJ" },
  { code: "TUK", name: "Туркменский", locale: "tk-TM" },
  { code: "MON", name: "Монгольский", locale: "mn-MN" },
  { code: "ZHO", name: "Китайский", locale: "zh-CN" },
  { code: "JPN", name: "Японский", locale: "ja-JP" },
  { code: "KOR", name: "Корейский", locale: "ko-KR" },
  { code: "VIE", name: "Вьетнамский", locale: "vi-VN" },
  { code: "THA", name: "Тайский", locale: "th-TH" },
  { code: "IND", name: "Индонезийский", locale: "id-ID" },
  { code: "MSA", name: "Малайский", locale: "ms-MY" },
  { code: "HIN", name: "Хинди", locale: "hi-IN" },
  { code: "BEN", name: "Бенгальский", locale: "bn-BD" },
  { code: "URD", name: "Урду", locale: "ur-PK" },
  { code: "ARA", name: "Арабский", locale: "ar-SA" },
  { code: "FAS", name: "Персидский", locale: "fa-IR" },
  { code: "HEB", name: "Иврит", locale: "he-IL" },
  { code: "SWA", name: "Суахили", locale: "sw-KE" },
  { code: "AMH", name: "Амхарский", locale: "am-ET" },
  { code: "NLD", name: "Нидерландский", locale: "nl-NL" },
  { code: "SWE", name: "Шведский", locale: "sv-SE" },
  { code: "NOR", name: "Норвежский", locale: "nb-NO" },
  { code: "DAN", name: "Датский", locale: "da-DK" },
  { code: "FIN", name: "Финский", locale: "fi-FI" },
  { code: "ISL", name: "Исландский", locale: "is-IS" }
];

let pickerSide = "target";
let sourceCode = "RUS";
let targetCode = "ENG";
let sourceLocale = "ru-RU";
let targetLocale = "en-US";

const RECENT_KEY = "xevrali-recent-langs";
const RECENT_LIMIT = 5;

function findLanguage(code) {
  return LANGUAGES.find((lang) => lang.code === code);
}

function readRecentCodes() {
  try {
    const saved = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    if (!Array.isArray(saved)) return [];
    return saved.filter((code) => findLanguage(code));
  } catch {
    return [];
  }
}

function createLangRow(lang) {
  const row = document.createElement("button");
  row.type = "button";
  row.className = "lang-row";
  row.dataset.code = lang.code;

  const code = document.createElement("span");
  code.className = "lang-row__code";
  code.textContent = lang.code;

  const name = document.createElement("span");
  name.className = "lang-row__name";
  name.textContent = lang.name;

  row.append(code, name);
  row.addEventListener("click", () => chooseLanguage(lang));
  return row;
}

function buildLanguageList() {
  const fragment = document.createDocumentFragment();

  LANGUAGES.forEach((lang) => {
    fragment.appendChild(createLangRow(lang));
  });

  langList.appendChild(fragment);
}

// Недавние: показываем только реально выбранные языки, иначе секции нет
function renderRecent() {
  const langs = readRecentCodes().map(findLanguage).filter(Boolean);

  recentList.textContent = "";

  if (!langs.length) {
    recentSection.hidden = true;
    return;
  }

  const fragment = document.createDocumentFragment();
  langs.forEach((lang) => fragment.appendChild(createLangRow(lang)));
  recentList.appendChild(fragment);
  recentSection.hidden = false;
}

function rememberLanguage(code) {
  const codes = readRecentCodes().filter((item) => item !== code);
  codes.unshift(code);
  localStorage.setItem(RECENT_KEY, JSON.stringify(codes.slice(0, RECENT_LIMIT)));
  renderRecent();
}

function updatePickerSelection() {
  const activeCode = pickerSide === "source" ? sourceCode : targetCode;
  [recentList, langList].forEach((list) => {
    list.querySelectorAll(".lang-row").forEach((row) => {
      row.classList.toggle("is-selected", row.dataset.code === activeCode);
    });
  });
}

function openLanguagePicker(side) {
  pickerSide = side;
  renderRecent();
  updatePickerSelection();
  langPicker.classList.add("is-open");
  langPicker.setAttribute("aria-hidden", "false");
  document.body.classList.add("lang-picker-open");

  requestAnimationFrame(() => {
    // Если есть «Недавние», всегда показываем их сверху
    if (!recentSection.hidden) {
      langPickerContent.scrollTop = 0;
      return;
    }

    const selected = langList.querySelector(".lang-row.is-selected");
    if (!selected) return;

    const contentRect = langPickerContent.getBoundingClientRect();
    const rowRect = selected.getBoundingClientRect();
    const rowTop = rowRect.top - contentRect.top + langPickerContent.scrollTop;
    langPickerContent.scrollTop =
      rowTop - langPickerContent.clientHeight / 2 + selected.offsetHeight / 2;
  });
}

function closeLanguagePicker() {
  langPicker.classList.remove("is-open");
  langPicker.setAttribute("aria-hidden", "true");
  document.body.classList.remove("lang-picker-open");
}

function chooseLanguage(lang) {
  if (pickerSide === "source") {
    sourceCode = lang.code;
    sourceLocale = lang.locale;
    sourceLangLabel.textContent = lang.label || lang.name;
    localStorage.setItem("xevrali-source-lang", lang.code);
  } else {
    targetCode = lang.code;
    targetLocale = lang.locale;
    targetLangLabel.textContent = lang.label || lang.name;
    localStorage.setItem("xevrali-target-lang", lang.code);
  }
  rememberLanguage(lang.code);
  closeLanguagePicker();
  translateNow();
}

// Обмен языков местами: подписи гаснут, меняются и появляются заново
let swapTimer = 0;
let swapResetTimer = 0;
let spinTimer = 0;

function swapLanguages() {
  if (!swapBtn || !langsBar || swapBtn.disabled) return;

  clearTimeout(swapTimer);
  clearTimeout(swapResetTimer);
  swapBtn.disabled = true;

  // Останавливаем текущий перевод, чтобы он не перезаписал обмен
  cancelTranslation();

  // Полный оборот иконки, независимо от смены подписей
  clearTimeout(spinTimer);
  swapBtn.classList.remove("is-spinning");
  void swapBtn.offsetWidth;
  swapBtn.classList.add("is-spinning");
  spinTimer = setTimeout(() => swapBtn.classList.remove("is-spinning"), 700);

  langsBar.classList.remove("is-swapped");
  langsBar.classList.add("is-swapping");

  swapTimer = setTimeout(() => {
    const previousSource = { code: sourceCode, locale: sourceLocale };
    const previousText = sourceText.value;
    const previousResult = resultText.textContent;
    const hasResult = previousResult.trim().length > 0;

    sourceCode = targetCode;
    sourceLocale = targetLocale;
    targetCode = previousSource.code;
    targetLocale = previousSource.locale;

    const nextSource = findLanguage(sourceCode);
    const nextTarget = findLanguage(targetCode);

    sourceLangLabel.textContent = nextSource ? nextSource.label || nextSource.name : sourceCode;
    targetLangLabel.textContent = nextTarget ? nextTarget.label || nextTarget.name : targetCode;

    localStorage.setItem("xevrali-source-lang", sourceCode);
    localStorage.setItem("xevrali-target-lang", targetCode);

    updatePickerSelection();

    // Тексты тоже меняются местами: перевод встаёт в поле ввода, оригинал — в перевод
    if (hasResult) {
      sourceText.value = previousResult.slice(0, MAX_CHARS);
      updateCounter();
      setResult(previousText);
      pulseSwapFields();
    }

    langsBar.classList.remove("is-swapping");
    langsBar.classList.add("is-swapped");

    swapResetTimer = setTimeout(() => {
      langsBar.classList.remove("is-swapped");
      swapBtn.disabled = false;
    }, 520);

    // Если перевода ещё не было — просто переводим имеющийся текст на новый язык.
    // Если тексты поменялись, они уже являются переводом друг друга — повторно не гоняем.
    if (!hasResult) translateNow();
  }, 280);
}

// Мягкое появление текста после обмена
function pulseSwapFields() {
  [sourceText, resultText].forEach((el) => {
    el.classList.remove("is-swap-in");
    void el.offsetWidth;
    el.classList.add("is-swap-in");
    clearTimeout(el._swapTimer);
    el._swapTimer = setTimeout(() => el.classList.remove("is-swap-in"), 400);
  });
}

sourceLangBtn.addEventListener("click", () => openLanguagePicker("source"));
targetLangBtn.addEventListener("click", () => openLanguagePicker("target"));
swapBtn.addEventListener("click", swapLanguages);
swapBtn.addEventListener("animationend", (event) => {
  if (event.animationName !== "swapSpin") return;
  clearTimeout(spinTimer);
  swapBtn.classList.remove("is-spinning");
});
langPickerClose.addEventListener("click", closeLanguagePicker);

buildLanguageList();
renderRecent();

// Восстанавливаем выбранные языки
const savedSourceLang = LANGUAGES.find(
  (lang) => lang.code === localStorage.getItem("xevrali-source-lang")
);
const savedTargetLang = LANGUAGES.find(
  (lang) => lang.code === localStorage.getItem("xevrali-target-lang")
);

if (savedSourceLang) {
  sourceCode = savedSourceLang.code;
  sourceLocale = savedSourceLang.locale;
  sourceLangLabel.textContent = savedSourceLang.label || savedSourceLang.name;
}

if (savedTargetLang) {
  targetCode = savedTargetLang.code;
  targetLocale = savedTargetLang.locale;
  targetLangLabel.textContent = savedTargetLang.label || savedTargetLang.name;
}

// ---------- Реальный перевод ----------
// Работает без ключа: официальный бесплатный MyMemory + запасной Google.
// Если понадобится личный ключ DeepL/Яндекс/Google Cloud — его можно добавить сюда.
const TRANSLATE_TIMEOUT = 15000;
const MIN_TRANSLATE_MS = 2000;
const translationCache = new Map();
const TRANSLATION_CACHE_LIMIT = 80;

let translateTimer = 0;
let translateController = null;
let translateSeq = 0;
let loadingStartedAt = 0;

function apiLang(locale) {
  return String(locale).split("-")[0].toLowerCase();
}

// Сколько строк реально занимает текст в поле — столько и полос скелетона.
// Ширина каждой полосы повторяет длину соответствующей строки.
const resultSkeleton = document.querySelector(".result-skeleton");
const measureCanvas = document.createElement("canvas");
const measureCtx = measureCanvas.getContext("2d");

function measureSourceLines(text) {
  const value = String(text).replace(/\r/g, "");
  if (!value.trim()) return [];

  const style = getComputedStyle(sourceText);
  const maxWidth = sourceText.clientWidth || 320;
  measureCtx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;

  const widths = [];

  const pushLine = (line) => {
    if (!line) return;
    const ratio = measureCtx.measureText(line).width / maxWidth;
    widths.push(Math.min(1, Math.max(0.22, ratio)));
  };

  value.split("\n").forEach((paragraph) => {
    if (!paragraph.trim()) {
      widths.push(0.22);
      return;
    }

    const words = paragraph.trim().split(/\s+/);
    let line = "";

    words.forEach((word) => {
      const test = line ? `${line} ${word}` : word;
      if (line && measureCtx.measureText(test).width > maxWidth) {
        pushLine(line);
        line = word;
      } else {
        line = test;
      }
    });

    pushLine(line);
  });

  return widths;
}

function renderSkeleton(text) {
  if (!resultSkeleton) return;

  const allWidths = measureSourceLines(text);
  const count = Math.min(allWidths.length || 1, 24);

  // Все полосы разные: где-то короче, где-то длиннее
  const SKELETON_WIDTHS = [
    64, 86, 58, 92, 71, 49, 81, 66, 95, 55, 77, 88,
    61, 45, 90, 69, 83, 57, 74, 96, 52, 80, 63, 47
  ];
  const widths = Array.from(
    { length: count },
    (_, index) => SKELETON_WIDTHS[index % SKELETON_WIDTHS.length] / 100
  );

  const available = resultSkeleton.clientHeight || 160;
  const gap = count > 9 ? 6 : 10;
  let height = count > 9 ? 6 : 8;

  if (count * height + (count - 1) * gap > available) {
    height = Math.max(3, Math.floor((available - (count - 1) * gap) / count));
  }

  resultSkeleton.style.setProperty("--sk-gap", `${gap}px`);
  resultSkeleton.style.setProperty("--sk-height", `${height}px`);

  while (resultSkeleton.children.length < count) {
    const line = document.createElement("span");
    line.className = "result-skeleton__line";
    resultSkeleton.appendChild(line);
  }

  while (resultSkeleton.children.length > count) {
    resultSkeleton.lastElementChild.remove();
  }

  Array.from(resultSkeleton.children).forEach((line, index) => {
    line.style.setProperty("--w", `${widths[index] * 100}%`);
    line.style.setProperty("--i", String(index));
  });
}

// Режем длинный текст на куски, не разрывая слова
function splitForTranslation(text, limit) {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (!normalized) return [];
  if (normalized.length <= limit) return [normalized];

  const pieces = normalized.match(/[^.!?…;]+[.!?…;]*/g) || [normalized];
  const chunks = [];
  let current = "";

  const flush = () => {
    if (current.trim()) chunks.push(current.trim());
    current = "";
  };

  pieces.forEach((raw) => {
    const piece = raw.trim();
    if (!piece) return;

    if (piece.length > limit) {
      piece.split(" ").forEach((word) => {
        if ((current + " " + word).trim().length > limit) flush();
        current = current ? `${current} ${word}` : word;
      });
      return;
    }

    if ((current + " " + piece).trim().length > limit) flush();
    current = current ? `${current} ${piece}` : piece;
  });

  flush();
  return chunks;
}

function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const external = options.signal;

  if (external) {
    if (external.aborted) controller.abort();
    else external.addEventListener("abort", () => controller.abort(), { once: true });
  }

  const timer = setTimeout(() => controller.abort(), TRANSLATE_TIMEOUT);

  return fetch(url, { ...options, signal: controller.signal }).finally(() =>
    clearTimeout(timer)
  );
}

async function translateByGoogle(text, from, to) {
  const url =
    "https://translate.googleapis.com/translate_a/single?client=gtx&dt=t" +
    `&sl=${encodeURIComponent(from)}&tl=${encodeURIComponent(to)}` +
    `&q=${encodeURIComponent(text)}`;

  const res = await fetchWithTimeout(url);
  if (!res.ok) throw new Error(`Google: ${res.status}`);

  const data = await res.json();
  if (!Array.isArray(data) || !Array.isArray(data[0])) {
    throw new Error("Google: пустой ответ");
  }

  return data[0].map((part) => (Array.isArray(part) ? part[0] || "" : "")).join("");
}

async function translateByMyMemory(text, from, to) {
  const url =
    "https://api.mymemory.translated.net/get" +
    `?q=${encodeURIComponent(text)}` +
    `&langpair=${encodeURIComponent(from)}|${encodeURIComponent(to)}`;

  const res = await fetchWithTimeout(url);
  if (!res.ok) throw new Error(`MyMemory: ${res.status}`);

  const data = await res.json();
  const translated = data?.responseData?.translatedText;

  if (!translated || typeof translated !== "string") {
    throw new Error("MyMemory: пустой ответ");
  }

  if (/MYMEMORY WARNING|QUERY LENGTH LIMIT|INVALID/i.test(translated)) {
    throw new Error("MyMemory: лимит");
  }

  return translated;
}

async function translateText(text, from, to, signal) {
  const cacheKey = `${from}|${to}|${text}`;
  if (translationCache.has(cacheKey)) return translationCache.get(cacheKey);

  let result = "";

  try {
    const chunks = splitForTranslation(text, 700);
    const parts = [];

    for (const chunk of chunks) {
      if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
      parts.push(await translateByGoogle(chunk, from, to));
    }

    result = parts.join(" ").trim();
  } catch (error) {
    if (signal?.aborted || error.name === "AbortError") throw error;

    // Запасной бесплатный сервис
    const chunks = splitForTranslation(text, 220);
    const parts = [];

    for (const chunk of chunks) {
      if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
      parts.push(await translateByMyMemory(chunk, from, to));
    }

    result = parts.join(" ").trim();
  }

  if (!result) throw new Error("Пустой перевод");

  translationCache.set(cacheKey, result);
  if (translationCache.size > TRANSLATION_CACHE_LIMIT) {
    translationCache.delete(translationCache.keys().next().value);
  }

  return result;
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function setTranslating(on) {
  const wrap = resultText.closest(".field-wrap");
  resultText.classList.toggle("is-loading", on);
  if (wrap) {
    wrap.classList.toggle("is-loading", on);
    if (!on) wrap.classList.remove("is-finishing");
    wrap.setAttribute("aria-busy", on ? "true" : "false");
  }
}

function beginLoading() {
  const wrap = resultText.closest(".field-wrap");
  if (wrap) wrap.classList.remove("is-finishing");
  loadingStartedAt = performance.now();
  setTranslating(true);
  renderSkeleton(sourceText.value);
}

// Скелетон уезжает справа налево перед появлением текста
function playSkeletonExit() {
  const wrap = resultText.closest(".field-wrap");
  if (!wrap) return Promise.resolve();

  wrap.classList.add("is-finishing");

  return new Promise((resolve) => {
    setTimeout(() => {
      wrap.classList.remove("is-finishing");
      resolve();
    }, 520);
  });
}

// Держим скелетон минимум 2 секунды
async function holdLoadingMin() {
  const remaining = MIN_TRANSLATE_MS - (performance.now() - loadingStartedAt);
  if (remaining > 0) await wait(remaining);
}

function cancelTranslation() {
  clearTimeout(translateTimer);
  translateTimer = 0;
  translateSeq++;
  if (translateController) {
    translateController.abort();
    translateController = null;
  }
}

async function translateNow() {
  const text = sourceText.value.trim();

  clearTimeout(translateTimer);
  translateTimer = 0;

  if (translateController) translateController.abort();

  if (!text) {
    translateSeq++;
    setResult("");
    setTranslating(false);
    return;
  }

  const seq = ++translateSeq;
  translateController = new AbortController();
  const { signal } = translateController;

  const wrap = resultText.closest(".field-wrap");
  if (!wrap || !wrap.classList.contains("is-loading")) beginLoading();

  try {
    const translated = await translateText(
      text,
      apiLang(sourceLocale),
      apiLang(targetLocale),
      signal
    );
    if (seq !== translateSeq) return;
    await holdLoadingMin();
    if (seq !== translateSeq) return;
    await playSkeletonExit();
    if (seq !== translateSeq) return;
    setResult(translated);
  } catch (error) {
    if (seq !== translateSeq || error.name === "AbortError") return;
    await holdLoadingMin();
    if (seq !== translateSeq) return;
    await playSkeletonExit();
    if (seq !== translateSeq) return;
    setResult(navigator.onLine ? "Не удалось перевести" : "Нет интернета");
  } finally {
    if (seq === translateSeq) setTranslating(false);
  }
}

function scheduleTranslation(delay = 500) {
  clearTimeout(translateTimer);
  translateTimer = setTimeout(translateNow, delay);
}

sourceText.addEventListener("input", () => {
  if (!sourceText.value.trim()) {
    cancelTranslation();
    setResult("");
    setTranslating(false);
    return;
  }

  // Скелетон появляется сразу, перевод — после короткой паузы
  beginLoading();
  scheduleTranslation(500);
});

// ---------- Запись голосом ----------
const recorder = document.getElementById("recorder");
const recorderStop = document.getElementById("recorderStop");
const recorderClose = document.getElementById("recorderClose");
const recTranscript = document.getElementById("recTranscript");
const recFinalText = document.getElementById("recFinalText");
const recInterimText = document.getElementById("recInterimText");
const waveCanvas = document.getElementById("waveCanvas");
const waveCtx = waveCanvas.getContext("2d");

let recStream = null;
let recAudioCtx = null;
let recAnalyser = null;
let recTimeData = null;
let waveRaf = 0;
let waveW = 0;
let waveH = 0;
let waveFrom = "#6c5ce7";
let waveTo = "#0b57d0";

// История амплитуд: новые звуки входят справа и уплывают влево
const WAVE_HISTORY_LEN = 240;   // сколько сэмплов храним (окно ~1.6 c)
const WAVE_SAMPLE_RATE = 150;   // новых сэмплов в секунду
let waveHistory = new Array(WAVE_HISTORY_LEN).fill(0.05);
let waveCursor = 0;             // дробный накопитель новых сэмплов
let waveTime = 0;               // время в сэмплах — для текстуры полосок
let waveEnv = 0.06;             // сглаженная громкость
let lastWaveTs = 0;
let barCount = 0;               // число видимых полосок

let recSession = 0;
let recognition = null;
let recManualStop = false;
let finalTranscript = "";
let interimTranscript = "";

function readWaveColors() {
  const cs = getComputedStyle(document.body);
  waveFrom = cs.getPropertyValue("--accent").trim() || waveFrom;
  waveTo = cs.getPropertyValue("--lang-color").trim() || waveTo;
}

function sizeWave() {
  const rect = waveCanvas.getBoundingClientRect();
  waveW = rect.width;
  waveH = rect.height;
  if (!waveW || !waveH) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  waveCanvas.width = Math.round(waveW * dpr);
  waveCanvas.height = Math.round(waveH * dpr);
  waveCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

  barCount = Math.max(24, Math.min(72, Math.round(waveW / 9)));
}

function resetWave() {
  waveHistory = new Array(WAVE_HISTORY_LEN).fill(0.05);
  waveCursor = 0;
  waveTime = 0;
  waveEnv = 0.06;
  lastWaveTs = 0;
}

// Добавляем один новый сэмпл справа — вся «лента» уезжает влево
function pushWaveSample(env) {
  waveTime += 1 / WAVE_SAMPLE_RATE;

  // Лёгкая текстура, чтобы полоски были разной высоты
  const texture =
    0.5 +
    0.3 * Math.abs(Math.sin(waveTime * 12.9)) +
    0.2 * Math.abs(Math.sin(waveTime * 41.7 + 1.3));

  const value = Math.max(0.05, Math.min(1, (0.22 + env * 1.5) * texture));
  waveHistory.push(value);
  if (waveHistory.length > WAVE_HISTORY_LEN) waveHistory.shift();
}

function drawWave(dt) {
  if (!waveW || !waveH) return;

  // Текущая громкость: RMS + пик по времени
  let envTarget;
  if (recAnalyser && recTimeData) {
    recAnalyser.getByteTimeDomainData(recTimeData);
    let sum = 0;
    let peak = 0;
    for (let i = 0; i < recTimeData.length; i++) {
      const v = (recTimeData[i] - 128) / 128;
      sum += v * v;
      const a = Math.abs(v);
      if (a > peak) peak = a;
    }
    const rms = Math.sqrt(sum / recTimeData.length);
    envTarget = Math.min(1, rms * 3.2 + peak * 0.6);
  } else {
    // Микрофон недоступен — мягкая «живая» громкость
    const t = performance.now() / 1000;
    envTarget =
      0.16 +
      0.18 * Math.abs(Math.sin(t * 1.7)) +
      0.12 * Math.abs(Math.sin(t * 3.1 + 1));
  }
  envTarget = Math.max(0.04, envTarget);

  // Сглаживание: быстро вверх, мягко вниз
  const lerp = envTarget > waveEnv ? 0.5 : 0.08;
  waveEnv += (envTarget - waveEnv) * lerp;

  // Сколько новых сэмплов добавить за кадр (дробно, для плавности)
  const perFrame = Math.min(8, (dt / 1000) * WAVE_SAMPLE_RATE);
  waveCursor += perFrame;
  let added = 0;
  while (waveCursor >= 1 && added < 12) {
    pushWaveSample(waveEnv);
    waveCursor -= 1;
    added++;
  }

  const ctx = waveCtx;
  ctx.clearRect(0, 0, waveW, waveH);

  const n = barCount;
  const slot = waveW / n;
  const barW = Math.max(2, slot * 0.55);
  const centerY = waveH / 2;
  const maxH = waveH * 0.9;

  const gradient = ctx.createLinearGradient(0, 0, waveW, 0);
  gradient.addColorStop(0, waveFrom);
  gradient.addColorStop(1, waveTo);
  ctx.fillStyle = gradient;

  const len = waveHistory.length;
  const last = len - 1;

  for (let i = 0; i < n; i++) {
    const pos = n > 1 ? i / (n - 1) : 0; // 0 — слева, 1 — справа (свежее)

    // Плавно тянем значение из истории
    const fidx = pos * last;
    const i0 = Math.floor(fidx);
    const i1 = Math.min(last, i0 + 1);
    const amp = waveHistory[i0] + (waveHistory[i1] - waveHistory[i0]) * (fidx - i0);

    const barH = Math.max(3, amp * maxH);
    const x = (i + 0.5) * slot - barW / 2;
    const y = centerY - barH / 2;

    // Старые данные у левого края мягко тают
    const fade = Math.min(1, 0.35 + pos * 1.15);
    ctx.globalAlpha = (0.4 + Math.min(0.6, amp * 0.9)) * fade;

    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(x, y, barW, barH, barW / 2);
    } else {
      ctx.rect(x, y, barW, barH);
    }
    ctx.fill();
  }

  ctx.globalAlpha = 1;
}

function waveLoop(ts) {
  const now = typeof ts === "number" ? ts : performance.now();
  const dt = lastWaveTs ? Math.min(50, now - lastWaveTs) : 16;
  lastWaveTs = now;
  drawWave(dt);
  waveRaf = requestAnimationFrame(waveLoop);
}

// ---------- Расшифровка речи ----------
function renderTranscript() {
  const finalText = finalTranscript.replace(/\s+/g, " ").trim();
  const interimText = interimTranscript.replace(/\s+/g, " ").trim();

  recFinalText.textContent = finalText;
  recInterimText.textContent = interimText ? (finalText ? " " : "") + interimText : "";
  recTranscript.classList.toggle("is-empty", !finalText && !interimText);
  if (finalText || interimText) recTranscript.scrollTop = recTranscript.scrollHeight;
}

function resetTranscript() {
  // Каждая запись начинается с чистого листа
  finalTranscript = "";
  interimTranscript = "";
  recTranscript.dataset.placeholder = "Слушаю…";
  recFinalText.textContent = "";
  recInterimText.textContent = "";
  recTranscript.classList.add("is-empty");
}

function setRecognitionHint(text) {
  if (!recTranscript.classList.contains("is-empty")) return;
  recTranscript.dataset.placeholder = text;
}

function startRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    setRecognitionHint("Распознавание не поддерживается");
    return;
  }

  const rec = new SpeechRecognition();
  recognition = rec;
  rec.lang = sourceLocale;
  rec.continuous = true;
  rec.interimResults = true;
  rec.maxAlternatives = 1;

  let failed = false;

  rec.onresult = (event) => {
    if (recognition !== rec) return;

    let interim = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];
      const text = result[0].transcript;
      if (result.isFinal) {
        finalTranscript += text + " ";
      } else {
        interim += text;
      }
    }

    interimTranscript = interim;
    renderTranscript();
  };

  rec.onerror = (event) => {
    if (recognition !== rec) return;

    const messages = {
      "not-allowed": "Разрешите доступ к микрофону",
      "service-not-allowed": "Разрешите доступ к микрофону",
      network: "Нет сети для распознавания",
      "audio-capture": "Микрофон не найден",
      "no-speech": "Слушаю…",
      aborted: "Слушаю…"
    };

    if (event.error === "not-allowed" || event.error === "service-not-allowed" ||
        event.error === "network" || event.error === "audio-capture") {
      failed = true;
    }

    if (messages[event.error]) setRecognitionHint(messages[event.error]);
  };

  rec.onend = () => {
    if (recognition !== rec) return;
    // Chrome часто останавливается на паузах — продолжаем слушать
    if (failed || recManualStop || !recorder.classList.contains("is-open")) return;
    try {
      rec.start();
    } catch {
      /* уже запущено */
    }
  };

  try {
    rec.start();
  } catch {
    setRecognitionHint("Не удалось запустить распознавание");
  }
}

function stopRecognition() {
  recManualStop = true;
  if (recognition) {
    const rec = recognition;
    recognition = null;
    try {
      rec.stop();
    } catch {
      /* уже остановлено */
    }
  }
}

// Переносим только новую расшифровку, сохраняя уже введённый текст
function commitTranscript() {
  const text = `${finalTranscript} ${interimTranscript}`
    .replace(/\s+/g, " ")
    .trim();
  if (!text) return;

  const current = sourceText.value.trim();
  const combined = current ? `${current} ${text}` : text;
  sourceText.value = combined.slice(0, MAX_CHARS);
  sourceText.dispatchEvent(new Event("input", { bubbles: true }));
}

async function openRecorder() {
  const session = ++recSession;
  readWaveColors();
  recorder.classList.add("is-open");
  recorder.setAttribute("aria-hidden", "false");
  document.body.classList.add("recorder-open");

  recManualStop = false;
  resetTranscript();
  startRecognition();

  requestAnimationFrame(() => {
    sizeWave();
    resetWave();
    cancelAnimationFrame(waveRaf);
    waveLoop();
  });

  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error("unsupported");
    }

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    // Экран успели закрыть или открыть заново, пока ждали разрешение
    if (session !== recSession || !recorder.classList.contains("is-open")) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }
    recStream = stream;

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    recAudioCtx = new AudioCtx();
    if (recAudioCtx.state === "suspended") await recAudioCtx.resume();

    const source = recAudioCtx.createMediaStreamSource(recStream);
    recAnalyser = recAudioCtx.createAnalyser();
    recAnalyser.fftSize = 1024;
    recAnalyser.smoothingTimeConstant = 0.75;
    source.connect(recAnalyser);
    recTimeData = new Uint8Array(recAnalyser.fftSize);
  } catch {
    if (session !== recSession) return;
    recAnalyser = null;
    recTimeData = null;
  }
}

function closeRecorder() {
  if (!recorder.classList.contains("is-open")) return;

  recSession++;
  recorder.classList.remove("is-open");
  recorder.setAttribute("aria-hidden", "true");
  document.body.classList.remove("recorder-open");

  stopRecognition();
  commitTranscript();

  cancelAnimationFrame(waveRaf);
  waveRaf = 0;
  waveHistory = [];
  barCount = 0;
  recAnalyser = null;
  recTimeData = null;

  if (recStream) {
    recStream.getTracks().forEach((track) => track.stop());
    recStream = null;
  }

  if (recAudioCtx) {
    const ctx = recAudioCtx;
    recAudioCtx = null;
    ctx.close().catch(() => {});
  }
}

micBtn.addEventListener("click", openRecorder);
recorderStop.addEventListener("click", closeRecorder);
if (recorderClose) recorderClose.addEventListener("click", closeRecorder);

window.addEventListener("resize", () => {
  if (recorder.classList.contains("is-open")) sizeWave();
});

// ---------- Инициализация ----------
initTheme();

// Эффект при загрузке страницы
playReveal(document.querySelector(".app"));
playReveal(document.querySelector(".content"));
playReveal(document.querySelector(".topbar"));
