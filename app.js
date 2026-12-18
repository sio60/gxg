"use strict";
{
  const $ = s => document.querySelector(s);
  const slides = Array.from(document.querySelectorAll(".slide"));
  const total = slides.length;
  const deck = $("#deck");
  const reels = Array.from(document.querySelectorAll(".reel"));

  // 각 슬라이드를 축소용 틀로 감싸고 쪽수를 붙인다.
  const frames = slides.map((slide, i) => {
    const frame = document.createElement("div");
    frame.className = "frame";
    slide.before(frame);
    frame.append(slide);
    if (i > 0) {
      const num = document.createElement("p");
      num.className = "num";
      num.textContent = (i + 1) + " / " + total;
      slide.append(num);
    }
    return frame;
  });

  let current = 0;

  // 1600×900 슬라이드를 하단 막대 위 공간에 맞춰 축소한다.
  function fit() {
    const pad = innerWidth < 600 ? 12 : 32;
    const s = Math.min((deck.clientWidth - pad * 2) / 1600, (deck.clientHeight - pad * 2) / 900);
    document.documentElement.style.setProperty("--s", Math.max(s, 0.1).toFixed(4));
  }

  function stopVideo(reel) {
    const video = reel.querySelector("video");
    video.pause();
    video.currentTime = 0;
    video.controls = false;
    reel.classList.remove("playing");
  }

  function show(i) {
    current = Math.max(0, Math.min(total - 1, i));
    frames.forEach((f, n) => f.classList.toggle("on", n === current));
    $("#count").textContent = (current + 1) + " / " + total;
    $("#prev").disabled = current === 0;
    $("#next").disabled = current === total - 1;
    reels.forEach(r => { if (!frames[current].contains(r)) stopVideo(r); });
    history.replaceState(null, "", "#" + (current + 1));
  }

  $("#prev").addEventListener("click", () => show(current - 1));
  $("#next").addEventListener("click", () => show(current + 1));

  document.addEventListener("keydown", e => {
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.target.tagName === "VIDEO" && !e.target.paused && e.key === " ") return;
    switch (e.key) {
      case "ArrowRight": case "ArrowDown": case "PageDown": case " ": show(current + 1); break;
      case "ArrowLeft": case "ArrowUp": case "PageUp": show(current - 1); break;
      case "Home": show(0); break;
      case "End": show(total - 1); break;
      default: return;
    }
    e.preventDefault();
  });

  reels.forEach(reel => {
    const video = reel.querySelector("video");
    reel.querySelector(".play").addEventListener("click", () => {
      reel.classList.add("playing");
      video.controls = true;
      video.play().catch(() => stopVideo(reel));
    });
    video.addEventListener("ended", () => stopVideo(reel));
  });

  addEventListener("resize", fit);
  addEventListener("hashchange", () => {
    const n = parseInt(location.hash.slice(1), 10);
    if (n >= 1 && n <= total && n - 1 !== current) show(n - 1);
  });

  fit();
  const start = parseInt(location.hash.slice(1), 10);
  show(start >= 1 && start <= total ? start - 1 : 0);
}
