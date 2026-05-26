const WHATSAPP_PHONE = "996500446643";
const LANG_CODES = { ru: "RU", kg: "KG", en: "EN", kz: "KZ" };
const HTML_LANG = { ru: "ru", kg: "ky", en: "en", kz: "kk" };

let translations = {};
const i18nEl = document.getElementById("i18n-data");
if (i18nEl) {
  try {
    translations = JSON.parse(i18nEl.textContent);
  } catch {
    translations = {};
  }
}

function buildWhatsAppUrl(lang) {
  const dict = translations[lang] || translations.ru || {};
  const text = dict["whatsapp.message"] || "";
  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(text)}`;
}

function setLanguage(lang) {
  const resolved = translations[lang] ? lang : "ru";
  const dict = translations[resolved];

  document.documentElement.lang = HTML_LANG[resolved] || "ru";
  document.title = dict["meta.title"] || document.title;

  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc && dict["meta.description"]) {
    metaDesc.setAttribute("content", dict["meta.description"]);
  }

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (dict[key] !== undefined) el.textContent = dict[key];
  });

  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    const key = el.getAttribute("data-i18n-html");
    if (dict[key] !== undefined) el.innerHTML = dict[key];
  });

  document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
    el.getAttribute("data-i18n-attr").split(";").forEach((pair) => {
      const [attr, key] = pair.split(":").map((s) => s.trim());
      if (dict[key] !== undefined) el.setAttribute(attr, dict[key]);
    });
  });

  const wa = dict["whatsapp.aria"];
  const waFloat = document.getElementById("whatsappFloat");
  if (waFloat && wa) waFloat.setAttribute("aria-label", wa);

  const langCurrent = document.getElementById("langCurrent");
  if (langCurrent) langCurrent.textContent = LANG_CODES[resolved];

  document.querySelectorAll(".lang-menu button[data-lang]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.lang === resolved);
  });

  const waUrl = buildWhatsAppUrl(resolved);
  if (waFloat) waFloat.href = waUrl;
  const contactWa = document.getElementById("contactWhatsApp");
  if (contactWa) contactWa.href = waUrl;

  try {
    localStorage.setItem("portfolio-lang", resolved);
  } catch {
    /* private mode */
  }
}

const header = document.getElementById("header");
const navToggle = document.getElementById("navToggle");
const nav = document.getElementById("nav");
const yearEl = document.getElementById("year");
const langBtn = document.getElementById("langBtn");
const langMenu = document.getElementById("langMenu");

if (yearEl) yearEl.textContent = new Date().getFullYear();

let savedLang = "ru";
try {
  savedLang = localStorage.getItem("portfolio-lang") || "ru";
} catch {
  savedLang = "ru";
}
setLanguage(translations[savedLang] ? savedLang : "ru");

if (langBtn && langMenu) {
  langBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = langMenu.hasAttribute("hidden");
    langMenu.hidden = !open;
    langBtn.setAttribute("aria-expanded", String(open));
  });

  langMenu.querySelectorAll("button[data-lang]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setLanguage(btn.dataset.lang);
      langMenu.hidden = true;
      langBtn.setAttribute("aria-expanded", "false");
    });
  });

  document.addEventListener("click", (e) => {
    if (!document.getElementById("langSwitcher")?.contains(e.target)) {
      langMenu.hidden = true;
      langBtn.setAttribute("aria-expanded", "false");
    }
  });
}

if (header) {
  const onScroll = () => header.classList.toggle("header--scrolled", window.scrollY > 12);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

if (navToggle && nav) {
  navToggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("menu-open", open);
  });

  nav.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("menu-open");
    });
  });
}

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
  );
  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  const skillsList = document.querySelector(".skills-list");
  if (skillsList) {
    const skillsObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            skillsObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );
    skillsObserver.observe(skillsList);
  }
} else {
  document.querySelectorAll(".reveal, .skills-list").forEach((el) => el.classList.add("is-visible"));
}
