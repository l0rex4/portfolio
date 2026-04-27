const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function toast(message) {
  const el = $("[data-toast]");
  if (!el) return;

  el.textContent = message;
  el.hidden = false;

  window.clearTimeout(toast._t);
  toast._t = window.setTimeout(() => {
    el.hidden = true;
  }, 2200);
}

function setupYear() {
  const year = new Date().getFullYear();
  const y = $("[data-year]");
  if (y) y.textContent = String(year);
}

function setupMobileNav() {
  const toggle = $(".nav-toggle");
  const panel = $("[data-nav-panel]");
  if (!toggle || !panel) return;

  const setOpen = (open) => {
    panel.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };

  toggle.addEventListener("click", () => {
    setOpen(!panel.classList.contains("is-open"));
  });

  panel.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (a) setOpen(false);
  });

  document.addEventListener("click", (e) => {
    const within = e.target.closest(".nav");
    if (!within) setOpen(false);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 720) setOpen(false);
  });
}

function setupActiveNav() {
  const links = $$(".nav-link");
  const sections = ["services", "skills", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if (!links.length || !sections.length) return;

  const byHash = new Map(links.map((a) => [a.getAttribute("href"), a]));

  const setActive = (hash) => {
    for (const a of links) a.classList.remove("is-active");
    const el = byHash.get(hash);
    if (el) el.classList.add("is-active");
  };

  const io = new IntersectionObserver(
    (entries) => {
      const inView = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!inView) return;
      setActive(`#${inView.target.id}`);
    },
    { rootMargin: "-20% 0px -65% 0px", threshold: [0.15, 0.33, 0.5, 0.66] }
  );

  for (const s of sections) io.observe(s);

  window.addEventListener("hashchange", () => setActive(location.hash));
}

function setupReveal() {
  const els = $$("[data-reveal]");
  if (!els.length) return;

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add("is-revealed");
          io.unobserve(e.target);
        }
      }
    },
    { threshold: 0.18 }
  );

  for (const el of els) io.observe(el);
}

async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "true");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
}

function setupCopyEmail() {
  const btn = $("[data-copy-email]");
  const emailEl = $("[data-email]");
  if (!btn || !emailEl) return;
  const email = emailEl.textContent?.trim();
  if (!email) return;

  btn.addEventListener("click", async () => {
    const ok = await copyToClipboard(email);
    toast(ok ? "Email copied to clipboard" : "Couldn’t copy — email selected");
    if (!ok) {
      const range = document.createRange();
      range.selectNodeContents(emailEl);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
  });
}

function setupContactForm() {
  const form = $("[data-contact-form]");
  const hint = $("[data-form-hint]");
  if (!form) return;

  const setHint = (msg) => {
    if (hint) hint.textContent = msg;
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const fd = new FormData(form);
    const name = String(fd.get("name") || "").trim();
    const email = String(fd.get("email") || "").trim();
    const type = String(fd.get("type") || "").trim();
    const details = String(fd.get("details") || "").trim();

    if (!name || !email || !type || !details) {
      setHint("Please fill out all fields.");
      return;
    }

    const subject = encodeURIComponent(`Project inquiry — ${type}`);
    const body = encodeURIComponent(
      [
        `Name: ${name}`,
        `Email: ${email}`,
        `Project type: ${type}`,
        "",
        "Details:",
        details,
      ].join("\n")
    );

    setHint("Opening your email client…");
    window.location.href = `mailto:nurdauletasembek2004@gmail.com?subject=${subject}&body=${body}`;
    window.setTimeout(() => setHint(""), 2500);
  });
}

setupYear();
setupMobileNav();
setupActiveNav();
setupReveal();
setupCopyEmail();
setupContactForm();

