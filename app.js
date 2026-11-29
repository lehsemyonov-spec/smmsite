(() => {
  "use strict";
  document.documentElement.classList.add("js");

  /* ---------- Настройки ---------- */
  const TG_URL = "https://t.me/Alenilu"; // ник для откликов — сверить с заказчиком
  const DEADLINE = { y: 2026, m: 12, d: 6 }; // включительно, 23:59 по Москве
  const TZ = "Europe/Moscow";

  // Примеры идей постов (демонстрационные). Последняя всегда — для дня дедлайна.
  const IDEAS = [
    "Пост-разбор «Почему мы откладываем важное» и вопрос к подписчикам в конце.",
    "Карусель: пять признаков, что ты живёшь чужими ожиданиями.",
    "Сторис-опрос: какая карта таро описывает твой понедельник?",
    "Короткий ролик: 30 секунд о дыхании, которое снимает тревогу.",
    "Пост-история: клиентка, которая перестала извиняться за свои желания.",
    "Карточки: как провести неделю убывающей луны — отпустить, закончить, разобрать.",
    "Подборка отзывов недели и ответы на вопросы из комментариев.",
  ];
  const LAST_IDEA = "Пришли 3–5 работ — и, возможно, завтрашний пост напишешь ты.";

  document.querySelectorAll("[data-tg]").forEach((a) => { a.href = TG_URL; });

  /* ---------- Даты ---------- */
  const MONTHS = ["январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"];
  const MONTHS_GEN = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
  const WEEKDAYS = ["воскресенье", "понедельник", "вторник", "среда", "четверг", "пятница", "суббота"];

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

  /* ---------- Луна ---------- */
  const SYNODIC = 29.530588853;
  const NEW_MOON_REF = Date.UTC(2000, 0, 6, 18, 14);
  const moonAge = (t) => (((t - NEW_MOON_REF) / DAY) % SYNODIC + SYNODIC) % SYNODIC;
  const moonName = (age) => {
    const names = ["новолуние", "растущий серп", "луна в первой четверти", "растущая луна", "полнолуние", "убывающая луна", "луна в последней четверти", "убывающий серп"];
    return names[Math.floor(((age / SYNODIC) * 8 + 0.5) % 8)];
  };
  const moonSVG = (age) => {
    const p = age / SYNODIC, r = 9;
    const k = Math.cos(2 * Math.PI * p);
    const rx = (r * Math.abs(k)).toFixed(2);
    const sweep = k > 0 ? 0 : 1;
    const flip = p > 0.5 ? ' transform="scale(-1 1)"' : "";
    return `<svg viewBox="-10 -10 20 20" aria-hidden="true"><circle r="${r}" class="moon-dark"/><path${flip} class="moon-lit" d="M0,-${r} A${r} ${r} 0 0 1 0 ${r} A${rx} ${r} 0 0 ${sweep} 0 -${r}Z"/></svg>`;
  };

  /* ---------- Листки ---------- */
  const leavesEl = document.querySelector("[data-leaves]");
  const hintEl = document.querySelector("[data-hint]");
  const today = todayParts();
  const t0 = toUTC(today);
  const tEnd = toUTC(DEADLINE);
  const daysLeft = Math.round((tEnd - t0) / DAY); // 0 — сегодня последний день

  const tearIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16"/><path d="M4 7l3 3 3-3 3 3 3-3 3 3 1-1"/><path d="M8 14l4 4 4-4"/></svg>';

  const leafHTML = (t, i, total) => {
    const dt = new Date(t);
    const d = dt.getUTCDate(), m = dt.getUTCMonth(), y = dt.getUTCFullYear(), wd = dt.getUTCDay();
    const left = Math.round((tEnd - t) / DAY);
    const isLast = left === 0;
    const age = moonAge(t);
    const idea = isLast ? LAST_IDEA : IDEAS[i % IDEAS.length];
    const count = isLast
      ? "Последний день приёма откликов"
      : `До конца приёма откликов — ${left} ${plural(left, "день", "дня", "дней")}`;
    const cls = ["leaf", isLast ? "leaf--last" : "", wd === 0 ? "leaf--sunday" : ""].join(" ").trim();
    const nextDate = new Date(t + DAY);
    const tearLabel = `Оторвать листок — ${nextDate.getUTCDate()} ${MONTHS_GEN[nextDate.getUTCMonth()]}`;
    return `<article class="${cls}" aria-label="${d} ${MONTHS_GEN[m]}, ${WEEKDAYS[wd]}">
      <div class="leaf__perf" aria-hidden="true"></div>
      <header class="leaf__month">${MONTHS[m]} · ${y}</header>
      <div class="leaf__day">${d}</div>
      <div class="leaf__weekday">${WEEKDAYS[wd]}</div>
      <div class="leaf__meta">
        <span class="leaf__moon">${moonSVG(age)}<span>${moonName(age)[0].toUpperCase() + moonName(age).slice(1)}</span></span>
        <span>${i === 0 ? "сегодня" : ""}</span>
      </div>
      <p class="leaf__count">${count}</p>
      <div class="leaf__idea">
        <span class="leaf__label">${isLast ? "Идея на этот день" : "Пример идеи на день"}</span>
        <p>${idea}</p>
      </div>
      ${isLast ? "" : `<button class="leaf__tear" type="button">${tearIcon}<span>${tearLabel}</span></button>`}
    </article>`;
  };

  if (leavesEl) {
    if (daysLeft < 0) {
      leavesEl.innerHTML = `<article class="leaf leaf--last is-top">
        <div class="leaf__perf" aria-hidden="true"></div>
        <header class="leaf__month">Декабрь · 2026</header>
        <div class="leaf__day">6</div>
        <div class="leaf__weekday">воскресенье</div>
        <p class="leaf__count">Приём откликов завершён</p>
        <div class="leaf__idea"><p>Спасибо всем, кто откликнулся. Следи за проектом — мы ещё будем искать людей в команду.</p></div>
      </article>`;
      document.querySelectorAll("[data-tg]").forEach((a) => { a.removeAttribute("href"); a.setAttribute("aria-disabled", "true"); a.textContent = "Приём откликов завершён"; });
      if (hintEl) hintEl.hidden = true;
    } else {
      const total = daysLeft + 1;
      leavesEl.innerHTML = Array.from({ length: total }, (_, i) => leafHTML(t0 + i * DAY, i, total)).join("");
      const leaves = [...leavesEl.children];
      let idx = 0;
      const sync = () => leaves.forEach((el, i) => {
        el.classList.toggle("is-top", i === idx);
        el.classList.toggle("is-next", i === idx + 1);
        el.inert = i !== idx;
      });
      sync();

      leavesEl.addEventListener("click", (e) => {
        const btn = e.target.closest(".leaf__tear");
        if (!btn || idx >= leaves.length - 1) return;
        const leaf = leaves[idx];
        leaf.classList.add("is-tearing");
        idx += 1;
        leaves[idx].classList.add("is-top");
        leaves[idx].inert = false;
        if (leaves[idx + 1]) leaves[idx + 1].classList.add("is-next");
        const done = () => { leaf.classList.remove("is-tearing", "is-top"); leaf.style.visibility = "hidden"; sync(); };
        leaf.addEventListener("animationend", done, { once: true });
        setTimeout(done, 1200);
        const nextBtn = leaves[idx].querySelector(".leaf__tear");
        if (!nextBtn) leaves[idx].setAttribute("tabindex", "-1");
        (nextBtn || leaves[idx]).focus({ preventScroll: true });
      });

      const dockCount = document.querySelector("[data-dock-count]");
      if (dockCount) dockCount.textContent = daysLeft === 0 ? "последний день" : `ещё ${daysLeft} ${plural(daysLeft, "день", "дня", "дней")}`;
    }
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
