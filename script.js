"use strict";

function initializeTechnologyStrip() {
  const band = document.querySelector(".stack-band");
  const track = band.querySelector(".stack-track");
  const toggle = band.querySelector(".stack-toggle");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function updateMotion() {
    band.classList.toggle("is-animated", !reducedMotion.matches);
    toggle.hidden = reducedMotion.matches;
    track.classList.remove("is-paused");
    toggle.setAttribute("aria-label", "Pause technologies animation");
    toggle.title = "Pause technologies animation";
    toggle.querySelector("use").setAttribute("href", "#i-pause");
  }

  toggle.addEventListener("click", () => {
    const paused = track.classList.toggle("is-paused");
    const label = paused ? "Play technologies animation" : "Pause technologies animation";
    toggle.setAttribute("aria-label", label);
    toggle.title = label;
    toggle.querySelector("use").setAttribute("href", paused ? "#i-play" : "#i-pause");
  });
  reducedMotion.addEventListener("change", updateMotion);
  updateMotion();
}

function initializeWorkflow() {
  const flow = document.getElementById("process");
  const toggle = flow?.querySelector(".flow-toggle");
  if (!toggle) return;

  const icon = toggle.querySelector("use");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let play = !reducedMotion.matches;
  let inView = true;

  function updatePlayback() {
    flow.classList.toggle("is-moving", play && inView && !document.hidden);
    const label = play ? "Pause animation" : "Play animation";
    toggle.setAttribute("aria-label", label);
    toggle.title = label;
    icon.setAttribute("href", play ? "#i-pause" : "#i-play");
  }

  toggle.addEventListener("click", () => {
    play = !play;
    updatePlayback();
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      inView = entries[entries.length - 1].isIntersecting;
      updatePlayback();
    });
    observer.observe(flow);
  }

  reducedMotion.addEventListener("change", () => {
    play = !reducedMotion.matches;
    updatePlayback();
  });
  document.addEventListener("visibilitychange", updatePlayback);
  updatePlayback();
  toggle.hidden = false;
}

function initializeEmailCopy() {
  const button = document.getElementById("copy-email");
  const address = document.getElementById("email-address");
  const status = document.getElementById("copy-status");
  let clearMessage;
  button.hidden = false;

  button.addEventListener("click", async () => {
    let copied = false;
    try {
      await navigator.clipboard.writeText(address.textContent.trim());
      copied = true;
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(address);
      selection.removeAllRanges();
      selection.addRange(range);
      try {
        copied = document.execCommand("copy");
      } catch {
        // The selected address can still be copied with the browser's own command.
      }
      if (copied) selection.removeAllRanges();
    }
    status.textContent = copied ? "Email address copied." : "Address selected. Use your browser’s Copy command.";
    button.querySelector("use").setAttribute("href", copied ? "#i-check" : "#i-copy");
    window.clearTimeout(clearMessage);
    clearMessage = window.setTimeout(() => {
      status.textContent = "";
      button.querySelector("use").setAttribute("href", "#i-copy");
    }, 5500);
  });
}

function highlightNavigation() {
  if (!("IntersectionObserver" in window)) return;
  const links = Array.from(document.querySelectorAll(".primary-nav a"));
  const visible = new Set();
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target.id);
      else visible.delete(entry.target.id);
    }
    const active = links.find(link => visible.has(link.hash.slice(1)));
    for (const link of links) {
      if (link === active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }, { rootMargin: "-12% 0px -58% 0px" });
  links.forEach(link => observer.observe(document.getElementById(link.hash.slice(1))));
}

initializeTechnologyStrip();
initializeWorkflow();
initializeEmailCopy();
highlightNavigation();

// File URLs open the local PDF in the browser's viewer. HTTP supports a direct download.
if (location.protocol === "file:") {
  const cvLink = document.querySelector(".cv-link");
  cvLink.removeAttribute("download");
  cvLink.setAttribute("aria-label", "Open CV (PDF)");
  cvLink.querySelector(".cv-verb").textContent = "Open ";
}
