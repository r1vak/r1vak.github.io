const HANDLE = "r1vak";
const REPO_SLUG = ["r1vak", "motion-harness"].join("/");
const CLI_CMD = `npx skills add ${REPO_SLUG}`;
const REPO_URL = `https://github.com/${REPO_SLUG}`;

function validPost(value) {
  try {
    const raw = value.trim();
    const u = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
    const host = u.hostname.toLowerCase();
    const validHosts = [
      "x.com",
      "www.x.com",
      "mobile.x.com",
      "twitter.com",
      "www.twitter.com",
      "mobile.twitter.com"
    ];
    if (u.protocol !== "https:" || !validHosts.includes(host) || u.username || u.password) {
      return false;
    }
    return new RegExp(`^\\/${HANDLE}\\/(status|article)\\/[1-9]\\d*\\/?$`, "i").test(u.pathname);
  } catch {
    return false;
  }
}

const form = document.querySelector("#unlock-form");
const input = document.querySelector("#post-link");
const message = document.querySelector("#message");
const downloads = document.querySelector("#downloads");
const badge = document.querySelector("#badge");

function renderUnlocked() {
  downloads.innerHTML = `
    <h3 id="download-title" tabindex="-1">Your kit is unlocked.</h3>
    <p class="dl-sub">Drop the skill into Claude, Gemini, Cursor, or Codex — or run the 1-command CLI install below.</p>
    <div class="dl-actions">
      <a class="dl-btn primary" href="assets/motion-harness-kit.zip" download>
        <strong>Download Full Kit (.zip)</strong>
        <span class="mono">Skill + 3 demos + .blend rig · 326 KB</span>
      </a>
      <a class="dl-btn secondary" href="assets/motion-harness.skill" download>
        <strong>Download Agent Skill (.skill)</strong>
        <span class="mono">Standalone skill bundle · 24 KB</span>
      </a>
    </div>
    <div class="cli-unlock">
      <div class="cli-code mono"><span class="prompt">$</span>npx skills add <span class="pkg">${REPO_SLUG}</span></div>
      <button type="button" class="copy-btn" id="copy-cli">Copy</button>
    </div>
    <div class="repo-row mono">
      <span>MIT License · Zero paid plugins</span>
      <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">Open GitHub repo ↗</a>
    </div>
  `;

  const copyBtn = downloads.querySelector("#copy-cli");
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(CLI_CMD);
      copyBtn.textContent = "Copied!";
      setTimeout(() => {
        copyBtn.textContent = "Copy";
      }, 1800);
    } catch {
      copyBtn.textContent = "Select & copy";
    }
  });
}

function lockState() {
  downloads.hidden = true;
  downloads.innerHTML = "";
  badge.textContent = "LOCKED";
  badge.classList.remove("unlocked");
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!validPost(input.value)) {
    input.setAttribute("aria-invalid", "true");
    message.className = "status-msg error";
    message.textContent = "Paste a link to an @r1vak post or article (Share → Copy link), not a profile URL.";
    lockState();
    input.focus();
    return;
  }

  input.removeAttribute("aria-invalid");
  message.className = "status-msg success";
  message.textContent = "Link accepted. Your downloads and CLI command are unlocked below.";
  badge.textContent = "UNLOCKED";
  badge.classList.add("unlocked");
  renderUnlocked();
  downloads.hidden = false;
  downloads.querySelector("#download-title")?.focus();
});

input.addEventListener("input", () => {
  if (!downloads.hidden) lockState();
  input.removeAttribute("aria-invalid");
  message.className = "status-msg";
  message.textContent = "Any link to an @r1vak post or article works.";
});
