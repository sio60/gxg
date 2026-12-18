"use strict";
const $ = s => document.querySelector(s);
const all = s => Array.from(document.querySelectorAll(s));
const sections = all("main > section");
const nav = $("#nav");
const pages = all("#nav a");
const toggle = $("#mode");
const menu = $("#menuBtn");
const reel = $("#vampire");
const start = $(".reelStart");
function stopReel(){
  reel.pause();
  if(reel.currentTime) reel.currentTime=0;
  reel.controls=false;
  start.hidden=false;
}
reel.controls=false;
start.addEventListener("click", async () => {
  start.hidden=true;
  reel.controls=true;
  if(reel.ended) reel.currentTime=0;
  try { await reel.play(); }
  catch { if(!reel.error) stopReel(); }
});
reel.addEventListener("ended", () => {
  reel.controls=false;
  start.hidden=false;
});
reel.addEventListener("error", () => {
  start.hidden=true;
  reel.controls=true;
});
new IntersectionObserver(entries=>{
  if(entries[0].intersectionRatio < .15 && !reel.paused) stopReel();
},{threshold:[.15]}).observe(reel);
document.addEventListener("visibilitychange",()=>{if(document.hidden)reel.pause()});
$("#moreMail").addEventListener("click", () => {
  $("#details").showModal();
  $("#details").scrollTop = 0;
});
$("#copy").addEventListener("click", async e => {
  const btn = e.currentTarget;
  try {
    await navigator.clipboard.writeText($("#mail").innerText);
    btn.textContent = "복사했습니다";
  } catch {
    const range = document.createRange();
    range.selectNodeContents($("#mail"));
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    btn.textContent = "선택한 문안을 복사하세요";
  }
  setTimeout(() => btn.textContent = "메일 문안 복사 ↗",3000);
});

// The presentation and scrolling views share the same sections and navigation.
let present = false;
let current = 0;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function closeMenu(open = false) {
  nav.classList.toggle("open",open);
  menu.setAttribute("aria-expanded",String(open));
  menu.setAttribute("aria-label",open ? "목차 닫기" : "목차 열기");
  menu.querySelector("use").setAttribute("href",open ? "#close" : "#menu");
}
menu.addEventListener("click", () => closeMenu(!nav.classList.contains("open")));
document.addEventListener("click", e => {if (!e.target.closest("header")) closeMenu()});
function highlight(i) {
  if(sections[i].id!=="production" && (reel.currentTime || !reel.paused)) stopReel();
  current = i;
  pages.forEach((a,n) => {
    if (n === i) a.setAttribute("aria-current","location");
    else a.removeAttribute("aria-current");
  });
  sections.forEach((section,n) => section.classList.toggle("show",i === n));
  updateCounter();
}
function updateCounter() {
  const i = current;
  const digits = value => String(value).padStart(2,"0");
  $("#count").textContent = digits(i + 1) + " / " + digits(sections.length);
  $("#prev").disabled = i === 0;
  $("#next").disabled = i === sections.length-1;
}
function advance(direction) {
  go(current + direction);
}
function go(i, smooth = false) {
  if (!sections[i]) return;
  closeMenu();
  highlight(i);
  const target = present ? 0 : sections[i].getBoundingClientRect().top + scrollY - $("header").offsetHeight;
  window.scrollTo({top:Math.round(target),behavior:smooth && !present && !reduced.matches ? "smooth" : "instant"});
  history.replaceState(null,"","#"+sections[i].id);
}
all('a[href^="#"]').forEach(a => a.addEventListener("click", e => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  go(sections.findIndex(s => s.id === a.hash.slice(1)),true);
}));
function track() {
  if (present) return;
  const focus = Math.max($("header").offsetHeight + 10,innerHeight * .31);
  const i = scrollY + innerHeight >= document.documentElement.scrollHeight - 3 ? sections.length-1 :
    sections.reduce((n,s,j) => s.getBoundingClientRect().top <= focus ? j : n,0);
  if (i !== current) highlight(i);
}
window.addEventListener("scroll",track,{passive:true});
window.addEventListener("resize",track);
function setMode(on) {
  present = on;
  document.body.classList.toggle("present",on);
  toggle.setAttribute("aria-pressed",String(on));
  toggle.querySelector("span").textContent = on ? "발표 종료" : "발표 모드";
  $(".controls").hidden = !on;
  go(current);
}
toggle.addEventListener("click", () => setMode(!present));
$("#prev").addEventListener("click",() => advance(-1));
$("#next").addEventListener("click",() => advance(1));
document.addEventListener("keydown", e => {
  if ($("dialog[open]") || e.altKey || e.metaKey || e.ctrlKey) return;
  if (e.key === "Escape" && nav.classList.contains("open")) {closeMenu(); menu.focus(); return;}
  if (!present) return;
  if(document.fullscreenElement || (e.target===reel && !reel.paused)) return;
  switch (e.key) {
    case "Escape": setMode(false); break;
    case "ArrowRight": case "PageDown": advance(1); break;
    case "ArrowLeft": case "PageUp": advance(-1); break;
    case "Home": go(0); break;
    case "End": go(sections.length-1); break;
    default: return;
  }
  e.preventDefault();
});
highlight(0);
window.addEventListener("load",() => {
  const i = sections.findIndex(s => s.id === location.hash.slice(1));
  if (i >= 0) go(i); else track();
});

$("#openLog").addEventListener("click",() => $("#log").showModal());
$("#metrics").addEventListener("click",() => $("#results").showModal());
all("[data-close]").forEach(b => b.addEventListener("click",() => b.closest("dialog").close()));
all("dialog").forEach(d => d.addEventListener("click", e => {
  if (e.target!==d) return;
  const box = d.getBoundingClientRect();
  if (e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom) d.close();
}));
