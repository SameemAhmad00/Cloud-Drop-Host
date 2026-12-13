const STORAGE_KEY = "clouddrop_hosted_sites_v1";

const DEFAULT_HTML = `<div class="card">
  <h1>Hello from CloudDrop! 🚀</h1>
  <p>Yeh website live host ho chuki hai.</p>
  <button id="pingBtn">Test Interactive JS</button>
</div>`;

const DEFAULT_CSS = `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, #0f172a, #1e293b);
  font-family: system-ui, sans-serif;
  color: #f8fafc;
}
.card {
  background: rgba(255,255,255,0.08);
  padding: 2rem 2.5rem;
  border-radius: 16px;
  text-align: center;
  border: 1px solid rgba(255,255,255,0.15);
}
button {
  margin-top: 1rem;
  padding: 0.6rem 1.2rem;
  border: none;
  border-radius: 8px;
  background: #38bdf8;
  color: #0f172a;
  font-weight: 700;
  cursor: pointer;
}`;

const DEFAULT_JS = `document.getElementById("pingBtn").addEventListener("click", () => {
  alert("Serverless Edge Response: 200 OK!");
});`;

const htmlInput = document.getElementById("code-html");
const cssInput = document.getElementById("code-css");
const jsInput = document.getElementById("code-js");
const siteNameInput = document.getElementById("site-name");
const previewFrame = document.getElementById("preview-frame");
const liveUrlLabel = document.getElementById("live-url");

// Initialize Editor
htmlInput.value = DEFAULT_HTML;
cssInput.value = DEFAULT_CSS;
jsInput.value = DEFAULT_JS;

// Tab Switching
document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
    document.querySelectorAll(".code-box").forEach((b) => b.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById(`code-${tab.dataset.tab}`).classList.add("active");
  });
});

// Update URL preview on typing
siteNameInput.addEventListener("input", () => {
  const slug = sanitizeSlug(siteNameInput.value) || "untitled";
  liveUrlLabel.textContent = `https://${slug}.clouddrop.app`;
});

// Upload .html file
document.getElementById("file-upload").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (event) => {
    htmlInput.value = event.target.result;
    cssInput.value = "";
    jsInput.value = "";
    siteNameInput.value = sanitizeSlug(file.name.replace(/\.[^/.]+$/, ""));
    liveUrlLabel.textContent = `https://${siteNameInput.value}.clouddrop.app`;
    runPreview();
    showToast(`Uploaded ${file.name} successfully!`);
  };
  reader.readAsText(file);
});

function sanitizeSlug(str) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function buildBundle(html, css, js) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>${css}</style>
</head>
<body>
  ${html}
  <script>${js}<\/script>
</body>
</html>`;
}

function runPreview() {
  const bundle = buildBundle(htmlInput.value, cssInput.value, jsInput.value);
  const blob = new Blob([bundle], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  previewFrame.src = url;
}

function openInNewTab() {
  const bundle = buildBundle(htmlInput.value, cssInput.value, jsInput.value);
  const blob = new Blob([bundle], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  window.open(url, "_blank");
}

function getSites() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveSites(sites) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sites));
  renderSites();
}

function deploySite() {
  const slug = sanitizeSlug(siteNameInput.value) || `site-${Date.now()}`;
  siteNameInput.value = slug;
  liveUrlLabel.textContent = `https://${slug}.clouddrop.app`;

  const sites = getSites();
  const existingIndex = sites.findIndex((s) => s.slug === slug);

  const siteData = {
    slug,
    html: htmlInput.value,
    css: cssInput.value,
    js: jsInput.value,
    updatedAt: new Date().toLocaleString()
  };

  if (existingIndex > -1) {
    sites[existingIndex] = siteData;
  } else {
    sites.unshift(siteData);
  }

  saveSites(sites);
  runPreview();
  showToast(`🚀 Deployed: https://${slug}.clouddrop.app`);
}

function renderSites() {
  const sites = getSites();
  const grid = document.getElementById("sites-grid");
  document.getElementById("site-count").textContent = sites.length;

  if (sites.length === 0) {
    grid.innerHTML = `<div class="glass-panel site-card"><p class="site-meta">Abhi koi site deployed nahi hai. Upar studio se apni pehli site deploy karein!</p></div>`;
    return;
  }

  grid.innerHTML = sites
    .map(
      (site) => `
    <div class="glass-panel site-card">
      <div class="site-card-header">
        <strong>${site.slug}</strong>
        <span class="status-pill">● Live</span>
      </div>
      <div class="site-domain">https://${site.slug}.clouddrop.app</div>
      <div class="site-meta">Updated: ${site.updatedAt}</div>
      <div class="site-actions">
        <button onclick="launchSavedSite('${site.slug}')">🌐 Visit</button>
        <button onclick="editSavedSite('${site.slug}')">✏️ Edit</button>
        <button onclick="downloadSavedSite('${site.slug}')">⬇️ Export</button>
        <button class="delete-btn" onclick="deleteSavedSite('${site.slug}')">🗑️</button>
      </div>
    </div>
  `
    )
    .join("");
}

function launchSavedSite(slug) {
  const site = getSites().find((s) => s.slug === slug);
  if (!site) return;
  const bundle = buildBundle(site.html, site.css, site.js);
  const blob = new Blob([bundle], { type: "text/html" });
  window.open(URL.createObjectURL(blob), "_blank");
}

function editSavedSite(slug) {
  const site = getSites().find((s) => s.slug === slug);
  if (!site) return;
  siteNameInput.value = site.slug;
  htmlInput.value = site.html;
  cssInput.value = site.css;
  jsInput.value = site.js;
  liveUrlLabel.textContent = `https://${site.slug}.clouddrop.app`;
  runPreview();
  scrollToDeploy();
  showToast(`Loaded ${site.slug} into editor`);
}

function downloadSavedSite(slug) {
  const site = getSites().find((s) => s.slug === slug);
  if (!site) return;
  const bundle = buildBundle(site.html, site.css, site.js);
  const blob = new Blob([bundle], { type: "text/html" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${site.slug}.html`;
  a.click();
}

function deleteSavedSite(slug) {
  const filtered = getSites().filter((s) => s.slug !== slug);
  saveSites(filtered);
  showToast(`Deleted ${slug}`);
}

function loadSampleTemplate() {
  siteNameInput.value = "dev-portfolio";
  liveUrlLabel.textContent = "https://dev-portfolio.clouddrop.app";
  htmlInput.value = `<header class="hero">
  <h1>Sameem Ahmad</h1>
  <p>Web Developer • Game Creator • Builder</p>
  <a href="#projects" class="btn">Explore Work</a>
</header>`;
  cssInput.value = `body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: #090d16;
  color: #fff;
  display: grid;
  place-items: center;
  min-height: 100vh;
  text-align: center;
}
h1 { font-size: 2.5rem; margin-bottom: 0.4rem; color: #38bdf8; }
p { color: #94a3b8; margin-bottom: 1.5rem; }
.btn {
  text-decoration: none;
  background: #38bdf8;
  color: #090d16;
  padding: 0.7rem 1.4rem;
  border-radius: 999px;
  font-weight: 700;
}`;
  jsInput.value = "";
  runPreview();
  scrollToDeploy();
  showToast("Sample Portfolio loaded!");
}

function scrollToDeploy() {
  document.getElementById("deploy-studio").scrollIntoView({ behavior: "smooth" });
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2800);
}

// Initial Boot
runPreview();
renderSites();
