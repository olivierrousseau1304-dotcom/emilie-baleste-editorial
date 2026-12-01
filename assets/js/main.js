/* =============================================================================
   Emilie Baleste — portfolio éditorial
   Sans framework, sans build. Tout fonctionne sans JavaScript :
   e-mail, téléphone, LinkedIn et CV sont de simples liens dans le HTML.
   ========================================================================== */

(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ── Reveal on scroll ──────────────────────────────────────────────────── */
  const revealItems = $$("[data-in]");
  if (revealItems.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      revealItems.forEach((el) => el.classList.add("is-in"));
    } else {
      const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          revealObserver.unobserve(entry.target);
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
      revealItems.forEach((el) => revealObserver.observe(el));
    }
  }

  /* ── Header state ──────────────────────────────────────────────────────── */
  const header = $("#siteHeader");
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ── Mobile navigation ─────────────────────────────────────────────────── */
  const nav = $("#nav");
  const navToggle = $("#navToggle");

  function closeNav() {
    if (!nav || !navToggle) return;
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open menu");
  }

  if (nav && navToggle) {
    navToggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    $$("a", nav).forEach((link) => link.addEventListener("click", closeNav));
    window.addEventListener("keydown", (event) => { if (event.key === "Escape") closeNav(); });
    window.addEventListener("resize", () => { if (window.innerWidth > 960) closeNav(); }, { passive: true });
  }

  /* ── Active section in the navigation ──────────────────────────────────── */
  const sectionIds = ["reel", "approach", "about", "toolkit", "contact"];
  const navLinks = $$(".nav a");
  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === `#${entry.target.id}`);
        });
      });
    }, { rootMargin: "-42% 0px -52% 0px", threshold: 0 });
    sectionIds.forEach((id) => {
      const section = document.getElementById(id);
      if (section) sectionObserver.observe(section);
    });
  }

  /* ── Toast (discret, sans décor) ──────────────────────────────────────── */
  const toast = $("#toast");
  const toastMsg = $("#toastMsg");
  let toastTimer = null;

  function showToast(message) {
    if (!toast || !toastMsg) return;
    toastMsg.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
  }

  /* ── Reel player ───────────────────────────────────────────────────────── */
  const reelVideo = $("#reelVideo");
  const reelPlay = $("#reelPlay");
  const reelPlayer = $("#reelPlayer");
  const chapterButtons = $$(".chapter-list button");
  let reelUnavailable = false;

  const formatTime = (seconds) => {
    const total = Math.max(0, Math.floor(seconds));
    return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
  };

  function seekToChapter(id) {
    const reel = $("#reel");
    if (reel) reel.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    const button = chapterButtons.find((b) => b.dataset.chapter === id);
    if (!reelVideo || reelUnavailable || !button) return;
    const time = Number(button.dataset.time || 0);
    const go = () => {
      reelVideo.currentTime = Math.min(time, Math.max(0, (reelVideo.duration || time + 1) - 0.15));
      const play = reelVideo.play();
      if (play && typeof play.catch === "function") play.catch(() => {});
    };
    if (reelVideo.readyState >= 1) go();
    else { reelVideo.addEventListener("loadedmetadata", go, { once: true }); reelVideo.load(); }
  }

  if (reelVideo) {
    const markUnavailable = () => {
      reelUnavailable = true;
      const note = $("#reelUnavailable");
      if (note) note.hidden = false;
      if (reelPlay) reelPlay.style.display = "none";
      reelVideo.removeAttribute("controls");
    };

    const reelSource = reelVideo.querySelector("source");
    if (reelSource) reelSource.addEventListener("error", markUnavailable);
    reelVideo.addEventListener("error", markUnavailable);

    if (reelPlay) {
      reelPlay.addEventListener("click", () => {
        const play = reelVideo.play();
        if (play && typeof play.catch === "function") play.catch(() => {});
      });
    }

    reelVideo.addEventListener("play", () => {
      if (reelPlayer) reelPlayer.classList.add("is-playing", "has-started");
    });
    reelVideo.addEventListener("pause", () => reelPlayer && reelPlayer.classList.remove("is-playing"));
    reelVideo.addEventListener("ended", () => reelPlayer && reelPlayer.classList.remove("is-playing"));

    chapterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        if (reelUnavailable) return;
        const time = Number(button.dataset.time || 0);
        if (Number.isFinite(reelVideo.duration)) {
          reelVideo.currentTime = Math.min(time, Math.max(0, reelVideo.duration - 0.15));
        }
        const play = reelVideo.play();
        if (play && typeof play.catch === "function") play.catch(() => {});
      });
    });

    reelVideo.addEventListener("timeupdate", () => {
      const t = reelVideo.currentTime;
      let active = 0;
      chapterButtons.forEach((button, index) => {
        if (Number(button.dataset.time || 0) <= t + 0.2) active = index;
      });
      chapterButtons.forEach((button, index) => button.classList.toggle("is-active", index === active));
    });

    fetch("assets/video/chapters.json", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (!data || !Array.isArray(data.chapters)) return;
        chapterButtons.forEach((button) => {
          const chapter = data.chapters.find((entry) => entry.id === button.dataset.chapter);
          if (!chapter || typeof chapter.time !== "number") return;
          button.dataset.time = String(chapter.time);
          const timeLabel = $(".chapter-list__time", button);
          if (timeLabel) timeLabel.textContent = formatTime(chapter.time);
        });
      })
      .catch(() => {});
  }

  $$("[data-seek]").forEach((button) => {
    button.addEventListener("click", () => seekToChapter(button.dataset.seek));
  });

  /* ── CV : lecture dans une fenêtre, téléchargement partout ─────────────── */
  const cvDialog = $("#cvDialog");
  const cvOpen = $("#cvOpen");
  const cvRead = $("#cvRead");
  const cvClose = $("#cvClose");

  function openCv() {
    if (!cvDialog || typeof cvDialog.showModal !== "function") return false;
    if (!cvDialog.open) cvDialog.showModal();
    const scroller = $(".cv-dialog__scroll", cvDialog);
    if (scroller) scroller.scrollTop = 0;
    return true;
  }

  if (cvDialog) {
    if (cvOpen) cvOpen.addEventListener("click", (event) => { if (openCv()) event.preventDefault(); });
    if (cvRead) cvRead.addEventListener("click", () => { if (!openCv()) window.open(cvOpen.href, "_blank", "noopener"); });
    if (cvClose) cvClose.addEventListener("click", () => cvDialog.close());
    cvDialog.addEventListener("click", (event) => { if (event.target === cvDialog) cvDialog.close(); });
  }

  /* ── Contact ───────────────────────────────────────────────────────────── */
  const copyButton = $("#copyEmail");
  const emailLink = $("#contactEmail");
  if (copyButton && emailLink) {
    const email = emailLink.getAttribute("href").replace(/^mailto:/i, "").split("?")[0];
    copyButton.hidden = false;
    copyButton.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(email);
        showToast("Email address copied");
      } catch {
        const area = document.createElement("textarea");
        area.value = email;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        try { document.execCommand("copy"); showToast("Email address copied"); }
        catch { showToast(email); }
        area.remove();
      }
    });
  }

  /* Extras facultatifs depuis donnees/contact.js (ArtStation, reel en ligne). */
  const extras = window.EMILIE_CONTACT || {};
  [["artstation", "#artstationLink", "#artstationRow"], ["reel", "#reelLink", "#reelRow"]].forEach(([key, linkSel, rowSel]) => {
    const link = $(linkSel);
    const row = $(rowSel);
    const value = extras[key];
    if (!link || !row || typeof value !== "string" || !/^https?:\/\//i.test(value.trim())) return;
    link.href = value.trim();
    row.hidden = false;
  });

  /* ── Citation du portrait ──────────────────────────────────────────────── */
  const portrait = $("#portrait");
  if (portrait) {
    portrait.addEventListener("click", () => {
      const open = portrait.classList.toggle("is-revealed");
      portrait.setAttribute("aria-pressed", String(open));
    });
    portrait.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      portrait.classList.remove("is-revealed");
      portrait.setAttribute("aria-pressed", "false");
    });
  }
})();
