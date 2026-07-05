/* ============================================================
   CONFIG — edit these for your own wedding
   ============================================================ */
const CONFIG = {
  // Countdown target — set to your ceremony date & time
  WEDDING_DATE: "2026-08-20T09:51:00",

  // Paste the Google Apps Script "Web app" URL here (see README.md).
  // Leave empty to just log RSVPs to the browser console for testing.
  RSVP_ENDPOINT: "",
};

/* ============================================================
   PETAL FIELD
   ============================================================ */
function createPetals(count = 18) {
  const field = document.getElementById("petalField");
  const colors = ["#e8ce8b", "#7fd8cd", "#c9a24b", "#ffffff"];

  for (let i = 0; i < count; i++) {
    const petal = document.createElement("div");
    petal.className = "petal";

    const size = 8 + Math.random() * 10;
    const left = Math.random() * 100;
    const duration = 10 + Math.random() * 12;
    const delay = Math.random() * 14;
    const drift = (Math.random() * 120 - 60) + "px";
    const color = colors[Math.floor(Math.random() * colors.length)];

    petal.style.left = left + "vw";
    petal.style.animationDuration = duration + "s";
    petal.style.animationDelay = "-" + delay + "s";
    petal.style.setProperty("--drift", drift);

    petal.innerHTML = `
      <svg width="${size}" height="${size}" viewBox="0 0 20 20">
        <path d="M10 0 C 14 4, 20 6, 10 20 C 0 6, 6 4, 10 0 Z" fill="${color}" opacity="0.8"/>
      </svg>`;
    field.appendChild(petal);
  }
}

/* ============================================================
   SPLASH -> ENVELOPE -> MAIN INVITE FLOW
   ============================================================ */
function initFlow() {
  const enterBtn = document.getElementById("enterBtn");
  const splash = document.getElementById("splash");
  const envelope = document.getElementById("envelope");
  const envelopeWrap = document.getElementById("envelopeWrap");
  const mainInvite = document.getElementById("mainInvite");

  enterBtn.addEventListener("click", () => {
    splash.style.display = "none";
    envelope.classList.add("active");
  });

  envelopeWrap.addEventListener("click", () => {
    if (envelopeWrap.classList.contains("open")) return;
    envelopeWrap.classList.add("open");

    setTimeout(() => {
      envelope.style.display = "none";
      mainInvite.classList.add("active");
      document.body.style.overflowY = "auto";
      window.scrollTo({ top: 0 });
    }, 900);
  });
}

/* ============================================================
   COUNTDOWN
   ============================================================ */
function initCountdown() {
  const target = new Date(CONFIG.WEDDING_DATE).getTime();
  const els = {
    days: document.getElementById("cd-days"),
    hours: document.getElementById("cd-hours"),
    mins: document.getElementById("cd-mins"),
    secs: document.getElementById("cd-secs"),
  };

  function tick() {
    const now = Date.now();
    let diff = Math.max(0, target - now);

    const days = Math.floor(diff / 86400000);
    diff -= days * 86400000;
    const hours = Math.floor(diff / 3600000);
    diff -= hours * 3600000;
    const mins = Math.floor(diff / 60000);
    diff -= mins * 60000;
    const secs = Math.floor(diff / 1000);

    els.days.textContent = String(days).padStart(2, "0");
    els.hours.textContent = String(hours).padStart(2, "0");
    els.mins.textContent = String(mins).padStart(2, "0");
    els.secs.textContent = String(secs).padStart(2, "0");
  }

  tick();
  setInterval(tick, 1000);
}

/* ============================================================
   RSVP FORM
   ============================================================ */
function initRsvpForm() {
  const form = document.getElementById("rsvpForm");
  const statusEl = document.getElementById("rsvpStatus");
  const submitBtn = document.getElementById("submitRsvpBtn");

  const state = { attendance: "Attending", partySize: "Individual" };

  document.querySelectorAll(".toggle-row").forEach((row) => {
    const group = row.dataset.group;
    row.querySelectorAll(".toggle-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        row.querySelectorAll(".toggle-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state[group] = btn.dataset.value;
      });
    });
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    statusEl.classList.remove("error");
    statusEl.textContent = "Sending...";
    submitBtn.disabled = true;

    const payload = {
      attendance: state.attendance,
      partySize: state.partySize,
      guestName: document.getElementById("guestName").value.trim(),
      guestCount: document.getElementById("guestCount").value,
      foodPref: document.getElementById("foodPref").value,
      submittedAt: new Date().toISOString(),
    };

    try {
      if (CONFIG.RSVP_ENDPOINT) {
        await fetch(CONFIG.RSVP_ENDPOINT, {
          method: "POST",
          mode: "no-cors", // Apps Script web apps don't return CORS headers by default
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(payload),
        });
      } else {
        console.log("RSVP (no endpoint configured yet):", payload);
      }

      statusEl.textContent = "Thank you! Your RSVP has been received.";
      form.reset();
      document.querySelectorAll(".toggle-row").forEach((row) => {
        const first = row.querySelector(".toggle-btn");
        row.querySelectorAll(".toggle-btn").forEach((b) => b.classList.remove("active"));
        first.classList.add("active");
      });
      state.attendance = "Attending";
      state.partySize = "Individual";
    } catch (err) {
      statusEl.classList.add("error");
      statusEl.textContent = "Something went wrong. Please try again.";
      console.error(err);
    } finally {
      submitBtn.disabled = false;
    }
  });
}

/* ============================================================
   SCROLL REVEAL (subtle fade/slide for each section)
   ============================================================ */
function initScrollReveal() {
  const sections = document.querySelectorAll(".main-invite .screen");
  sections.forEach((s) => {
    s.style.opacity = "0";
    s.style.transform = "translateY(24px)";
    s.style.transition = "opacity 0.8s ease, transform 0.8s ease";
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = "1";
          entry.target.style.transform = "translateY(0)";
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  sections.forEach((s) => observer.observe(s));
}

/* ============================================================
   INIT
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  createPetals();
  initFlow();
  initCountdown();
  initRsvpForm();
  initScrollReveal();

  // lock scroll until envelope opened
  document.body.style.overflowY = "hidden";
});
