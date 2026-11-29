(() => {
  "use strict";
  document.documentElement.classList.add("js");

  const TG_URL = "https://t.me/Alenilu";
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
    const start = () => {
      video.preload = "auto";
      video.load();
      video.addEventListener("playing", () => video.parentElement.classList.add("is-playing"), { once: true });
      video.play().catch(() => {}); // если автозапуск запрещён — остаётся картинка
    };
    if (document.readyState === "complete") start(); else addEventListener("load", start, { once: true });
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
