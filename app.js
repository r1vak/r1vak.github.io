const HANDLE = "r1vak";
const REPO_SLUG = ["r1vak", "motion-harness"].join("/");
const CLI_CMD = `npx skills add ${REPO_SLUG}`;
const REPO_URL = `https://github.com/${REPO_SLUG}`;
// Restrict unlock strictly to the Motion Harness launch post / article
const ALLOWED_POST_IDS = ["2131058141223604457"];
const ALLOWED_ARTICLE_IDS = ["2131003852879024128"];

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
    const postMatch = u.pathname.match(new RegExp(`^\\/${HANDLE}\\/(status|article)\\/([1-9]\\d*)\\/?$`, "i"));
    if (postMatch && ALLOWED_POST_IDS.includes(postMatch[2])) {
      return true;
    }
    const artMatch = u.pathname.match(/^\/i\/article\/([1-9]\d*)\/?$/i);
    if (artMatch && ALLOWED_ARTICLE_IDS.includes(artMatch[1])) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

const form = document.querySelector("#unlock-form");
const input = document.querySelector("#post-link");
const message = document.querySelector("#message");
const downloads = document.querySelector("#downloads");
const badge = document.querySelector("#badge");
const followLink = document.querySelector("#follow-link");
const followConfirm = document.querySelector("#follow-confirm");
const followStatus = document.querySelector("#follow-status");

let followOpened = false;

function lockState() {
  downloads.hidden = true;
  downloads.innerHTML = "";
  badge.textContent = "LOCKED";
  badge.classList.remove("unlocked");
}

followLink.addEventListener("click", () => {
  followOpened = true;
  followConfirm.disabled = false;
  followStatus.className = "follow-status";
  followStatus.textContent = "After following on X, check the box above.";
});

followConfirm.addEventListener("change", () => {
  lockState();
  if (followConfirm.checked) {
    followStatus.className = "follow-status ok";
    followStatus.textContent = "Follow confirmed. Paste the post link below.";
  } else {
    followStatus.className = "follow-status";
    followStatus.textContent = "Confirm you have followed before unlocking.";
  }
});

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

form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!followOpened || !followConfirm.checked) {
    lockState();
    message.className = "error";
    message.textContent = "Follow @r1vak and check the confirmation box first.";
    (followOpened ? followConfirm : followLink).focus();
    return;
  }

  if (!validPost(input.value)) {
    input.setAttribute("aria-invalid", "true");
    message.className = "error";
    message.textContent =
      ALLOWED_POST_IDS.length > 0
        ? "Paste the exact link to the Motion Harness post (Share → Copy link)."
        : "Paste a link to an @r1vak post or article, not a profile URL.";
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
  message.textContent = "Complete both steps above to unlock.";
});
