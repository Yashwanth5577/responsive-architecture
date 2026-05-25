const root = document.documentElement;
const navToggle = document.querySelector("[data-nav-toggle]");
const navMenu = document.querySelector("[data-nav-menu]");
const themeToggle = document.querySelector("[data-theme-toggle]");
const preview = document.querySelector("[data-device-preview]");
const previewButtons = document.querySelectorAll("[data-preview-mode]");
const roadmapItems = document.querySelectorAll("[data-roadmap-item]");
const progressBar = document.querySelector("[data-progress-bar]");
const progressLabel = document.querySelector("[data-progress-label]");
const resetRoadmap = document.querySelector("[data-reset-roadmap]");
const auditButtons = document.querySelectorAll("[data-run-audit]");
const auditList = document.querySelector("[data-audit-list]");
const scoreRing = document.querySelector("[data-score-ring]");
const scoreValue = document.querySelector("[data-score-value]");
const auditSummary = document.querySelector("[data-audit-summary]");
const toast = document.querySelector("[data-toast]");
const lcpValue = document.querySelector("[data-lcp-value]");
const clsValue = document.querySelector("[data-cls-value]");
const a11yValue = document.querySelector("[data-a11y-value]");
const cardModal = document.querySelector("[data-card-modal]");
const cardModalTitle = document.querySelector("[data-card-title]");
const cardModalBody = document.querySelector("[data-card-body]");
const cardModalPoints = document.querySelector("[data-card-points]");
const cardModalKicker = document.querySelector("[data-card-kicker]");
const cardModalClose = document.querySelector(".modal-close");
const handoffForm = document.querySelector("[data-handoff-form]");
const downloadReportButton = document.querySelector("[data-download-report]");
const reportPreview = document.querySelector("[data-report-preview]");
const formStatus = document.querySelector("[data-form-status]");

const STORAGE_KEYS = {
  theme: "ra-theme",
  roadmap: "ra-roadmap",
  preview: "ra-preview",
  handoff: "ra-handoff"
};

const CARD_POINTS = {
  "Mobile-first": ["Starts with the smallest screen first.", "Expands through 768px and 1024px breakpoints.", "Keeps the main content usable before decoration."],
  "Semantic": ["Uses meaningful HTML landmarks.", "Improves screen reader navigation.", "Gives AI and search engines a cleaner structure."],
  "Interactive": ["Uses basic JavaScript state.", "Persists user choices with local storage.", "Turns controls into immediate visual feedback."],
  "HTML5 Infrastructure": ["Keeps structure separate from decoration.", "Uses the right element for the job.", "Supports accessibility and SEO foundations."],
  "CSS3 Layout": ["Grid controls page-level layout.", "Flexbox handles smaller component alignment.", "Container sizes stay stable across viewports."],
  "JavaScript Logic": ["Updates preview modes.", "Calculates roadmap progress.", "Runs a live interface readiness audit."],
  "Mocha Mousse": ["Adds warmth and visual stability.", "Works as a grounded brand accent.", "Balances the cooler blue system color."],
  "Ethereal Blue": ["Signals clarity and trust.", "Highlights interface preview areas.", "Keeps the palette soft and modern."],
  "Moonlit Grey": ["Provides a calm neutral base.", "Improves readability around panels.", "Avoids a harsh pure-white interface."],
  "Accessible Sage": ["Improves contrast for actions.", "Marks success states clearly.", "Anchors the project with a professional accent."],
  "Semantic integrity": ["Header, nav, main, article, section, and footer are present.", "The page has a readable content outline."],
  "Universal access": ["Controls have accessible names.", "Keyboard focus is visible.", "Motion preferences are respected."],
  "Responsive strategy": ["The layout begins as one column.", "Tablet and desktop layouts expand progressively."],
  "Stable layout": ["Images reserve width and height.", "Tool surfaces have predictable dimensions."],
  "Pure HTML, CSS, JavaScript": ["No framework dependency is required.", "The project can run from a simple static server.", "Reviewers can inspect all source files directly."],
  "Responsive layout": ["Mobile-first sections stack cleanly.", "Tablet and desktop layouts use progressive enhancement.", "The preview lab demonstrates breakpoints visually."],
  "Clean user-friendly UI": ["The interface has visible hierarchy.", "Cards, buttons, and panels use consistent spacing.", "Soft animation supports a premium feel."],
  "Accessibility and semantics": ["Named controls improve screen reader access.", "Focus styles support keyboard users.", "Reduced-motion support respects user preferences."]
};

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2800);
}

function getCardText(card) {
  const titleElement = card.querySelector("h2, h3, h4, strong, dt");
  const bodyElement = card.querySelector("p, span:not(.swatch), dd, small");
  return {
    title: titleElement?.textContent.trim() || "Project detail",
    body: bodyElement?.textContent.trim() || "This card represents one requirement from the responsive frontend project brief."
  };
}

function openCardDetails(card) {
  const { title, body } = getCardText(card);
  const points = CARD_POINTS[title] || ["Part of the Project 1 responsive frontend requirements.", "Designed with semantic HTML, CSS, and basic JavaScript.", "Built to support a polished mobile-first user experience."];

  cardModalTitle.textContent = title;
  cardModalBody.textContent = body;
  cardModalKicker.textContent = card.closest("section")?.querySelector(".eyebrow")?.textContent.trim() || "Project detail";
  cardModalPoints.replaceChildren(
    ...points.map((point) => {
      const item = document.createElement("li");
      item.textContent = point;
      return item;
    })
  );

  cardModal.hidden = false;
  requestAnimationFrame(() => cardModal.classList.add("is-open"));
  cardModalClose.focus();
}

function closeCardDetails() {
  cardModal.classList.remove("is-open");
  window.setTimeout(() => {
    cardModal.hidden = true;
  }, 180);
}

function setupInteractiveCards() {
  const cards = document.querySelectorAll(".metric-card, .requirement-card, .swatch-list li, .quality-list li, .empathy-map article, .spec-list div, .signal-grid div, .matrix-list li");
  cards.forEach((card) => {
    const { title } = getCardText(card);
    card.classList.add("interactive-card");
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-label", `Open details for ${title}`);
    card.addEventListener("click", (event) => {
      if (event.target.closest("a, button, input, label")) return;
      openCardDetails(card);
    });
    card.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      openCardDetails(card);
    });
  });
}

function getSavedHandoff() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.handoff)) || {};
  } catch {
    return {};
  }
}

function getHandoffData() {
  const data = new FormData(handoffForm);
  return {
    studentName: String(data.get("studentName") || "").trim(),
    projectTitle: String(data.get("projectTitle") || "").trim(),
    reviewNotes: String(data.get("reviewNotes") || "").trim()
  };
}

function setFieldError(name, message) {
  const field = handoffForm.elements[name];
  const error = handoffForm.querySelector(`[data-error-for="${name}"]`);
  if (!field || !error) return;
  field.setAttribute("aria-invalid", message ? "true" : "false");
  error.textContent = message;
}

function validateHandoff(data) {
  const errors = {
    studentName: data.studentName.length < 2 ? "Please enter at least 2 characters." : "",
    projectTitle: data.projectTitle.length < 4 ? "Please enter a clear project title." : ""
  };

  Object.entries(errors).forEach(([name, message]) => setFieldError(name, message));
  return Object.values(errors).every((message) => !message);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function updateReportPreview(data = getHandoffData()) {
  const complete = [...roadmapItems].filter((item) => item.checked).length;
  const percent = Math.round((complete / roadmapItems.length) * 100);
  const score = scoreValue.textContent.trim() || "0";
  const student = data.studentName || "Not saved yet";
  const title = data.projectTitle || "Responsive Architecture Studio";
  const notes = data.reviewNotes || "Responsive preview, roadmap state, live audit, accessible interactions.";

  reportPreview.innerHTML = `
    <p><strong>Student:</strong> ${escapeHtml(student)}</p>
    <p><strong>Project:</strong> ${escapeHtml(title)}</p>
    <p><strong>Stack:</strong> HTML, CSS, JavaScript</p>
    <p><strong>Roadmap:</strong> ${percent}% complete</p>
    <p><strong>Audit score:</strong> ${escapeHtml(score)}</p>
    <p><strong>Notes:</strong> ${escapeHtml(notes)}</p>
  `;
}

function buildReport(data = getHandoffData()) {
  const complete = [...roadmapItems].filter((item) => item.checked).length;
  const percent = Math.round((complete / roadmapItems.length) * 100);
  const auditScore = scoreValue.textContent.trim() || "Not run";

  return [
    "Responsive Architecture Studio - Project 1 Report",
    "",
    `Student: ${data.studentName || "Not provided"}`,
    `Project: ${data.projectTitle || "Responsive Architecture Studio"}`,
    "Stack: HTML, CSS, JavaScript",
    "Frameworks: None",
    `Roadmap Progress: ${percent}% (${complete}/${roadmapItems.length})`,
    `Audit Score: ${auditScore}`,
    "",
    "Requirement Coverage:",
    "- Semantic HTML landmarks",
    "- Mobile-first responsive layout",
    "- CSS Grid and Flexbox",
    "- Clean, user-friendly 2025 UI",
    "- Basic JavaScript state and interactivity",
    "- Accessibility basics and reduced motion support",
    "",
    `Reviewer Notes: ${data.reviewNotes || "No notes added."}`
  ].join("\n");
}

function saveHandoff(event) {
  event.preventDefault();
  const data = getHandoffData();
  if (!validateHandoff(data)) {
    formStatus.textContent = "Please fix the highlighted fields.";
    showToast("Submission details need attention");
    return;
  }

  localStorage.setItem(STORAGE_KEYS.handoff, JSON.stringify(data));
  updateReportPreview(data);
  formStatus.textContent = "Submission details saved in this browser.";
  showToast("Submission details saved");
}

function hydrateHandoff() {
  const saved = getSavedHandoff();
  Object.entries(saved).forEach(([name, value]) => {
    if (handoffForm.elements[name]) {
      handoffForm.elements[name].value = value;
    }
  });
  updateReportPreview(getHandoffData());
}

function downloadReport() {
  const data = getHandoffData();
  if (!validateHandoff(data)) {
    formStatus.textContent = "Save valid details before downloading the report.";
    showToast("Add your name before downloading");
    return;
  }

  localStorage.setItem(STORAGE_KEYS.handoff, JSON.stringify(data));
  updateReportPreview(data);

  const blob = new Blob([buildReport(data)], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "responsive-architecture-project-1-report.txt";
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  formStatus.textContent = "Report downloaded.";
  showToast("Project report downloaded");
}

function setTheme(theme) {
  if (theme === "deep") {
    root.dataset.theme = "deep";
  } else {
    root.removeAttribute("data-theme");
  }
  localStorage.setItem(STORAGE_KEYS.theme, theme);
}

function hydrateTheme() {
  const saved = localStorage.getItem(STORAGE_KEYS.theme);
  setTheme(saved || "light");
}

function toggleNavigation() {
  const isOpen = navMenu.classList.toggle("is-open");
  document.body.classList.toggle("nav-open", isOpen);
  navToggle.setAttribute("aria-expanded", String(isOpen));
  navToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
}

function closeNavigation() {
  navMenu.classList.remove("is-open");
  document.body.classList.remove("nav-open");
  navToggle.setAttribute("aria-expanded", "false");
  navToggle.setAttribute("aria-label", "Open navigation");
}

function setPreviewMode(mode) {
  preview.dataset.mode = mode;
  previewButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.previewMode === mode));
  });
  localStorage.setItem(STORAGE_KEYS.preview, mode);
}

function getRoadmapState() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.roadmap)) || {};
  } catch {
    return {};
  }
}

function saveRoadmapState() {
  const state = {};
  roadmapItems.forEach((item) => {
    state[item.dataset.roadmapItem] = item.checked;
  });
  localStorage.setItem(STORAGE_KEYS.roadmap, JSON.stringify(state));
}

function updateProgress() {
  const complete = [...roadmapItems].filter((item) => item.checked).length;
  const percent = Math.round((complete / roadmapItems.length) * 100);
  progressBar.style.setProperty("--progress", `${percent}%`);
  progressLabel.textContent = `${percent}% Complete`;
  if (reportPreview) updateReportPreview();
}

function hydrateRoadmap() {
  const state = getRoadmapState();
  roadmapItems.forEach((item) => {
    if (Object.prototype.hasOwnProperty.call(state, item.dataset.roadmapItem)) {
      item.checked = Boolean(state[item.dataset.roadmapItem]);
    }
  });
  updateProgress();
}

function createCheck(label, passed, detail) {
  return {
    label,
    passed,
    detail
  };
}

function readMotionSupport() {
  return [...document.styleSheets].some((sheet) => {
    try {
      return [...sheet.cssRules].some((rule) => rule.cssText.includes("prefers-reduced-motion"));
    } catch {
      return false;
    }
  });
}

function runAudit() {
  const landmarks = ["header", "nav", "main", "footer"].every((selector) => document.querySelector(selector));
  const headingOrder = Boolean(document.querySelector("h1")) && document.querySelectorAll("h2").length >= 4;
  const stableImages = [...document.images].every((image) => image.getAttribute("width") && image.getAttribute("height") && image.alt);
  const controlsNamed = [...document.querySelectorAll("button")].every((button) => {
    return button.textContent.trim() || button.getAttribute("aria-label") || button.getAttribute("title");
  });
  const responsiveControls = previewButtons.length === 3 && [...previewButtons].every((button) => button.hasAttribute("aria-pressed"));
  const reducedMotion = readMotionSupport();
  const persistedState = localStorage.getItem(STORAGE_KEYS.roadmap) !== null || localStorage.getItem(STORAGE_KEYS.preview) !== null;

  const checks = [
    createCheck("Semantic landmarks and heading structure", landmarks && headingOrder, "Screen readers and AI can parse the page flow."),
    createCheck("Reserved media dimensions and alt text", stableImages, "Images protect layout stability and carry meaning."),
    createCheck("Named interactive controls", controlsNamed, "Buttons expose readable names to assistive technology."),
    createCheck("Responsive viewport controls", responsiveControls, "Mobile, tablet, and desktop modes are stateful."),
    createCheck("Reduced motion media query", reducedMotion, "Animation respects user motion preferences."),
    createCheck("Local state persistence", persistedState, "Roadmap and preview choices persist between visits.")
  ];

  const passed = checks.filter((check) => check.passed).length;
  const score = Math.round((passed / checks.length) * 100);
  const navigation = performance.getEntriesByType("navigation")[0];
  const loadMs = navigation ? Math.round(navigation.domContentLoadedEventEnd) : Math.round(performance.now());

  scoreRing.style.setProperty("--score", score);
  scoreValue.textContent = score;
  auditSummary.textContent = `${passed} of ${checks.length} quality gates passed.`;
  lcpValue.textContent = loadMs < 1200 ? "Fast" : "Review";
  clsValue.textContent = stableImages ? "Stable" : "Review";
  a11yValue.textContent = score >= 84 ? "Strong" : "Improve";

  auditList.replaceChildren(
    ...checks.map((check) => {
      const item = document.createElement("li");
      item.className = check.passed ? "pass" : "warn";
      item.innerHTML = `<span><strong>${check.label}</strong><br>${check.detail}</span>`;
      return item;
    })
  );

  const auditItem = document.querySelector('[data-roadmap-item="audit"]');
  if (auditItem && score >= 84) {
    auditItem.checked = true;
    saveRoadmapState();
    updateProgress();
  }

  updateReportPreview();
  showToast(`Audit complete: ${score}% readiness`);
}

function setupReveal() {
  const revealItems = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );

  revealItems.forEach((item) => observer.observe(item));
}

function setupActiveNavigation() {
  const sections = document.querySelectorAll("main section[id]");
  const links = document.querySelectorAll(".nav-links a");

  if (!("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === `#${entry.target.id}`);
        });
      });
    },
    { rootMargin: "-45% 0px -45% 0px" }
  );

  sections.forEach((section) => observer.observe(section));
}

hydrateTheme();
hydrateRoadmap();
hydrateHandoff();
setPreviewMode(localStorage.getItem(STORAGE_KEYS.preview) || "mobile");
setupReveal();
setupActiveNavigation();
setupInteractiveCards();

navToggle.addEventListener("click", toggleNavigation);
navMenu.addEventListener("click", (event) => {
  if (event.target.matches("a")) closeNavigation();
});

themeToggle.addEventListener("click", () => {
  const next = root.dataset.theme === "deep" ? "light" : "deep";
  setTheme(next);
  showToast(next === "deep" ? "Deep mode enabled" : "Light mode enabled");
});

previewButtons.forEach((button) => {
  button.addEventListener("click", () => setPreviewMode(button.dataset.previewMode));
});

roadmapItems.forEach((item) => {
  item.addEventListener("change", () => {
    saveRoadmapState();
    updateProgress();
  });
});

handoffForm.addEventListener("submit", saveHandoff);
handoffForm.addEventListener("input", () => {
  const data = getHandoffData();
  if (handoffForm.elements.studentName.getAttribute("aria-invalid") === "true" || handoffForm.elements.projectTitle.getAttribute("aria-invalid") === "true") {
    validateHandoff(data);
  }
  updateReportPreview(data);
});
downloadReportButton.addEventListener("click", downloadReport);

resetRoadmap.addEventListener("click", () => {
  roadmapItems.forEach((item) => {
    item.checked = item.dataset.roadmapItem !== "audit";
  });
  saveRoadmapState();
  updateProgress();
  showToast("Roadmap reset");
});

auditButtons.forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector("#audit").scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(runAudit, 260);
  });
});

cardModal.addEventListener("click", (event) => {
  if (event.target.closest("[data-close-card]")) {
    closeCardDetails();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !cardModal.hidden) {
    closeCardDetails();
  }
});
