(() => {
  "use strict";
  document.documentElement.classList.add("js");

  const TG_URL = "https://t.me/Alanilu";
  const DEADLINE = { y: 2026, m: 12, d: 6 }; // включительно, 23:59 по Москве
  const TZ = "Europe/Moscow";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.querySelectorAll("[data-tg]").forEach((a) => { a.href = TG_URL; });

  /* ---------- Дедлайн ---------- */
  const DAY = 86400000;
  const todayMSK = () => {
    const parts = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
    const get = (t) => Number(parts.find((p) => p.type === t).value);
    return Date.UTC(get("year"), get("month") - 1, get("day"));
  };
  const plural = (n, one, few, many) => {
    const a = n % 10, b = n % 100;
    if (a === 1 && b !== 11) return one;
    if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return few;
    return many;
  };
  const daysLeft = Math.round((Date.UTC(DEADLINE.y, DEADLINE.m - 1, DEADLINE.d) - todayMSK()) / DAY);
  const set = (sel, text) => document.querySelectorAll(sel).forEach((el) => { el.textContent = text; });

  if (daysLeft < 0) {
    set("[data-deadline]", "приём завершён");
    set("[data-deadline-strip]", "Приём откликов завершён");
    document.querySelectorAll("[data-tg]").forEach((a) => { a.removeAttribute("href"); a.setAttribute("aria-disabled", "true"); });
    document.querySelector("[data-dock]")?.remove();
  } else {
    const left = daysLeft === 0 ? "последний день" : `ещё ${daysLeft} ${plural(daysLeft, "день", "дня", "дней")}`;
    set("[data-deadline]", left);
    set("[data-dock-count]", left);
    set("[data-deadline-strip]", daysLeft === 0 ? "Сегодня последний день" : `Осталось ${daysLeft} ${plural(daysLeft, "день", "дня", "дней")}`);
  }

  /* ---------- Видео с бабочкой ---------- */
  const video = document.querySelector("[data-video]");
  if (video && !reduced) {
    // Chrome/Firefox/Edge: webm с настоящей прозрачностью. Safari не умеет альфу в webm — ему mp4 на чёрном с наложением screen.
    const ua = navigator.userAgent;
    const isSafari = /^((?!chrome|chromium|android|crios|fxios|edg).)*safari/i.test(ua);
    const alpha = !isSafari && video.canPlayType('video/webm; codecs="vp09.00.10.08"') !== "";
    video.src = alpha ? "img/butterfly.webm" : "img/butterfly.mp4";
    if (!alpha) video.classList.add("is-screen");
    const start = () => {
      video.preload = "auto";
      video.load();
      video.addEventListener("playing", () => video.parentElement.classList.add("is-playing"), { once: true });
      video.play().catch(() => {}); // если автозапуск запрещён — остаётся картинка
    };
    if (document.readyState === "complete") start(); else addEventListener("load", start, { once: true });

    // Эффект на стыке цикла: запускаем за 0,75 с до конца ролика, он длится 1,15 с и захватывает начало повтора
    const box = video.parentElement;
    const LEAD = 0.75;
    let fired = false;
    const tick = () => {
      const d = video.duration;
      if (d && !video.paused) {
        const t = video.currentTime;
        if (!fired && t >= d - LEAD) {
          fired = true;
          box.classList.remove("is-seam"); void box.offsetWidth; box.classList.add("is-seam");
        } else if (fired && t > 1 && t < d - LEAD) fired = false;
      }
      if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(tick); else requestAnimationFrame(tick);
    };
    video.addEventListener("playing", () => tick(), { once: true });
    box.addEventListener("animationend", (e) => { if (e.animationName === "seam-sheen") box.classList.remove("is-seam"); });
  }

  /* ---------- Лёгкий параллакс бабочки за курсором ---------- */
  const visual = document.querySelector("[data-parallax] .hero__butterfly");
  if (visual && !reduced && matchMedia("(pointer: fine)").matches) {
    let raf = 0, tx = 0, ty = 0;
    addEventListener("pointermove", (e) => {
      tx = (e.clientX / innerWidth - 0.5) * 18;
      ty = (e.clientY / innerHeight - 0.5) * 12;
      if (!raf) raf = requestAnimationFrame(() => { visual.style.setProperty("--px", `${tx}px`); visual.style.setProperty("--py", `${ty}px`); raf = 0; });
    }, { passive: true });
  }

  /* ---------- Свет фона переезжает от блока к блоку ---------- */
  // [розовое x, y, лавандовое x, y] в процентах экрана
  const GLOW = [
    [".hero", 78, 22, 12, 72],
    ["#tasks", 16, 34, 86, 80],
    ["#day", 72, 74, 18, 18],
    [".section--people", 86, 38, 10, 86],
    ["#terms", 76, 30, 22, 82],
    ["#apply", 22, 72, 86, 22],
  ];
  const rose = document.querySelector(".glow--rose");
  const lav = document.querySelector(".glow--lav");
  if (rose && lav && "IntersectionObserver" in window) {
    const set = ([, rx, ry, lx, ly]) => {
      rose.style.setProperty("--x", rx); rose.style.setProperty("--y", ry);
      lav.style.setProperty("--x", lx); lav.style.setProperty("--y", ly);
    };
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const g = GLOW.find(([sel]) => e.target.matches(sel));
      if (g) set(g);
    }), { rootMargin: "-45% 0px -45% 0px" }); // срабатывает, когда блок в середине экрана
    GLOW.forEach(([sel]) => { const el = document.querySelector(sel); if (el) io.observe(el); });
  }

  /* ---------- Липкая кнопка ---------- */
  const dock = document.querySelector("[data-dock]");
  const hero = document.querySelector(".hero");
  const apply = document.querySelector("#apply");
  if (dock && hero && "IntersectionObserver" in window) {
    let heroIn = true, applyIn = false;
    const upd = () => dock.classList.toggle("is-shown", !heroIn && !applyIn);
    new IntersectionObserver(([e]) => { heroIn = e.isIntersecting; upd(); }, { threshold: 0.02 }).observe(hero);
    if (apply) new IntersectionObserver(([e]) => { applyIn = e.isIntersecting; upd(); }, { threshold: 0.1 }).observe(apply);
  }

  /* ---------- Появление при скролле ---------- */
  if ("IntersectionObserver" in window && !reduced) {
    const els = document.querySelectorAll(".head, .task, .band, .drop, .person, .terms, .apply__text, .apply__card, .foot__tile");
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-in");
      io.unobserve(e.target);
    }), { rootMargin: "0px 0px -6% 0px" });
    els.forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight) return;
      const i = [...el.parentElement.children].indexOf(el);
      el.style.transitionDelay = `${Math.min(i, 3) * 90}ms`;
      el.classList.add("reveal");
      io.observe(el);
    });
  }
})();
