const storageKey = "language";
const supportedLanguages = ["es", "en"];
const languageButtons = document.querySelectorAll("[data-language]");
const spanishTexts = {};
let englishTexts = null;

const bindings = [
    {
        attribute: "data-i18n",
        read: (element) => element.textContent,
        write: (element, value) => { element.textContent = value; },
    },
    {
        attribute: "data-i18n-html",
        read: (element) => element.innerHTML,
        write: (element, value) => { element.innerHTML = value; },
    },
    {
        attribute: "data-i18n-aria-label",
        read: (element) => element.getAttribute("aria-label"),
        write: (element, value) => element.setAttribute("aria-label", value),
    },
    {
        attribute: "data-i18n-alt",
        read: (element) => element.getAttribute("alt"),
        write: (element, value) => element.setAttribute("alt", value),
    },
    {
        attribute: "data-i18n-content",
        read: (element) => element.getAttribute("content"),
        write: (element, value) => element.setAttribute("content", value),
    },
];

const readStoredLanguage = () => {
    try {
        return localStorage.getItem(storageKey);
    } catch {
        return null;
    }
};

const storeLanguage = (language) => {
    try {
        localStorage.setItem(storageKey, language);
    } catch {
        return;
    }
};

const getUrlLanguage = () => {
  const urlLanguage = new URLSearchParams(window.location.search).get("lang");

  return supportedLanguages.includes(urlLanguage) ? urlLanguage : null;
};

const getInitialLanguage = () => {
  const urlLanguage = getUrlLanguage();

  if (urlLanguage) return urlLanguage;

  const stored = readStoredLanguage();

  if (supportedLanguages.includes(stored)) return stored;

  return navigator.language.toLowerCase().startsWith("en") ? "en" : "es";
};

const updateUrl = (language) => {
  const url = new URL(window.location.href);

  url.searchParams.set("lang", language);
  history.replaceState(null, "", url);
};

const collectSpanishTexts = () => {
    bindings.forEach(({ attribute, read }) => {
        document.querySelectorAll(`[${attribute}]`).forEach((element) => {
            const key = element.getAttribute(attribute);

            if (!(key in spanishTexts)) spanishTexts[key] = read(element);
        });
    });
};

const applyTexts = (texts) => {
    bindings.forEach(({ attribute, write }) => {
        document.querySelectorAll(`[${attribute}]`).forEach((element) => {
            const key = element.getAttribute(attribute);

            if (key in texts) {
                write(element, texts[key]);
            } else {
                console.warn(`Missing translation: ${key}`);
            }
        });
    });
};

const loadEnglishTexts = async () => {
    if (!englishTexts) {
        const response = await fetch("/i18n/en.json");
        englishTexts = await response.json();
    }

    return englishTexts;
};

const setLanguage = async (language) => {
    try {
        const texts = language === "en" ? await loadEnglishTexts() : spanishTexts;
        applyTexts(texts);
    } catch (error) {
        console.error("Could not load translations", error);
        return;
    }

    document.documentElement.lang = language;

    languageButtons.forEach((button) => {
        button.setAttribute("aria-pressed", String(button.dataset.language === language));
    });

    storeLanguage(language);
    updateUrl(language);
};

collectSpanishTexts();

languageButtons.forEach((button) => {
    button.addEventListener("click", () => setLanguage(button.dataset.language));
});

const initialLanguage = getInitialLanguage();

if (initialLanguage === "en" || getUrlLanguage()) setLanguage(initialLanguage);