const state = {
  tab: "preflight",
  target: "interior",
  renderMethod: "screenshot",
  datasetPath: "E:/Splats/Dolburg-22",
  locations: 280,
  captureTimer: null,
  captureProgress: 0,
  captureStartedAt: null,
  checks: [
    {
      id: "vignette",
      title: "Vignette intensity",
      detail: "Across post-process volumes in the scene",
      value: "0.00",
      goodValue: "0.00",
      ok: true,
      fix: "Set to 0"
    },
    {
      id: "autoExposure",
      title: "Auto exposure",
      detail: "Post-process exposure metering",
      value: "Manual / locked",
      goodValue: "Manual / locked",
      ok: true,
      fix: "Lock exposure"
    },
    {
      id: "chromatic",
      title: "Chromatic aberration",
      detail: "Across post-process volumes in the scene",
      value: "0.03",
      goodValue: "0.00",
      ok: false,
      fix: "Set to 0"
    },
    {
      id: "motionBlur",
      title: "Motion blur",
      detail: "Camera and post-process override",
      value: "0.00",
      goodValue: "0.00",
      ok: true,
      fix: "Set to 0"
    }
  ]
};

const assistantText = {
  preflight: "Choose the capture type, then clear red scene checks before a long capture.",
  setup: "Review the capture count and make sure the output folder is correct.",
  report: "Use report utilities after capture to color points or export PLY.",
  guide: "Short practical notes for better datasets."
};

const targetTips = {
  interior: [
    "Add cameras later; large interiors do not need to be captured in one pass.",
    "Use a Volume Capture Rig for the room and walkable-area foundation.",
    "Suggested focal length: 12 to 18 for broad coverage with healthy overlap.",
    "Use Product Rig or exploded cameras for hero assets that need extra detail."
  ],
  exterior: [
    "Start with the intended viewer area instead of covering the whole exterior at once.",
    "Use Volume Capture Rig broadly, then add cameras near important facades.",
    "Suggested focal length: 12 to 18; raise ray distance for city-scale scenes.",
    "Capture a small diagnostic area before committing to a large dataset."
  ],
  product: [
    "Use Product Capture Rig for object-focused coverage.",
    "Suggested focal length: 24 or higher for cleaner object-focused captures.",
    "Enable Masks and tag the product actors with \"EnableMasking\" when you want to remove the background.",
    "Use Product Rig explosion when individual camera adjustment is needed."
  ]
};

function qs(selector, root = document) {
  return root.querySelector(selector);
}

function qsa(selector, root = document) {
  return [...root.querySelectorAll(selector)];
}

function formatNumber(value) {
  return new Intl.NumberFormat("en-US").format(value);
}

function currentImageCount() {
  const cams = Number(qs("#camsPerLocation").value || 1);
  return state.locations * cams;
}

function setScreen(screen) {
  qs(".app-shell").dataset.screen = screen;
}

function updateMrqAaFields() {
  const aaMethod = qs("#mrqAaMethod").value;
  const samplesAreEditable = aaMethod === "None";
  ["#mrqTemporalSamples", "#mrqSpatialSamples"].forEach((selector) => {
    const input = qs(selector);
    input.disabled = !samplesAreEditable;
    input.closest("label").classList.toggle("is-disabled", !samplesAreEditable);
  });
}

function setTab(tabName) {
  state.tab = tabName;
  qsa(".step").forEach((step) => {
    step.classList.toggle("is-current", step.dataset.tab === tabName);
  });
  qsa("[data-panel]").forEach((panel) => {
    panel.classList.toggle("is-active", panel.dataset.panel === tabName);
  });
}

function updateSetupStats() {
  const images = currentImageCount();
  qs("#locationCount").textContent = formatNumber(state.locations);
  qs("#imageCount").textContent = formatNumber(images);
  qs("#confirmImages").textContent = formatNumber(images);
  qs("#captureImages").textContent = `0 / ${formatNumber(images)}`;
}

function isValidDatasetPath(path) {
  const normalized = path.trim().toLowerCase().replaceAll("\\", "/");
  return normalized.includes("/splats/dolburg-22") || normalized.includes("/guassiansplatting/evermotion");
}

function syncDatasetPath(path, source) {
  state.datasetPath = path;
  if (source !== "setup") {
    qs("#datasetPath").value = path;
  }
  if (source !== "report") {
    qs("#reportDatasetPath").value = path;
  }
  updateDatasetReport();
}

function updateDatasetReport() {
  const isValid = isValidDatasetPath(state.datasetPath);
  const status = qs("#datasetStatus");
  status.classList.toggle("good", isValid);
  status.classList.toggle("bad", !isValid);

  if (!isValid) {
    status.textContent = "No valid dataset found in the selected directory.";
    qs("#reportImages").textContent = "N/A";
    qs("#reportImagesMeta").textContent = "Choose a folder with an exported dataset.";
    qs("#reportPoints").textContent = "N/A";
    qs("#reportPointsMeta").textContent = "Sparse data not found.";
    qs("#reportTraining").textContent = "N/A";
    qs("#reportTrainingMeta").textContent = "Generate or select a dataset first.";
    return;
  }

  status.textContent = "Valid dataset found in the selected directory.";
  qs("#reportImages").textContent = "3,358";
  qs("#reportImagesMeta").textContent = "No missing files";
  qs("#reportPoints").textContent = "1.91M";
  qs("#reportPointsMeta").textContent = "Avg track length 2.76";
  qs("#reportTraining").textContent = "110k";
  qs("#reportTrainingMeta").textContent = "Iterations for this size";
}

function setRenderMethod(method) {
  state.renderMethod = method;
  qs(".app-shell").dataset.activeRenderMethod = method;
  qsa(".method-toggle [data-render-method]").forEach((button) => {
    button.classList.toggle("is-selected", button.dataset.renderMethod === method);
    button.setAttribute("aria-pressed", String(button.dataset.renderMethod === method));
  });
  const mrqSettings = qs("#mrqSettings");
  const isMrq = method === "mrq";
  mrqSettings.classList.toggle("is-visible", isMrq);
  mrqSettings.setAttribute("aria-hidden", String(!isMrq));
  updateMrqAaFields();
}

function renderTargetTips() {
  const list = qs("#workflowTips");
  list.innerHTML = "";
  targetTips[state.target].forEach((tip) => {
    const item = document.createElement("li");
    item.textContent = tip;
    list.appendChild(item);
  });
}

function renderChecks() {
  const list = qs("#checkList");
  list.innerHTML = "";
  state.checks.forEach((check) => {
    const row = document.createElement("div");
    row.className = `check-row ${check.ok ? "good" : "bad"}`;
    row.innerHTML = `
      <i data-lucide="${check.ok ? "check-circle-2" : "x-circle"}"></i>
      <div>
        <strong>${check.title}</strong>
        <div class="check-value">${check.detail}: ${check.value}</div>
      </div>
      <span class="check-state">${check.ok ? "Good" : "Fix"}</span>
      ${check.ok ? "" : `<button class="secondary-button" data-fix="${check.id}"><i data-lucide="wrench"></i><span>${check.fix}</span></button>`}
    `;
    list.appendChild(row);
  });

  qsa("[data-fix]", list).forEach((button) => {
    button.addEventListener("click", () => fixCheck(button.dataset.fix));
  });

  updatePreflightSummary();
  refreshIcons();
}

function updatePreflightSummary() {
  const bad = state.checks.filter((check) => !check.ok);
  const score = Math.round(((state.checks.length - bad.length) / state.checks.length) * 100);
  qs("#healthRing").textContent = `${score}%`;
  qs("#healthRing").style.borderColor = bad.length ? "var(--amber)" : "var(--green)";
  const summary = qs("#preflightSummary div:last-child");
  const callout = qs("#preflightCallout p");

  if (!bad.length) {
    summary.innerHTML = `<h3>All good here</h3><p>No obvious capture blockers were found.</p>`;
    callout.textContent = "All good here. You can proceed with the capture.";
    return;
  }

  summary.innerHTML = `<h3>${bad.length} item${bad.length > 1 ? "s" : ""} need attention</h3><p>Fix what applies before a production capture.</p>`;
  callout.textContent = `Warning: ${bad.map((check) => check.title.toLowerCase()).join(", ")} may create inconsistent image evidence for 3DGS training.`;
}

function fixCheck(id) {
  const check = state.checks.find((item) => item.id === id);
  if (!check) return;
  check.value = check.goodValue;
  check.ok = true;
  renderChecks();
}

function runAction(button) {
  const panel = button.closest(".tool-panel");
  const bar = qs(".progress-line span", panel);
  const action = button.dataset.action;
  let progress = 0;
  button.disabled = true;
  button.style.opacity = "0.72";
  button.querySelector("span").textContent = action === "color" ? "Coloring..." : "Exporting...";

  const timer = setInterval(() => {
    progress += Math.ceil(Math.random() * 18);
    if (progress >= 100) {
      progress = 100;
      clearInterval(timer);
      button.disabled = false;
      button.style.opacity = "1";
      button.querySelector("span").textContent = action === "color" ? "Color Point Cloud" : "Export Point Cloud";
    }
    bar.style.width = `${progress}%`;
  }, 220);
}

function showConfirm() {
  updateSetupStats();
  setScreen("confirm");
}

function startCapture() {
  state.captureProgress = 0;
  state.captureStartedAt = Date.now();
  setScreen("capture");
  qs("#captureLog").innerHTML = "<li>Capture process started.</li>";
  tickCapture();
  state.captureTimer = setInterval(tickCapture, 420);
}

function tickCapture() {
  const total = currentImageCount();
  state.captureProgress = Math.min(100, state.captureProgress + Math.random() * 4.8);
  const pct = Math.round(state.captureProgress);
  const captured = Math.min(total, Math.round((pct / 100) * total));
  const elapsedSeconds = Math.round((Date.now() - state.captureStartedAt) / 1000);
  const etaSeconds = pct > 0 ? Math.max(0, Math.round((elapsedSeconds / pct) * (100 - pct))) : 0;

  qs("#progressPercent").textContent = `${pct}%`;
  qs("#progressLabel").textContent = pct < 18 ? "Warming up" : pct < 82 ? "Capturing images" : "Finalizing sparse data";
  qs("#captureImages").textContent = `${formatNumber(captured)} / ${formatNumber(total)}`;
  qs("#captureElapsed").textContent = formatDuration(elapsedSeconds);
  qs("#captureEta").textContent = formatDuration(etaSeconds);
  qs("#progressArc").style.strokeDashoffset = 327 - (327 * pct) / 100;

  if (pct % 13 < 4) {
    addCaptureLog(`${formatNumber(captured)} images completed.`);
  }

  if (pct >= 100) {
    clearInterval(state.captureTimer);
    addCaptureLog("Capture completed. Dataset report is ready.");
    setTimeout(() => {
      setScreen("setup");
      setTab("report");
    }, 900);
  }
}

function pauseCapture() {
  clearInterval(state.captureTimer);
  addCaptureLog("Capture paused. Partial sparse files were saved.");
  qs("#pauseCapture span").textContent = "Resume";
  qs("#pauseCapture").onclick = () => {
    qs("#pauseCapture span").textContent = "Pause";
    qs("#pauseCapture").onclick = pauseCapture;
    state.captureTimer = setInterval(tickCapture, 420);
    addCaptureLog("Capture resumed.");
  };
}

function addCaptureLog(message) {
  const log = qs("#captureLog");
  const last = log.lastElementChild?.textContent;
  if (last === message) return;
  const item = document.createElement("li");
  item.textContent = message;
  log.prepend(item);
  while (log.children.length > 6) {
    log.lastElementChild.remove();
  }
}

function formatDuration(seconds) {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
}

function refreshIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

function bindEvents() {
  qsa(".step").forEach((button) => {
    button.addEventListener("click", () => setTab(button.dataset.tab));
  });

  qsa(".choice-row button").forEach((button) => {
    button.addEventListener("click", () => {
      state.target = button.dataset.target;
      qsa(".choice-row button").forEach((item) => item.classList.toggle("is-selected", item === button));
      renderTargetTips();
    });
  });

  qsa(".method-toggle [data-render-method]").forEach((button) => {
    button.addEventListener("click", () => setRenderMethod(button.dataset.renderMethod));
  });

  ["#camsPerLocation", "#resX", "#resY", "#focalLength"].forEach((selector) => {
    qs(selector).addEventListener("input", updateSetupStats);
  });
  qs("#datasetPath").addEventListener("input", (event) => syncDatasetPath(event.target.value, "setup"));
  qs("#reportDatasetPath").addEventListener("input", (event) => syncDatasetPath(event.target.value, "report"));
  qs("#mrqAaMethod").addEventListener("change", updateMrqAaFields);

  qs("#scanScene").addEventListener("click", renderChecks);
  qs("#refreshReport").addEventListener("click", updateDatasetReport);
  qsa(".run-action").forEach((button) => button.addEventListener("click", () => runAction(button)));
  qs("#startCapture").addEventListener("click", showConfirm);
  qs("#backToSetup").addEventListener("click", () => setScreen("setup"));
  qs("#confirmCapture").addEventListener("click", startCapture);
  qs("#pauseCapture").onclick = pauseCapture;
}

document.addEventListener("DOMContentLoaded", () => {
  bindEvents();
  renderTargetTips();
  updateSetupStats();
  syncDatasetPath(state.datasetPath);
  setRenderMethod(state.renderMethod);
  renderChecks();
  refreshIcons();
});
