// Xevrali Translate — бургер-меню, тема и эффекты появления

const terms = document.getElementById("terms");
const termsClose = document.getElementById("termsClose");
const termsContent = document.getElementById("termsContent");
const termsStatus = document.getElementById("termsStatus");
const termsTopBtn = document.getElementById("termsTopBtn");
const termsLangFab = document.getElementById("termsLangFab");
const navItems = document.querySelectorAll(".nav-item");

// ---------- Язык интерфейса ----------
// Русские строки — исходные. Для английского есть готовый словарь,
// остальные языки переводятся автоматически и кешируются в браузере.
const UI_STRINGS = {
  "nav.home": "Главная",
  "nav.terms": "Условия пользования",
  "theme.toggle": "Сменить тему",
  "theme.label": "Тема",
  "sidebar.aria": "Меню",
  "menu.open": "Открыть меню",
  "lang.source": "Выбрать язык ввода",
  "lang.target": "Выбрать язык перевода",
  "lang.swap": "Поменять языки местами",
  "field.source": "Введите текст",
  "field.result": "Перевод",
  "action.record": "Записать",
  "action.record.aria": "Записать голосом",
  "action.speak": "Озвучить",
  "action.speakSource.aria": "Озвучить текст",
  "action.speakResult.aria": "Озвучить перевод",
  "action.copy": "Скопировать",
  "action.copy.aria": "Скопировать перевод",
  "action.copied": "Скопировано",
  "recorder.aria": "Запись голосом",
  "recorder.title": "Говорите",
  "recorder.listening": "Слушаю…",
  "recorder.stop": "Остановить запись",
  "recorder.closeAria": "Закрыть запись",
  "recorder.close": "Закрыть",
  "picker.aria": "Выбор языка",
  "picker.title": "Выбери язык",
  "picker.recent": "Недавние",
  "picker.all": "Все",
  "picker.close": "Закрыть",
  "terms.close": "Закрыть",
  "terms.title": "Условия пользования",
  "terms.lang": "Выбрать язык интерфейса",
  "terms.top": "Наверх",
  "terms.loading": "Перевод условий…",
  "terms.error": "Не удалось перевести условия",
  "error.translate": "Не удалось перевести",
  "error.offline": "Нет интернета",
  "rec.notSupported": "Распознавание не поддерживается",
  "rec.notAllowed": "Разрешите доступ к микрофону",
  "rec.network": "Нет сети для распознавания",
  "rec.noMic": "Микрофон не найден",
  "rec.failed": "Не удалось запустить распознавание"
};

const UI_EN = {
  "nav.home": "Home",
  "nav.terms": "Terms of Use",
  "theme.toggle": "Change theme",
  "theme.label": "Theme",
  "sidebar.aria": "Menu",
  "menu.open": "Open menu",
  "lang.source": "Choose source language",
  "lang.target": "Choose target language",
  "lang.swap": "Swap languages",
  "field.source": "Enter text",
  "field.result": "Translation",
  "action.record": "Record",
  "action.record.aria": "Record by voice",
  "action.speak": "Speak",
  "action.speakSource.aria": "Speak text",
  "action.speakResult.aria": "Speak translation",
  "action.copy": "Copy",
  "action.copy.aria": "Copy translation",
  "action.copied": "Copied",
  "recorder.aria": "Voice recording",
  "recorder.title": "Speak",
  "recorder.listening": "Listening…",
  "recorder.stop": "Stop recording",
  "recorder.closeAria": "Close recording",
  "recorder.close": "Close",
  "picker.aria": "Language selection",
  "picker.title": "Choose a language",
  "picker.recent": "Recent",
  "picker.all": "All",
  "picker.close": "Close",
  "terms.close": "Close",
  "terms.title": "Terms of Use",
  "terms.lang": "Choose interface language",
  "terms.top": "Back to top",
  "terms.loading": "Translating the terms…",
  "terms.error": "Could not translate the terms",
  "error.translate": "Translation failed",
  "error.offline": "No internet connection",
  "rec.notSupported": "Speech recognition is not supported",
  "rec.notAllowed": "Allow microphone access",
  "rec.network": "No network for recognition",
  "rec.noMic": "Microphone not found",
  "rec.failed": "Could not start recognition"
};

const UI_LANG_KEY = "xevrali-ui-lang";
const UI_DICT_PREFIX = "xevrali-ui-dict-v3:";
const UI_CACHE_VERSION = 3;
const UI_BATCH_LIMIT = 700;
const UI_BATCH_SEP = "\n@@|\n";

let uiCode = "RUS";
let uiLocale = "ru-RU";
let uiDict = { ...UI_STRINGS };
let uiApplySeq = 0;

function t(key) {
  return uiDict[key] || UI_STRINGS[key] || key;
}

function languageDisplay(lang) {
  if (!lang) return "";
  return lang.native || lang.label || lang.name || lang.code;
}

function readUiCache(code) {
  try {
    const raw = localStorage.getItem(UI_DICT_PREFIX + code);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || data.v !== UI_CACHE_VERSION || typeof data.d !== "object") {
      return null;
    }
    return data.d;
  } catch {
    return null;
  }
}

function writeUiCache(code, dict) {
  try {
    localStorage.setItem(
      UI_DICT_PREFIX + code,
      JSON.stringify({ v: UI_CACHE_VERSION, d: dict })
    );
  } catch {
    /* хранилище переполнено — не критично */
  }
}

function applyUiStrings(dict) {
  uiDict = { ...UI_STRINGS, ...(dict || {}) };
  document.documentElement.lang = (uiLocale || "ru").split("-")[0];

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });

  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    el.setAttribute("aria-label", t(el.dataset.i18nAria));
  });

  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    el.setAttribute("title", t(el.dataset.i18nTitle));
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });

  document.querySelectorAll("[data-i18n-data-placeholder]").forEach((el) => {
    el.dataset.placeholder = t(el.dataset.i18nDataPlaceholder);
  });

  // Подпись копирования живёт отдельно из-за состояния «Скопировано»
  const copyLabel = copyBtn.querySelector(".action-btn__label");
  if (copyLabel) {
    clearTimeout(copyBtn._labelTimer);
    copyLabel.dataset.original = t("action.copy");
    copyLabel.textContent = t("action.copy");
  }

  if (termsLangLabel) {
    termsLangLabel.textContent = languageDisplay(findLanguage(uiCode));
  }

  if (recTranscript && recTranscript.classList.contains("is-empty")) {
    recTranscript.dataset.placeholder = t("recorder.listening");
  }

  // Показываем ошибку перевода на выбранном языке, если она на экране
  if (resultText && resultText.dataset.errorKey) {
    resultText.textContent = t(resultText.dataset.errorKey);
  }

  if (termsStatus && termsStatus.dataset.i18nKey) {
    termsStatus.textContent = t(termsStatus.dataset.i18nKey);
  }

  // Условия переводим только когда экран действительно открыт
  if (terms && terms.classList.contains("is-open")) {
    void syncTermsLanguage();
  }
}

function setUiLoading(on) {
  if (!termsLangBtn) return;
  termsLangBtn.classList.toggle("is-loading", on);
  termsLangBtn.disabled = on;
  const chevron = termsLangBtn.querySelector(".terms__lang-chevron");
  if (chevron) chevron.textContent = on ? "progress_activity" : "expand_more";
}

// Переводим весь словарь интерфейса пакетами через Google (без ключа)
async function translateUiDictionary(locale) {
  const keys = Object.keys(UI_STRINGS);
  const batches = [];
  let batch = [];
  let length = 0;

  keys.forEach((key) => {
    const value = UI_STRINGS[key];
    if (batch.length && length + value.length > UI_BATCH_LIMIT) {
      batches.push(batch);
      batch = [];
      length = 0;
    }
    batch.push(key);
    length += value.length + UI_BATCH_SEP.length;
  });
  if (batch.length) batches.push(batch);

  // Пакеты переводим параллельно, чтобы смена языка не заставляла ждать
  const results = await Promise.all(
    batches.map(async (group) => {
      const groupDict = {};
      const text = group.map((key) => UI_STRINGS[key]).join(UI_BATCH_SEP);
      let parts = null;

      try {
        const translated = await translateByGoogle(text, "ru", apiLang(locale));
        const candidate = translated.split("@@|").map((part) => part.trim());
        if (candidate.length === group.length) parts = candidate;
      } catch {
        /* ниже переводим строки по одной */
      }

      if (parts) {
        group.forEach((key, index) => {
          groupDict[key] = parts[index] || UI_STRINGS[key];
        });
      } else {
        const singles = await Promise.all(
          group.map(async (key) => {
            try {
              const one = await translateByGoogle(UI_STRINGS[key], "ru", apiLang(locale));
              return [key, one.trim() || UI_STRINGS[key]];
            } catch {
              return [key, UI_STRINGS[key]];
            }
          })
        );
        singles.forEach(([key, value]) => {
          groupDict[key] = value;
        });
      }

      return groupDict;
    })
  );

  return Object.assign({}, ...results);
}

async function applyUiLanguage(lang) {
  if (!lang) return;
  const seq = ++uiApplySeq;
  uiCode = lang.code;
  uiLocale = lang.locale;
  localStorage.setItem(UI_LANG_KEY, lang.code);

  if (termsLangLabel) termsLangLabel.textContent = languageDisplay(lang);

  // Условия уходят в скелетон сразу, не дожидаясь перевода словаря интерфейса
  if (
    terms &&
    terms.classList.contains("is-open") &&
    lang.code !== "RUS" &&
    termsLoadedCode !== lang.code &&
    termsPendingCode !== lang.code &&
    !readTermsCache(lang.code)
  ) {
    showTermsSkeleton();
  }

  if (lang.code === "RUS") {
    setUiLoading(false);
    applyUiStrings(UI_STRINGS);
    return;
  }

  if (lang.code === "ENG") {
    setUiLoading(false);
    applyUiStrings(UI_EN);
    return;
  }

  const cached = readUiCache(lang.code);
  if (cached) {
    setUiLoading(false);
    applyUiStrings(cached);
    return;
  }

  setUiLoading(true);
  try {
    const dict = await translateUiDictionary(lang.locale);
    if (seq !== uiApplySeq) return;
    writeUiCache(lang.code, dict);
    applyUiStrings(dict);
  } catch {
    // Интерфейс не должен остаться пустым — показываем английский
    if (seq !== uiApplySeq) return;
    applyUiStrings(UI_EN);
  } finally {
    if (seq === uiApplySeq) setUiLoading(false);
  }
}

function initUiLanguage() {
  const saved = LANGUAGES.find(
    (lang) => lang.code === localStorage.getItem(UI_LANG_KEY)
  );
  const lang = saved || findLanguage("RUS") || LANGUAGES[0];
  uiCode = lang.code;
  uiLocale = lang.locale;
  if (termsLangLabel) termsLangLabel.textContent = languageDisplay(lang);
  void applyUiLanguage(lang);
}

// ---------- Условия пользования ----------
// Текст хранится блоками в terms-data.js. Русский показываем как есть,
// остальные языки переводим пакетами и кешируем в браузере.
const TERMS_CACHE_PREFIX = "xevrali-terms-v2:";
const TERMS_CACHE_VERSION = 2;
const TERMS_BATCH_LIMIT = 900;
const TERMS_BATCH_ITEMS = 10;

const TERMS_SOURCE_BLOCKS =
  typeof TERMS_SOURCE !== "undefined" && Array.isArray(TERMS_SOURCE)
    ? TERMS_SOURCE
    : [];

let termsLoadedCode = "";
let termsPendingCode = "";
let termsRenderSeq = 0;

function readTermsCache(code) {
  try {
    const raw = localStorage.getItem(TERMS_CACHE_PREFIX + code);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (
      !data ||
      data.v !== TERMS_CACHE_VERSION ||
      !Array.isArray(data.blocks)
    ) {
      return null;
    }
    return data.blocks;
  } catch {
    return null;
  }
}

function writeTermsCache(code, blocks) {
  try {
    localStorage.setItem(
      TERMS_CACHE_PREFIX + code,
      JSON.stringify({ v: TERMS_CACHE_VERSION, blocks })
    );
  } catch {
    /* места в хранилище может не хватить — не критично */
  }
}

function setTermsStatus(key, visible) {
  if (!termsStatus) return;
  termsStatus.hidden = !visible;
  termsStatus.textContent = visible && key ? t(key) : "";
  if (visible && key) termsStatus.dataset.i18nKey = key;
  else delete termsStatus.dataset.i18nKey;
}

function isHttpAddress(value) {
  return typeof value === "string" && /^https?:\/\//i.test(value);
}

function renderTermsBlocks(blocks) {
  if (!termsContent || !Array.isArray(blocks)) return;
  const frag = document.createDocumentFragment();

  blocks.forEach((block) => {
    let el;

    switch (block.t) {
      case "h1":
        el = document.createElement("h1");
        el.className = "terms-doc__title";
        el.textContent = block.s || "";
        break;

      case "h2":
        el = document.createElement("h2");
        el.className = "terms-doc__h2";
        el.textContent = block.s || "";
        break;

      case "p":
        el = document.createElement("p");
        el.className = "terms-doc__p";
        el.textContent = block.s || "";
        break;

      case "info": {
        el = document.createElement("p");
        el.className = "terms-doc__info";
        const strong = document.createElement("strong");
        strong.textContent = block.label || "";
        el.append(strong, document.createTextNode(" "));

        if (isHttpAddress(block.value)) {
          const link = document.createElement("a");
          link.className = "terms-doc__link";
          link.href = block.value;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.textContent = block.value;
          el.append(link);
        } else {
          el.append(document.createTextNode(block.value || ""));
        }
        break;
      }

      case "ul": {
        el = document.createElement("ul");
        el.className = "terms-doc__bullets";
        (block.items || []).forEach((item) => {
          const li = document.createElement("li");
          li.textContent = item;
          el.append(li);
        });
        break;
      }

      case "rule":
        el = document.createElement("div");
        el.className = "terms-doc__rule";
        break;

      case "em":
        el = document.createElement("p");
        el.className = "terms-doc__note";
        el.textContent = block.s || "";
        break;

      default:
        return;
    }

    frag.append(el);
  });

  termsContent.classList.remove("is-skeleton", "is-entering");
  termsContent.replaceChildren(frag);
  void termsContent.offsetWidth;
  termsContent.classList.add("is-entering");
  clearTimeout(termsContent._enterTimer);
  termsContent._enterTimer = setTimeout(() => {
    termsContent.classList.remove("is-entering");
  }, 520);

  updateTermsTopButton();
}

// Все переводимые строки документа: id вида "12|s", "12|i3" и т.д.
function collectTermsEntries(blocks) {
  const entries = [];

  blocks.forEach((block, bi) => {
    if (block.s) entries.push({ id: `${bi}|s`, text: block.s });
    if (block.label) entries.push({ id: `${bi}|label`, text: block.label });

    // Адреса сайтов и название бренда не переводим
    if (
      block.value &&
      !isHttpAddress(block.value) &&
      !/^Xevrali/i.test(block.value)
    ) {
      entries.push({ id: `${bi}|value`, text: block.value });
    }

    if (Array.isArray(block.items)) {
      block.items.forEach((item, ii) => {
        entries.push({ id: `${bi}|i${ii}`, text: item });
      });
    }
  });

  return entries;
}

function applyTermsEntries(blocks, map) {
  return blocks.map((block, bi) => {
    const next = { ...block };
    if (block.s) next.s = map[`${bi}|s`] ?? block.s;
    if (block.label) next.label = map[`${bi}|label`] ?? block.label;
    if (block.value) next.value = map[`${bi}|value`] ?? block.value;
    if (Array.isArray(block.items)) {
      next.items = block.items.map(
        (item, ii) => map[`${bi}|i${ii}`] ?? item
      );
    }
    return next;
  });
}

function termsBatches(entries) {
  const batches = [];
  let batch = [];
  let length = 0;

  entries.forEach((entry) => {
    if (
      batch.length &&
      (batch.length >= TERMS_BATCH_ITEMS ||
        length + entry.text.length > TERMS_BATCH_LIMIT)
    ) {
      batches.push(batch);
      batch = [];
      length = 0;
    }
    batch.push(entry);
    length += entry.text.length + UI_BATCH_SEP.length;
  });

  if (batch.length) batches.push(batch);
  return batches;
}

// Ограничиваем число одновременных запросов, чтобы не ловить лимиты API
async function runWithLimit(items, limit, worker) {
  const results = new Array(items.length);
  let index = 0;

  async function next() {
    while (index < items.length) {
      const current = index++;
      results[current] = await worker(items[current], current);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, () => next())
  );

  return results;
}

async function translateTermsBatch(batch, to) {
  const map = {};
  const text = batch.map((entry) => entry.text).join(UI_BATCH_SEP);
  let parts = null;

  try {
    const translated = await translateByGoogle(text, "ru", to);
    const candidate = translated.split("@@|").map((part) => part.trim());
    if (candidate.length === batch.length) parts = candidate;
  } catch {
    /* ниже переводим строки по одной */
  }

  if (parts) {
    batch.forEach((entry, index) => {
      map[entry.id] = parts[index] || entry.text;
    });
    return map;
  }

  const singles = await runWithLimit(batch, 3, async (entry) => {
    try {
      const one = await translateByGoogle(entry.text, "ru", to);
      return [entry.id, one.trim() || entry.text];
    } catch {
      return [entry.id, entry.text];
    }
  });

  singles.forEach(([id, value]) => {
    map[id] = value;
  });

  return map;
}

async function translateTermsBlocks(locale) {
  const entries = collectTermsEntries(TERMS_SOURCE_BLOCKS);
  const batches = termsBatches(entries);
  const to = apiLang(locale);

  const maps = await runWithLimit(batches, 3, (batch) =>
    translateTermsBatch(batch, to)
  );

  return applyTermsEntries(TERMS_SOURCE_BLOCKS, Object.assign({}, ...maps));
}

async function syncTermsLanguage() {
  if (!termsContent || !TERMS_SOURCE_BLOCKS.length) return;

  const code = uiCode;

  if (code === "RUS") {
    termsRenderSeq++;
    termsPendingCode = "";
    termsLoadedCode = code;
    setTermsStatus("", false);
    renderTermsBlocks(TERMS_SOURCE_BLOCKS);
    return;
  }

  if (termsLoadedCode === code || termsPendingCode === code) {
    setTermsStatus("", false);
    return;
  }

  const cached = readTermsCache(code);
  if (cached) {
    termsRenderSeq++;
    termsPendingCode = "";
    termsLoadedCode = code;
    setTermsStatus("", false);
    renderTermsBlocks(cached);
    return;
  }

  const seq = ++termsRenderSeq;
  termsPendingCode = code;
  termsLoadedCode = "";
  setTermsStatus("terms.loading", true);
  showTermsSkeleton();

  try {
    const locale = findLanguage(code)?.locale || uiLocale;
    const blocks = await translateTermsBlocks(locale);

    if (seq !== termsRenderSeq || code !== uiCode) return;

    writeTermsCache(code, blocks);
    termsPendingCode = "";
    termsLoadedCode = code;
    setTermsStatus("", false);
    renderTermsBlocks(blocks);
  } catch {
    if (seq !== termsRenderSeq || code !== uiCode) return;
    termsPendingCode = "";
    setTermsStatus("terms.error", true);
    renderTermsBlocks(TERMS_SOURCE_BLOCKS);
  }
}

// ---------- Скелетон условий ----------
// Пока переводится документ, вместо строк показываем полосы,
// повторяющие ритм абзацев, заголовков и списков.
const TERMS_SKELETON_MAX_LINES = 500;
let termsMeasureCtx = null;

function getTermsMeasureCtx() {
  if (!termsMeasureCtx) {
    const canvas = document.createElement("canvas");
    termsMeasureCtx = canvas.getContext("2d");
  }
  return termsMeasureCtx;
}

function showTermsSkeleton() {
  if (!termsContent) return;

  const maxWidth = Math.max(220, termsContent.clientWidth || 720);
  const family = getComputedStyle(document.body).fontFamily || "sans-serif";
  const ctx = getTermsMeasureCtx();
  const root = document.createElement("div");
  root.className = "terms-skeleton";
  root.setAttribute("aria-hidden", "true");

  let lineCount = 0;

  const measureLines = (text, fontSize, fontWeight, width, italic = false) => {
    ctx.font = `${italic ? "italic " : ""}${fontWeight} ${fontSize}px ${family}`;
    const value = String(text || "").replace(/\s+/g, " ").trim();
    if (!value) return [0.4];

    const lines = [];
    let line = "";

    const pushLine = () => {
      if (!line) return;
      const ratio = ctx.measureText(line).width / width;
      lines.push(Math.min(1, Math.max(0.24, ratio)));
      line = "";
    };

    value.split(" ").forEach((word) => {
      const candidate = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(candidate).width > width) {
        pushLine();
        line = word;
      } else {
        line = candidate;
      }
    });
    pushLine();

    return lines.length ? lines : [0.4];
  };

  const appendGroup = (kind, widths, height) => {
    if (lineCount >= TERMS_SKELETON_MAX_LINES || !widths.length) return false;

    const group = document.createElement("div");
    group.className = `terms-skeleton__group terms-skeleton__group--${kind}`;

    widths
      .slice(0, TERMS_SKELETON_MAX_LINES - lineCount)
      .forEach((ratio) => {
        const line = document.createElement("div");
        line.className = "terms-skeleton__line";
        line.style.setProperty("--w", `${Math.round(ratio * 100)}%`);
        line.style.setProperty("--h", `${height}px`);
        line.style.setProperty("--i", String(Math.min(lineCount, 14)));
        group.append(line);
        lineCount++;
      });

    root.append(group);
    return true;
  };

  for (const block of TERMS_SOURCE_BLOCKS) {
    if (lineCount >= TERMS_SKELETON_MAX_LINES) break;

    switch (block.t) {
      case "h1":
        appendGroup("title", measureLines(block.s, 21, 800, maxWidth), 18);
        break;

      case "h2":
        appendGroup("h2", measureLines(block.s, 17, 700, maxWidth), 13);
        break;

      case "p":
        appendGroup("p", measureLines(block.s, 15, 400, maxWidth), 10);
        break;

      case "info": {
        const text = `${block.label || ""} ${block.value || ""}`;
        appendGroup("info", measureLines(text, 15, 400, maxWidth), 10);
        break;
      }

      case "ul": {
        const widths = [];
        (block.items || []).forEach((item) => {
          widths.push(
            ...measureLines(item, 15, 400, Math.max(180, maxWidth - 22))
          );
        });
        appendGroup("ul", widths, 10);
        break;
      }

      case "rule": {
        const rule = document.createElement("div");
        rule.className = "terms-skeleton__group terms-skeleton__group--rule";
        root.append(rule);
        break;
      }

      case "em":
        appendGroup("note", measureLines(block.s, 15, 400, maxWidth, true), 10);
        break;

      default:
        break;
    }
  }

  termsContent.classList.remove("is-entering");
  termsContent.classList.add("is-skeleton");
  termsContent.replaceChildren(root);
  updateTermsTopButton();
}

// ---------- Плавающие кнопки в условиях (язык / наверх) ----------
let termsTopAutoScroll = false;
let termsTopRaf = 0;

function isTermsOpen() {
  return !!terms && terms.classList.contains("is-open");
}

function showTermsFabs() {
  if (termsLangFab) termsLangFab.classList.add("is-visible");
  if (termsTopBtn) termsTopBtn.classList.add("is-visible");
}

function hideTermsFabs() {
  if (termsLangFab) termsLangFab.classList.remove("is-visible");
  if (termsTopBtn) termsTopBtn.classList.remove("is-visible");
}

function updateTermsTopButton() {
  if (!termsTopBtn && !termsLangFab) return;
  if (isTermsOpen()) showTermsFabs();
  else hideTermsFabs();
}

function cancelTermsTopAutoScroll() {
  if (!termsTopAutoScroll) return;
  termsTopAutoScroll = false;
  terms.classList.remove("is-returning");
  cancelAnimationFrame(termsTopRaf);
  termsTopRaf = 0;
}

function finishTermsTopScroll() {
  termsTopAutoScroll = false;
  terms.classList.remove("is-returning");
  cancelAnimationFrame(termsTopRaf);
  termsTopRaf = 0;
  updateTermsTopButton();
}

function scrollTermsToTop() {
  if (!terms) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    terms.scrollTop = 0;
    finishTermsTopScroll();
    return;
  }

  termsTopAutoScroll = true;
  terms.classList.add("is-returning");
  terms.scrollTo({ top: 0, behavior: "smooth" });

  const startedAt = performance.now();
  const watch = () => {
    if (!termsTopAutoScroll) return;
    if (terms.scrollTop <= 1 || performance.now() - startedAt > 1800) {
      finishTermsTopScroll();
      return;
    }
    termsTopRaf = requestAnimationFrame(watch);
  };
  termsTopRaf = requestAnimationFrame(watch);
}

// Круглая форма после нажатия сохраняется до следующего ручного скролла.
// Сброс делаем только по действию пользователя, а не по событию scroll,
// иначе последний кадр плавного возврата наверх сразу вернул бы 14px.
function handleTermsUserScroll() {
  cancelTermsTopAutoScroll();
}

function handleTermsScroll() {
  updateTermsTopButton();
}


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

// ---------- Условия пользования ----------
function openTerms() {
  cancelTermsTopAutoScroll();
  terms.classList.remove("is-returning");
  hideTermsFabs();
  terms.classList.add("is-open");
  terms.setAttribute("aria-hidden", "false");
  terms.scrollTop = 0;
  playReveal(terms);
  void syncTermsLanguage();
  requestAnimationFrame(updateTermsTopButton);
}

function closeTerms() {
  cancelTermsTopAutoScroll();
  terms.classList.remove("is-returning");
  hideTermsFabs();
  terms.classList.remove("is-open");
  terms.setAttribute("aria-hidden", "true");
  setActive("home");
}

// Сюда нижний док подписывается, чтобы линза следовала за активной вкладкой
let dockSelect = null;

function setActive(name) {
  navItems.forEach((item) =>
    item.classList.toggle("is-active", item.dataset.nav === name)
  );
  if (dockSelect) dockSelect(name);
}

termsClose.addEventListener("click", closeTerms);

if (termsTopBtn) {
  termsTopBtn.addEventListener("click", scrollTermsToTop);
}
if (termsLangFab) {
  termsLangFab.addEventListener("click", () => openLanguagePicker("ui"));
}
terms.addEventListener("scroll", handleTermsScroll, { passive: true });
terms.addEventListener("wheel", handleTermsUserScroll, { passive: true });
terms.addEventListener("touchstart", handleTermsUserScroll, { passive: true });
terms.addEventListener("pointerdown", handleTermsUserScroll, { passive: true });

navItems.forEach((item) => {
  item.addEventListener("click", () => {
    const nav = item.dataset.nav;
    setActive(nav);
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
function setResult(text, errorKey = "") {
  resultText.textContent = text || "";
  resultText.classList.toggle("has-value", Boolean(text));
  if (errorKey) resultText.dataset.errorKey = errorKey;
  else delete resultText.dataset.errorKey;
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
    copyLabel.textContent = t("action.copied");
    clearTimeout(copyBtn._labelTimer);
    copyBtn._labelTimer = setTimeout(() => {
      copyLabel.textContent = copyLabel.dataset.original || t("action.copy");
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
const termsLangBtn = document.getElementById("termsLangBtn");
const termsLangLabel = document.getElementById("termsLangLabel");
const sourceLangBtn = document.getElementById("sourceLangBtn");
const targetLangBtn = document.getElementById("targetLangBtn");
const sourceLangLabel = document.getElementById("sourceLangLabel");
const targetLangLabel = document.getElementById("targetLangLabel");
const swapBtn = document.getElementById("swapBtn");
const langsBar = document.querySelector(".langs");

const LANGUAGES = [
  { code: "RUS", name: "Русский", native: "Русский", locale: "ru-RU" },
  { code: "ENG", name: "Английский", native: "English", locale: "en-US" },
  { code: "KAZ", name: "Казахский", native: "Қазақша", locale: "kk-KZ" },
  { code: "UKR", name: "Украинский", native: "Українська", locale: "uk-UA" },
  { code: "BEL", name: "Белорусский", native: "Беларуская", locale: "be-BY" },
  { code: "DEU", name: "Немецкий", native: "Deutsch", locale: "de-DE" },
  { code: "FRA", name: "Французский", native: "Français", locale: "fr-FR" },
  { code: "SPA", name: "Испанский", native: "Español", locale: "es-ES" },
  { code: "ITA", name: "Итальянский", native: "Italiano", locale: "it-IT" },
  { code: "POR", name: "Португальский", native: "Português", locale: "pt-PT" },
  { code: "POL", name: "Польский", native: "Polski", locale: "pl-PL" },
  { code: "CES", name: "Чешский", native: "Čeština", locale: "cs-CZ" },
  { code: "SLK", name: "Словацкий", native: "Slovenčina", locale: "sk-SK" },
  { code: "BUL", name: "Болгарский", native: "Български", locale: "bg-BG" },
  { code: "SRP", name: "Сербский", native: "Српски", locale: "sr-RS" },
  { code: "HRV", name: "Хорватский", native: "Hrvatski", locale: "hr-HR" },
  { code: "SLV", name: "Словенский", native: "Slovenščina", locale: "sl-SI" },
  { code: "RON", name: "Румынский", native: "Română", locale: "ro-RO" },
  { code: "HUN", name: "Венгерский", native: "Magyar", locale: "hu-HU" },
  { code: "ELL", name: "Греческий", native: "Ελληνικά", locale: "el-GR" },
  { code: "TUR", name: "Турецкий", native: "Türkçe", locale: "tr-TR" },
  { code: "AZE", name: "Азербайджанский", native: "Azərbaycanca", locale: "az-AZ" },
  { code: "HYE", name: "Армянский", native: "Հայերեն", locale: "hy-AM" },
  { code: "KAT", name: "Грузинский", native: "ქართული", locale: "ka-GE" },
  { code: "UZB", name: "Узбекский", native: "Oʻzbekcha", locale: "uz-UZ" },
  { code: "KIR", name: "Киргизский", native: "Кыргызча", locale: "ky-KG" },
  { code: "TGK", name: "Таджикский", native: "Тоҷикӣ", locale: "tg-TJ" },
  { code: "TUK", name: "Туркменский", native: "Türkmençe", locale: "tk-TM" },
  { code: "MON", name: "Монгольский", native: "Монгол", locale: "mn-MN" },
  { code: "ZHO", name: "Китайский", native: "中文", locale: "zh-CN" },
  { code: "JPN", name: "Японский", native: "日本語", locale: "ja-JP" },
  { code: "KOR", name: "Корейский", native: "한국어", locale: "ko-KR" },
  { code: "VIE", name: "Вьетнамский", native: "Tiếng Việt", locale: "vi-VN" },
  { code: "THA", name: "Тайский", native: "ไทย", locale: "th-TH" },
  { code: "IND", name: "Индонезийский", native: "Bahasa Indonesia", locale: "id-ID" },
  { code: "MSA", name: "Малайский", native: "Bahasa Melayu", locale: "ms-MY" },
  { code: "HIN", name: "Хинди", native: "हिन्दी", locale: "hi-IN" },
  { code: "BEN", name: "Бенгальский", native: "বাংলা", locale: "bn-BD" },
  { code: "URD", name: "Урду", native: "اردو", locale: "ur-PK" },
  { code: "ARA", name: "Арабский", native: "العربية", locale: "ar-SA" },
  { code: "FAS", name: "Персидский", native: "فارسی", locale: "fa-IR" },
  { code: "HEB", name: "Иврит", native: "עברית", locale: "he-IL" },
  { code: "SWA", name: "Суахили", native: "Kiswahili", locale: "sw-KE" },
  { code: "AMH", name: "Амхарский", native: "አማርኛ", locale: "am-ET" },
  { code: "NLD", name: "Нидерландский", native: "Nederlands", locale: "nl-NL" },
  { code: "SWE", name: "Шведский", native: "Svenska", locale: "sv-SE" },
  { code: "NOR", name: "Норвежский", native: "Norsk", locale: "nb-NO" },
  { code: "DAN", name: "Датский", native: "Dansk", locale: "da-DK" },
  { code: "FIN", name: "Финский", native: "Suomi", locale: "fi-FI" },
  { code: "ISL", name: "Исландский", native: "Íslenska", locale: "is-IS" }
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
  name.textContent = languageDisplay(lang);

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
  const activeCode =
    pickerSide === "source"
      ? sourceCode
      : pickerSide === "target"
      ? targetCode
      : uiCode;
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
  if (pickerSide === "ui") {
    rememberLanguage(lang.code);
    closeLanguagePicker();
    void applyUiLanguage(lang);
    return;
  }

  if (pickerSide === "source") {
    sourceCode = lang.code;
    sourceLocale = lang.locale;
    sourceLangLabel.textContent = languageDisplay(lang);
    localStorage.setItem("xevrali-source-lang", lang.code);
  } else {
    targetCode = lang.code;
    targetLocale = lang.locale;
    targetLangLabel.textContent = languageDisplay(lang);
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

    sourceLangLabel.textContent = nextSource ? languageDisplay(nextSource) : sourceCode;
    targetLangLabel.textContent = nextTarget ? languageDisplay(nextTarget) : targetCode;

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
termsLangBtn.addEventListener("click", () => openLanguagePicker("ui"));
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
  sourceLangLabel.textContent = languageDisplay(savedSourceLang);
}

if (savedTargetLang) {
  targetCode = savedTargetLang.code;
  targetLocale = savedTargetLang.locale;
  targetLangLabel.textContent = languageDisplay(savedTargetLang);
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
    const errorKey = navigator.onLine ? "error.translate" : "error.offline";
    setResult(t(errorKey), errorKey);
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
  recTranscript.dataset.placeholder = t("recorder.listening");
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
    setRecognitionHint(t("rec.notSupported"));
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
      "not-allowed": t("rec.notAllowed"),
      "service-not-allowed": t("rec.notAllowed"),
      network: t("rec.network"),
      "audio-capture": t("rec.noMic"),
      "no-speech": t("recorder.listening"),
      aborted: t("recorder.listening")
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
    setRecognitionHint(t("rec.failed"));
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

// ---------- Нижний док: жидкое стекло ----------
function initDock() {
  const dock = document.getElementById("dock");
  const defs = document.querySelector("#dockDefs defs");
  if (!dock || !defs) return;

  // Настройки стекла из референса
  const S = {
    ref: 24,
    lens: 10,
    blur: 2,
    tint: 45,
    sat: 125,
    bezel: 55,
    neutral: 150,
    w: 478,
    h: 72,
    rad: 100,
    up: 28,
  };

  const chromium =
    (navigator.userAgentData?.brands || []).some((b) =>
      /Chromium|Chrome/i.test(b.brand)
    ) && !/iPhone|iPad|iPod/.test(navigator.userAgent);

  /* ---- карта смещения (скруглённый прямоугольник) ---- */
  function buildMap(w, h, R, bk, pw, nu) {
    const cv = document.createElement("canvas");
    cv.width = Math.ceil(w);
    cv.height = Math.ceil(h);
    const c = cv.getContext("2d");
    const d = c.createImageData(cv.width, cv.height);
    const bz = Math.max(1, (Math.min(w, h) / 2) * bk);
    for (let y = 0; y < cv.height; y++) {
      for (let x = 0; x < cv.width; x++) {
        const px = x + 0.5 - w / 2;
        const py = y + 0.5 - h / 2;
        const qx = Math.abs(px) - (w / 2 - R);
        const qy = Math.abs(py) - (h / 2 - R);
        const ox = Math.max(qx, 0);
        const oy = Math.max(qy, 0);
        const len = Math.hypot(ox, oy);
        const depth = -(len + Math.min(Math.max(qx, qy), 0) - R);
        let vx = 0;
        let vy = 0;
        if (depth > 0 && depth < bz) {
          const m = Math.pow(1 - depth / bz, pw);
          let nx;
          let ny;
          if (len > 0) {
            nx = (ox / len) * Math.sign(px);
            ny = (oy / len) * Math.sign(py);
          } else if (qx > qy) {
            nx = Math.sign(px);
            ny = 0;
          } else {
            nx = 0;
            ny = Math.sign(py);
          }
          vx = -nx * m;
          vy = -ny * m;
        }
        const i = (y * cv.width + x) * 4;
        d.data[i] = nu + 127 * vx;
        d.data[i + 1] = nu + 127 * vy;
        d.data[i + 2] = 128;
        d.data[i + 3] = 255;
      }
    }
    c.putImageData(d, 0, 0);
    return cv.toDataURL();
  }

  /* ---- стеклянные слои ---- */
  const glass = [];
  let uid = 0;
  const ro = new ResizeObserver(() => glass.forEach(refresh));

  function makeGlass(el, kind) {
    const id = "dockg" + uid++;
    defs.insertAdjacentHTML(
      "beforeend",
      `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feImage x="0" y="0" width="10" height="10" preserveAspectRatio="none" color-interpolation-filters="sRGB" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="0" xChannelSelector="R" yChannelSelector="G" color-interpolation-filters="sRGB"/></filter>`
    );
    const f = defs.lastElementChild;
    const g = {
      el,
      kind,
      id,
      img: f.firstElementChild,
      disp: f.lastElementChild,
      key: "",
    };
    glass.push(g);
    ro.observe(el);
    refresh(g);
  }

  function refresh(g) {
    const el = g.el;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    if (!w || !h) return;
    const R = Math.min(
      parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0,
      w / 2,
      h / 2
    );
    const px = { lens: S.lens, lensMax: 10, panel: S.ref }[g.kind] ?? S.lens;
    const key = [w, h, R, S.bezel, S.neutral].join();
    if (key !== g.key) {
      g.key = key;
      g.img.setAttribute("href", buildMap(w, h, R, S.bezel / 100, 2.2, S.neutral));
      g.img.setAttribute("width", w);
      g.img.setAttribute("height", h);
    }
    g.disp.setAttribute("scale", px * 2);
    el.style.backdropFilter = el.style.webkitBackdropFilter =
      (chromium && px > 0 ? `url(#${g.id}) ` : "") +
      (g.kind !== "panel"
        ? "blur(.5px)"
        : `blur(${S.blur}px) saturate(${S.sat}%)`);
  }

  /* ---- пружинная физика ---- */
  const live = new Set();
  let raf = 0;
  let last = 0;

  function mover(el) {
    const m = {
      el,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      tx: 0,
      ty: 0,
      s: 1,
      vs: 0,
      ts: 1,
      k: 250,
      z: 0.6,
      live: false,
      after: null,
    };
    m.paint = () => {
      const hx = Math.abs(m.vx) >= Math.abs(m.vy);
      const st = Math.min(Math.hypot(m.vx, m.vy) / 4000, 0.28);
      const sx = m.s * (1 + st * (hx ? 1 : -0.5));
      const sy = m.s * (1 + st * (hx ? 0.5 : -1));
      el.style.transform = `translate3d(${m.x}px,${m.y}px,0) scale(${sx},${sy})`;
      if (m.after) m.after();
    };
    m.snap = (x, y) => {
      m.x = m.tx = x;
      m.y = m.ty = y;
      m.vx = m.vy = 0;
      m.paint();
    };
    m.go = () => {
      if (!m.live) {
        m.live = true;
        live.add(m);
        if (!raf) {
          last = performance.now();
          raf = requestAnimationFrame(loop);
        }
      }
    };
    return m;
  }

  function loop(now) {
    const dt = Math.min(Math.max((now - last) / 1000, 0), 0.05);
    last = now;
    for (const m of [...live]) {
      const n = Math.max(1, Math.ceil(dt * 240));
      const h = dt / n;
      const c = 2 * Math.sqrt(m.k) * m.z;
      const ks = 420;
      const cs = 2 * Math.sqrt(ks) * 0.62;
      for (let i = 0; i < n; i++) {
        m.vx += (-m.k * (m.x - m.tx) - c * m.vx) * h;
        m.x += m.vx * h;
        m.vy += (-m.k * (m.y - m.ty) - c * m.vy) * h;
        m.y += m.vy * h;
        m.vs += (-ks * (m.s - m.ts) - cs * m.vs) * h;
        m.s += m.vs * h;
      }
      m.paint();
      if (
        Math.abs(m.x - m.tx) < 0.04 &&
        Math.abs(m.y - m.ty) < 0.04 &&
        Math.abs(m.vx) + Math.abs(m.vy) < 0.4 &&
        Math.abs(m.s - m.ts) < 0.001 &&
        Math.abs(m.vs) < 0.01
      ) {
        m.x = m.tx;
        m.y = m.ty;
        m.vx = m.vy = 0;
        m.s = m.ts;
        m.vs = 0;
        m.paint();
        m.live = false;
        live.delete(m);
      }
    }
    raf = live.size ? requestAnimationFrame(loop) : 0;
  }

  /* ---- перетаскивание линзы по кнопкам ---- */
  function pick(root, m, stops, onPick) {
    let d = null;
    const rb = (x, a, b) =>
      x < a
        ? a - 14 * (1 - Math.exp(-(a - x) / 14))
        : x > b
        ? b + 14 * (1 - Math.exp(-(x - b) / 14))
        : x;
    const near = (x) => {
      const s = stops();
      let bi = 0;
      for (let i = 0; i < s.length; i++) {
        if (Math.abs(s[i] - x) < Math.abs(s[bi] - x)) bi = i;
      }
      return bi;
    };
    const hw = () => m.el.offsetWidth / 2;
    const localX = (clientX) => clientX - root.getBoundingClientRect().left - hw();

    root.addEventListener("pointerdown", (e) => {
      d = {
        id: e.pointerId,
        x0: e.clientX,
        moved: false,
        v: 0,
        lx: e.clientX,
        lt: e.timeStamp,
      };
      root.classList.add("is-pressed");
      m.ts = 1.16;
      m.k = 250;
      m.z = 0.6;
      const i = near(localX(e.clientX));
      m.tx = stops()[i];
      m.go();
    });

    root.addEventListener("pointermove", (e) => {
      if (!d || e.pointerId !== d.id) return;
      if (!d.moved) {
        if (Math.abs(e.clientX - d.x0) < 6) return;
        d.moved = true;
        m.k = 560;
        m.z = 0.95;
        try {
          root.setPointerCapture(e.pointerId);
        } catch (_) {}
      }
      const dt = Math.max(1, e.timeStamp - d.lt);
      d.v = d.v * 0.6 + ((e.clientX - d.lx) / dt) * 1000 * 0.4;
      d.lx = e.clientX;
      d.lt = e.timeStamp;
      const s = stops();
      m.tx = rb(localX(e.clientX), s[0], s[s.length - 1]);
      m.go();
    });

    const end = (e) => {
      if (!d || e.pointerId !== d.id) return;
      const dd = d;
      d = null;
      root.classList.remove("is-pressed");
      m.ts = 1;
      m.k = 250;
      m.z = 0.6;
      const raw = dd.moved ? m.tx + dd.v * 0.12 : localX(e.clientX);
      const i = near(raw);
      m.tx = stops()[i];
      m.go();
      onPick(i);
    };

    root.addEventListener("pointerup", end);
    root.addEventListener("pointercancel", end);
  }

  /* ---- сборка дока ---- */
  const buttons = [...dock.querySelectorAll(".dock__btn")];
  const lens = dock.querySelector(".dock__lens");
  if (!buttons.length || !lens) return;

  const m = mover(lens);
  const initial = buttons.findIndex((b) => b.classList.contains("is-active"));
  let current = initial >= 0 ? initial : 0;

  m.after = () => {
    let best = 0;
    buttons.forEach((b, i) => {
      if (
        Math.abs(b.offsetLeft - m.x) <
        Math.abs(buttons[best].offsetLeft - m.x)
      ) {
        best = i;
      }
    });
    buttons.forEach((b, i) => b.classList.toggle("is-on", i === best));
  };

  const stops = () => {
    const dr = dock.getBoundingClientRect();
    return buttons.map((b) => {
      const r = b.getBoundingClientRect();
      return r.left - dr.left;
    });
  };
  const isNav = (i) => {
    const a = buttons[i].dataset.dock;
    return a === "home" || a === "terms";
  };

  let lastPickAt = 0;

  function returnToCurrent() {
    const b = buttons[current] || buttons[0];
    m.tx = b.offsetLeft;
    m.ty = b.offsetTop;
    m.go();
  }

  function triggerAction(i) {
    const action = buttons[i] && buttons[i].dataset.dock;
    if (action === "home") {
      current = i;
      setActive("home");
    } else if (action === "terms") {
      current = i;
      setActive("terms");
      openTerms();
    } else if (action === "mic") {
      returnToCurrent();
      openRecorder();
    } else if (action === "theme") {
      returnToCurrent();
      const next = document.body.classList.contains("dark") ? "light" : "dark";
      applyTheme(next);
    }
  }

  pick(dock, m, stops, (i) => {
    lastPickAt = Date.now();
    triggerAction(i);
  });

  function layout() {
    if (getComputedStyle(dock).display === "none") return;
    const w = Math.min(S.w, window.innerWidth - 16);
    dock.style.width = w + "px";
    dock.style.height = S.h + "px";
    dock.style.borderRadius = ((S.rad / 100) * S.h) / 2 + "px";
    const b = buttons[current] || buttons[0];
    lens.style.width = b.offsetWidth + "px";
    lens.style.height = b.offsetHeight + "px";
    m.snap(stops()[current] || 0, b.offsetTop);
    glass.forEach(refresh);
  }

  // Поддержка клавиатуры (Enter/Space) — pointer-события при этом не идут
  buttons.forEach((btn, i) => {
    btn.addEventListener("click", (e) => {
      if (Date.now() - lastPickAt < 450) return;
      e.preventDefault();
      triggerAction(i);
    });
  });

  // Стекло на панель и линзу
  dock.querySelectorAll(".dock__glass").forEach((e) => makeGlass(e, "panel"));
  makeGlass(lens, "lens");

  // Кнопки "Язык"/"Наверх" в условиях — линзы из жидкого стекла
  document.querySelectorAll(".terms__fab-glass").forEach((el) => {
    makeGlass(el, "lensMax");
  });

  // Круглая кнопка закрытия в условиях — тоже жидкое стекло
  const termsCloseGlass = document.querySelector(".terms__close-glass");
  if (termsCloseGlass) {
    makeGlass(termsCloseGlass, "lens");
  }

  dockSelect = (name) => {
    const i = buttons.findIndex((b) => b.dataset.dock === name);
    if (i < 0) return;
    current = i;
    m.tx = buttons[i].offsetLeft;
    m.go();
  };

  window.addEventListener("resize", layout);
  layout();
}

// ---------- Инициализация ----------
initTheme();
initUiLanguage();
initDock();

// Эффект при загрузке страницы
playReveal(document.querySelector(".app"));
playReveal(document.querySelector(".content"));
playReveal(document.querySelector(".topbar"));
