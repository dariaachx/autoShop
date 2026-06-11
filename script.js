
const voiceBtn = document.getElementById("voiceBtn");
const stopVoiceBtn = document.getElementById("stopVoiceBtn");
const themeToggle = document.getElementById("themeToggle");
const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");

const STORAGE = {
  theme: "mb-theme",
  fontSize: "mb-font-size",
  highContrast: "mb-high-contrast",
  dyslexia: "mb-dyslexia",
  underline: "mb-underline-links",
};

let liveRegion;

function ensureLiveRegion() {
  if (!liveRegion) {
    liveRegion = document.createElement("div");
    liveRegion.className = "sr-announce";
    liveRegion.setAttribute("role", "status");
    liveRegion.setAttribute("aria-live", "polite");
    liveRegion.setAttribute("aria-atomic", "true");
    document.body.appendChild(liveRegion);
  }
}

function announce(message) {
  ensureLiveRegion();
  liveRegion.textContent = "";
  requestAnimationFrame(() => {
    liveRegion.textContent = message;
  });
}

function applyTheme(isLight) {
  document.body.classList.toggle("light-theme", isLight);
  if (themeToggle) {
    const label = isLight ? "Switch to dark theme" : "Switch to light theme";
    themeToggle.setAttribute("aria-label", label);
    const icon = themeToggle.querySelector("[data-theme-icon]");
    if (icon) icon.textContent = isLight ? "☀️" : "🌙";
  }
}

function applyFontSize(size) {
  document.body.classList.remove("font-lg", "font-xl", "font-xxl");
  if (size) document.body.classList.add(size);
  localStorage.setItem(STORAGE.fontSize, size || "");
}

function applyPreferences() {
  if (localStorage.getItem(STORAGE.theme) === "light") applyTheme(true);
  if (localStorage.getItem(STORAGE.highContrast) === "true") {
    document.body.classList.add("high-contrast");
  }
  if (localStorage.getItem(STORAGE.dyslexia) === "true") {
    document.body.classList.add("dyslexia-font");
  }
  if (localStorage.getItem(STORAGE.underline) === "true") {
    document.body.classList.add("underline-links");
  }
  const fontSize = localStorage.getItem(STORAGE.fontSize);
  if (fontSize) applyFontSize(fontSize);

  if (!localStorage.getItem(STORAGE.theme)) {
    const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
    if (prefersLight) applyTheme(true);
  }
}

applyPreferences();

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const isLight = !document.body.classList.contains("light-theme");
    applyTheme(isLight);
    localStorage.setItem(STORAGE.theme, isLight ? "light" : "dark");
    const themePanelBtn = document.getElementById("toggleThemePanel");
    if (themePanelBtn) themePanelBtn.setAttribute("aria-pressed", isLight);
    announce(isLight ? "Light theme enabled" : "Dark theme enabled");
  });
}

function getReadableContent() {
  const header = document.querySelector("header");
  const main = document.getElementById("main-content");
  const parts = [];
  if (header) parts.push(header.innerText);
  if (main) parts.push(main.innerText);
  return parts.join(". ").replace(/\s+/g, " ").trim();
}

function speakPage() {
  if (!("speechSynthesis" in window)) {
    announce("Voice narration is not supported in this browser.");
    return;
  }

  speechSynthesis.cancel();
  const speech = new SpeechSynthesisUtterance(getReadableContent());
  speech.lang = document.documentElement.lang || "en-US";
  speech.rate = 0.9;

  const setVoice = () => {
    const voices = speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => v.name.includes("Google US English")) ||
      voices.find((v) => v.name.includes("Samantha")) ||
      voices.find((v) => v.lang.startsWith("en"));
    if (preferred) speech.voice = preferred;
    speechSynthesis.speak(speech);
    announce("Reading page aloud.");
  };

  if (speechSynthesis.getVoices().length) setVoice();
  else speechSynthesis.addEventListener("voiceschanged", setVoice, { once: true });
}

if (voiceBtn) voiceBtn.addEventListener("click", speakPage);

if (stopVoiceBtn) {
  stopVoiceBtn.addEventListener("click", () => {
    speechSynthesis.cancel();
    announce("Voice narration stopped.");
  });
}

if (contactForm && formStatus) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!contactForm.checkValidity()) {
      contactForm.reportValidity();
      return;
    }
    formStatus.textContent =
      "Thank you. Your message has been received. We will respond within one business day.";
    announce(formStatus.textContent);
    contactForm.reset();
  });
}

function injectAccessibilityPanel() {
  const menu = document.querySelector("#menu .navbar-nav");
  if (!menu || document.getElementById("a11yPanel")) return;

  const navItem = document.createElement("li");
  navItem.className = "nav-item ms-lg-2 order-first order-lg-0";
  navItem.innerHTML = `
    <button class="btn btn-a11y" type="button" data-bs-toggle="offcanvas" data-bs-target="#a11yPanel" aria-controls="a11yPanel">
      <i class="bi bi-universal-access-circle" aria-hidden="true"></i> Accessibility
    </button>
  `;
  menu.insertBefore(navItem, menu.firstElementChild);

  const panel = document.createElement("aside");
  panel.className = "offcanvas offcanvas-end a11y-offcanvas";
  panel.id = "a11yPanel";
  panel.setAttribute("tabindex", "-1");
  panel.setAttribute("aria-labelledby", "a11yPanelLabel");

  panel.innerHTML = `
    <div class="offcanvas-header">
      <h2 class="offcanvas-title" id="a11yPanelLabel">Accessibility Options</h2>
      <button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Close accessibility panel"></button>
    </div>
    <div class="offcanvas-body">
      <p class="a11y-note mb-4">Customize this site to meet your needs. Your choices are saved automatically.</p>

      <div class="a11y-group">
        <h3>Text size</h3>
        <div class="a11y-btn-row" role="group" aria-label="Text size">
          <button type="button" class="a11y-toggle" data-font="" aria-pressed="true">Default</button>
          <button type="button" class="a11y-toggle" data-font="font-lg" aria-pressed="false">Large</button>
          <button type="button" class="a11y-toggle" data-font="font-xl" aria-pressed="false">Extra large</button>
          <button type="button" class="a11y-toggle" data-font="font-xxl" aria-pressed="false">Maximum</button>
        </div>
      </div>

      <div class="a11y-group">
        <h3>Display</h3>
        <div class="a11y-btn-row">
          <button type="button" class="a11y-toggle" id="toggleContrast" aria-pressed="false">High contrast</button>
          <button type="button" class="a11y-toggle" id="toggleDyslexia" aria-pressed="false">Readable font</button>
          <button type="button" class="a11y-toggle" id="toggleUnderline" aria-pressed="false">Underline links</button>
          <button type="button" class="a11y-toggle" id="toggleThemePanel" aria-pressed="false">Light theme</button>
        </div>
      </div>

      <div class="a11y-group">
        <h3>Navigation</h3>
        <p class="a11y-note">Use Tab to move between links and buttons. Press Enter or Space to activate.</p>
      </div>
    </div>
  `;

  document.body.appendChild(panel);

  const fontBtns = panel.querySelectorAll("[data-font]");
  const savedFont = localStorage.getItem(STORAGE.fontSize) || "";

  fontBtns.forEach((btn) => {
    const val = btn.getAttribute("data-font");
    btn.setAttribute("aria-pressed", val === savedFont ? "true" : "false");
    btn.addEventListener("click", () => {
      fontBtns.forEach((b) => b.setAttribute("aria-pressed", "false"));
      btn.setAttribute("aria-pressed", "true");
      applyFontSize(val || "");
      const labels = { "": "Default", "font-lg": "Large", "font-xl": "Extra large", "font-xxl": "Maximum" };
      announce(`Text size set to ${labels[val] || "default"}`);
    });
  });

  const contrastBtn = panel.querySelector("#toggleContrast");
  const dyslexiaBtn = panel.querySelector("#toggleDyslexia");
  const underlineBtn = panel.querySelector("#toggleUnderline");
  const themePanelBtn = panel.querySelector("#toggleThemePanel");

  if (document.body.classList.contains("high-contrast")) {
    contrastBtn.setAttribute("aria-pressed", "true");
  }
  if (document.body.classList.contains("dyslexia-font")) {
    dyslexiaBtn.setAttribute("aria-pressed", "true");
  }
  if (document.body.classList.contains("underline-links")) {
    underlineBtn.setAttribute("aria-pressed", "true");
  }
  if (document.body.classList.contains("light-theme")) {
    themePanelBtn.setAttribute("aria-pressed", "true");
  }

  contrastBtn.addEventListener("click", () => {
    const on = document.body.classList.toggle("high-contrast");
    contrastBtn.setAttribute("aria-pressed", on);
    localStorage.setItem(STORAGE.highContrast, on);
    announce(on ? "High contrast enabled" : "High contrast disabled");
  });

  dyslexiaBtn.addEventListener("click", () => {
    const on = document.body.classList.toggle("dyslexia-font");
    dyslexiaBtn.setAttribute("aria-pressed", on);
    localStorage.setItem(STORAGE.dyslexia, on);
    announce(on ? "Readable font enabled" : "Readable font disabled");
  });

  underlineBtn.addEventListener("click", () => {
    const on = document.body.classList.toggle("underline-links");
    underlineBtn.setAttribute("aria-pressed", on);
    localStorage.setItem(STORAGE.underline, on);
    announce(on ? "Links underlined" : "Link underlines removed");
  });

  themePanelBtn.addEventListener("click", () => {
    const isLight = !document.body.classList.contains("light-theme");
    applyTheme(isLight);
    themePanelBtn.setAttribute("aria-pressed", isLight);
    localStorage.setItem(STORAGE.theme, isLight ? "light" : "dark");
    announce(isLight ? "Light theme enabled" : "Dark theme enabled");
  });
}

document.addEventListener("DOMContentLoaded", injectAccessibilityPanel);
