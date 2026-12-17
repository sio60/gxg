"use strict";
const $ = s => document.querySelector(s);
const all = s => Array.from(document.querySelectorAll(s));
const sections = all("main > section");
const nav = $("#nav");
const pages = all("#nav a");
const toggle = $("#mode");
const menu = $("#menuBtn");
const channels = [
  ["REELS  /  15 SEC", "어제도 왔잖아요.\n기억 안 나요?", "우선 운영 01", "단장의 질문을 릴스에서 먼저 던집니다", "단장이 초대장을 내미는 순간에 영상을 멈춥니다. 스토리 투표로 ‘표를 받는다’와 ‘그냥 돌아선다’ 중 하나를 고르게 합니다.", "다음 날 선택이 갈린 이유를 소개하고, 스토리 링크에서 각자의 결말을 보도록 안내합니다.", "주 2회 발행 · 투표 참여 수와 링크 방문자의 첫 선택률"],
  ["SHORTS  /  EP. 01", "이 표를 받으면\n어제를 잊는다", "우선 운영 02", "첫 장면을 다시 보고 싶게 만듭니다", "도입부에 주인공의 이름이 적힌 낡은 표를 잠깐 보여줍니다. 단장이 처음 만난 관객의 이름을 아는 순간 1화를 끝냅니다.", "다음 쇼츠에서 표의 비밀 하나를 풀고, 단장의 다른 대답은 채널 프로필의 체험 링크에서 확인하도록 안내합니다.", "주 1회 연재 · 영상 완주율과 다음 화 직접 시작률"],
  ["POV  /  TEST", "눈을 마주치면\n한 가지를 잊는다", "반응 실험", "어떤 첫 2초에 시선이 멈출까요?", "하나는 단장의 두 눈을 클로즈업하고, 다른 하나는 사라지는 초대장으로 시작합니다. 이후 장면과 질문, 길이는 똑같이 맞춥니다.", "같은 요일과 시간대에 번갈아 올려 반응을 비교합니다. 댓글에 나온 추측 하나를 다음 영상의 첫 대사로 씁니다.", "도입 2종 비교 · 초반 시청 유지와 결말을 추측한 댓글 수"],
  ["CHARACTER FILE", "단장은 왜 늘\n장갑을 낄까?", "팬덤 운영", "설정 한 줄을 팬들의 질문으로 이어갑니다", "정면과 측면 일러스트에 ‘단장은 맨손으로 표를 건네지 않는다’는 규칙을 붙입니다. 이유를 추리할 수 있는 단서를 답글로 공개합니다.", "질문이 반복되면 짧은 외전으로 제작합니다. 팬 창작물을 다시 소개할 때는 먼저 허락을 받고 원작자를 표시합니다.", "주 1회 설정 공개 · 인용 수와 반복되는 질문 주제"],
  ["RESEARCH", "사람들이 궁금해한\n단장의 비밀은?", "커뮤니티 조사", "사람들이 이탈하는 장면을 찾습니다", "장르별 갤러리에서 공개된 작품 후기를 읽고 작화, 전개, 대화의 어색함에 관한 의견을 분류합니다. 개인 식별 정보는 수집하지 않습니다.", "외부 홍보를 허용하는 곳에서만 소속과 테스트 목적을 밝히고 의견을 받습니다. 금지된 곳은 공개 후기 조사만 진행합니다.", "주 1회 정리 · 반복된 불편과 다음 제작에 반영한 항목"]
];
function channel(i) {
  const [format, hook, type, title, ...text] = channels[i];
  $("#format").textContent = format;
  $("#hook").textContent = hook;
  $("#channelText").replaceChildren(...[type, title, ...text].map((t, j) => {
    const el = document.createElement(j === 0 ? "small" : j === 1 ? "h3" : "p");
    el.textContent = t;
    return el;
  }));
}
function group(key, update) {
  const buttons = all("[data-" + key + "]");
  buttons.forEach((btn, i) => btn.addEventListener("click", () => {
    buttons.forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
    update(i);
  }));
}
group("channel",channel);
channel(0);
group("step", i => all(".step").forEach((step, j) => step.hidden = j !== i));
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

// The presentation and scrolling views share the same sections and tab states.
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
  current = i;
  pages.forEach((a,n) => {
    if (n === i) a.setAttribute("aria-current","location");
    else a.removeAttribute("aria-current");
  });
  sections.forEach((section,n) => section.classList.toggle("show",i === n));
  $("#count").textContent = "0" + (i+1) + " / 0" + sections.length;
  $("#prev").disabled = i === 0;
  $("#next").disabled = i === sections.length-1;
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
$("#prev").addEventListener("click",() => go(current-1));
$("#next").addEventListener("click",() => go(current+1));
document.addEventListener("keydown", e => {
  if ($("dialog[open]") || e.altKey || e.metaKey || e.ctrlKey) return;
  if (e.key === "Escape" && nav.classList.contains("open")) {closeMenu(); menu.focus(); return;}
  if (!present) return;
  switch (e.key) {
    case "Escape": setMode(false); break;
    case "ArrowRight": case "PageDown": go(current+1); break;
    case "ArrowLeft": case "PageUp": go(current-1); break;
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

$("#metrics").addEventListener("click",() => $("#results").showModal());
all("[data-close]").forEach(b => b.addEventListener("click",() => b.closest("dialog").close()));
all("dialog").forEach(d => d.addEventListener("click", e => {
  if (e.target!==d) return;
  const box = d.getBoundingClientRect();
  if (e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom) d.close();
}));
