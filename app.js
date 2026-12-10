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
    <h3 id="download-title" tabindex="-1">Your kit is ready.</h3>
    <p>Download the full bundle or install the skill in one command.</p>
    <a class="download" href="assets/motion-harness-kit.zip" download>Download Full Kit (.zip)</a>
    <div class="cli-row">
      <code>$ ${CLI_CMD}</code>
      <button type="button" class="cli-copy" id="copy-cli">Copy</button>
    </div>
    <div class="links-row">
      <a href="assets/motion-harness.skill" download>Download .skill only</a>
      <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">GitHub repo</a>
    </div>
    <p class="file-note">Motion Harness · 326 KB (.zip) · 24 KB (.skill)</p>
  `;

  const copyBtn = downloads.querySelector("#copy-cli");
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(CLI_CMD);
      copyBtn.textContent = "Copied";
      setTimeout(() => {
        copyBtn.textContent = "Copy";
      }, 1600);
    } catch {
      copyBtn.textContent = "Select";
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
    message.className = "error";
    message.textContent = "Paste a link to an @r1vak post or article, not a profile URL.";
    lockState();
    input.focus();
    return;
  }

  input.removeAttribute("aria-invalid");
  message.className = "";
  message.textContent = "Link accepted. Your download is unlocked below.";
  badge.textContent = "UNLOCKED";
  badge.classList.add("unlocked");
  renderUnlocked();
  downloads.hidden = false;
  downloads.querySelector("#download-title")?.focus();
});

input.addEventListener("input", () => {
  if (!downloads.hidden) lockState();
  input.removeAttribute("aria-invalid");
  message.className = "";
  message.textContent = "A link to any @r1vak post or article works.";
});
