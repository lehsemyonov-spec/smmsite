(() => {
  "use strict";
  document.documentElement.classList.add("js");

  /* ---------- Настройки ---------- */
  const TG_URL = "https://t.me/Alenilu"; // ник для откликов — сверить с заказчиком
  const DEADLINE = { y: 2026, m: 12, d: 6 }; // включительно, 23:59 по Москве
  const TZ = "Europe/Moscow";

  document.querySelectorAll("[data-tg]").forEach((a) => { a.href = TG_URL; });

  /* ---------- Даты ---------- */
  const todayParts = () => {
    const parts = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
    const get = (t) => Number(parts.find((p) => p.type === t).value);
    return { y: get("year"), m: get("month"), d: get("day") };
  };
  const toUTC = ({ y, m, d }) => Date.UTC(y, m - 1, d, 12);
  const DAY = 86400000;

  const plural = (n, one, few, many) => {
    const a = n % 10, b = n % 100;
    if (a === 1 && b !== 11) return one;
    if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return few;
    return many;
  };

  /* ---------- Дедлайн ---------- */
  const daysLeft = Math.round((toUTC(DEADLINE) - toUTC(todayParts())) / DAY); // 0 — сегодня последний день
  const deadlineEl = document.querySelector("[data-deadline]");
  const dockCount = document.querySelector("[data-dock-count]");
  if (daysLeft < 0) {
    document.querySelectorAll("[data-tg]").forEach((a) => { a.removeAttribute("href"); a.setAttribute("aria-disabled", "true"); a.textContent = "Приём откликов завершён"; });
    if (deadlineEl) deadlineEl.textContent = " · приём завершён";
  } else {
    const txt = daysLeft === 0 ? "последний день" : `ещё ${daysLeft} ${plural(daysLeft, "день", "дня", "дней")}`;
    if (deadlineEl) deadlineEl.textContent = ` · ${txt}`;
    if (dockCount) dockCount.textContent = txt;
  }

  /* ---------- Липкая кнопка ---------- */
  const dock = document.querySelector("[data-dock]");
  const hero = document.querySelector(".hero");
  const apply = document.querySelector("#apply");
  if (dock && hero && "IntersectionObserver" in window) {
    let heroVisible = true, applyVisible = false;
    const upd = () => dock.classList.toggle("is-shown", !heroVisible && !applyVisible && !dock.hasAttribute("aria-disabled"));
    new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; upd(); }, { threshold: 0.05 }).observe(hero);
    if (apply) new IntersectionObserver(([e]) => { applyVisible = e.isIntersecting; upd(); }, { threshold: 0.15 }).observe(apply);
  }

  /* ---------- Появление при скролле ---------- */
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const els = document.querySelectorAll(".sec-head, .zone__list, .day__table, .omens__list, .terms__list, .apply__text, .final-leaf");
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight) return; // уже на экране — не прячем
      el.classList.add("reveal");
      io.observe(el);
    });
  }
})();
