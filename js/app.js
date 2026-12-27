(function () {
  const root = document.getElementById("timeline");

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }

  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  // "1957-10-04" -> "4 Oct 1957", no Date() so there is no timezone shift
  function niceDate(iso) {
    const [y, m, d] = iso.split("-");
    return Number(d) + " " + MONTHS[Number(m) - 1] + " " + y;
  }

  function card(m) {
    const box = el("div", "card");
    const date = el("time", "card-date", niceDate(m.date));
    date.dateTime = m.date;
    const badge = el("span", "badge", m.type);
    badge.dataset.type = m.type;
    const head = el("div", "card-head");
    head.append(date, badge);

    box.append(
      head,
      el("h2", "card-title", m.name),
      el("p", "card-meta", m.country + " · " + m.target),
      el("p", "card-text", m.summary)
    );
    if (m.link) {
      const a = el("a", "card-link", "Read more");
      a.href = m.link;
      a.target = "_blank";
      a.rel = "noopener";
      box.append(a);
    }
    return box;
  }

  // without IntersectionObserver the cards are just visible from the start
  const observer = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("shown");
          observer.unobserve(e.target);
        }
      }, { rootMargin: "0px 0px -40px 0px" })
    : null;
  if (observer) root.classList.add("reveal");

  function render(missions) {
    if (observer) observer.disconnect();
    root.innerHTML = "";
    let decade = null;
    missions.forEach((m, i) => {
      const d = Math.floor(Number(m.date.slice(0, 4)) / 10) * 10;
      if (d !== decade) {
        decade = d;
        const mark = el("div", "tl-decade");
        mark.append(el("span", "", d + "s"));
        root.append(mark);
      }
      const item = el("article", "tl-item " + (i % 2 ? "right" : "left"));
      item.append(el("span", "tl-dot"), card(m));
      root.append(item);
      if (observer) observer.observe(item);
    });
  }

  // move the glare on the card under the mouse
  root.addEventListener("pointermove", (e) => {
    const box = e.target.closest(".card");
    if (!box) return;
    const r = box.getBoundingClientRect();
    box.style.setProperty("--mx", e.clientX - r.left + "px");
    box.style.setProperty("--my", e.clientY - r.top + "px");
  });

  // data comes from data/missions.js, fetch() does not work when the page is opened as a file
  const missions = (window.MISSIONS || []).slice().sort((a, b) => a.date.localeCompare(b.date));

  const yearOf = (m) => Number(m.date.slice(0, 4));
  const minYear = Math.min(...missions.map(yearOf));
  const maxYear = Math.max(...missions.map(yearOf));

  // empty set means "all types"
  const state = { types: new Set(), from: minYear, to: maxYear, query: "" };

  function matches(m, q) {
    if (!q) return true;
    const text = [m.name, m.target, m.country, m.type, m.summary].join(" ").toLowerCase();
    return text.includes(q);
  }

  function update() {
    const q = state.query.trim().toLowerCase();
    const list = missions.filter((m) => {
      const y = yearOf(m);
      if (y < state.from || y > state.to) return false;
      if (state.types.size > 0 && !state.types.has(m.type)) return false;
      return matches(m, q);
    });
    render(list);
    if (list.length === 0) {
      root.append(el("p", "empty", "Nothing matches these filters. Try a wider range of years or fewer types."));
    }
    countBox.textContent = list.length === missions.length
      ? missions.length + " missions"
      : list.length + " of " + missions.length + " missions";
    resetBtn.hidden = !isFiltered();
    writeHash();
    for (const chip of chipsBox.children) {
      chip.setAttribute("aria-pressed", state.types.has(chip.dataset.type) ? "true" : "false");
    }
    showYears();
  }

  const fromInput = document.getElementById("year-from");
  const toInput = document.getElementById("year-to");
  const fill = document.querySelector(".range-fill");
  const yearOut = document.getElementById("year-out");

  for (const input of [fromInput, toInput]) {
    input.min = minYear;
    input.max = maxYear;
    input.step = 1;
  }
  fromInput.value = state.from;
  toInput.value = state.to;

  function showYears() {
    const span = maxYear - minYear || 1;
    fill.style.left = ((state.from - minYear) / span) * 100 + "%";
    fill.style.right = ((maxYear - state.to) / span) * 100 + "%";
    yearOut.textContent = state.from + " - " + state.to;
  }

  // handles can meet but not cross
  fromInput.addEventListener("input", () => {
    state.from = Math.min(Number(fromInput.value), state.to);
    fromInput.value = state.from;
    // if both handles are at the right end, keep the left one on top so it can move back
    fromInput.style.zIndex = state.from === maxYear ? 2 : "";
    update();
  });
  toInput.addEventListener("input", () => {
    state.to = Math.max(Number(toInput.value), state.from);
    toInput.value = state.to;
    update();
  });

  const countBox = document.getElementById("count");
  const search = document.getElementById("search");
  search.addEventListener("input", () => {
    state.query = search.value;
    update();
  });

  function isFiltered() {
    return state.types.size > 0 || state.from !== minYear || state.to !== maxYear || state.query.trim() !== "";
  }

  const resetBtn = document.getElementById("reset");
  resetBtn.addEventListener("click", () => {
    state.types.clear();
    state.from = minYear;
    state.to = maxYear;
    state.query = "";
    fromInput.value = minYear;
    toInput.value = maxYear;
    fromInput.style.zIndex = "";
    search.value = "";
    update();
  });

  const chipsBox = document.getElementById("type-chips");
  const ORDER = ["crewed", "station", "satellite", "telescope", "flyby", "orbiter", "lander", "rover", "sample return", "impactor"];
  const types = [...new Set(missions.map((m) => m.type))].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
  for (const t of types) {
    const chip = el("button", "chip", t);
    chip.type = "button";
    chip.dataset.type = t;
    chip.addEventListener("click", () => {
      if (state.types.has(t)) state.types.delete(t);
      else state.types.add(t);
      update();
    });
    chipsBox.append(chip);
  }

  // filters live in the hash, like #type=rover,lander&from=1990&q=mars
  // so a filtered view can be bookmarked or sent to someone
  function writeHash() {
    const p = new URLSearchParams();
    if (state.types.size) p.set("type", [...state.types].join(","));
    if (state.from !== minYear) p.set("from", state.from);
    if (state.to !== maxYear) p.set("to", state.to);
    if (state.query.trim()) p.set("q", state.query.trim());
    const hash = p.toString().replace(/%2C/g, ",");
    if (hash === location.hash.slice(1)) return;
    history.replaceState(null, "", hash ? "#" + hash : location.pathname + location.search);
  }

  function readHash() {
    const p = new URLSearchParams(location.hash.slice(1));
    const year = (v, def) => {
      const n = parseInt(v, 10);
      return Number.isFinite(n) ? Math.min(maxYear, Math.max(minYear, n)) : def;
    };
    state.types = new Set((p.get("type") || "").split(",").filter((t) => types.includes(t)));
    state.from = year(p.get("from"), minYear);
    state.to = year(p.get("to"), maxYear);
    if (state.from > state.to) [state.from, state.to] = [state.to, state.from];
    state.query = p.get("q") || "";
    fromInput.value = state.from;
    toInput.value = state.to;
    fromInput.style.zIndex = state.from === maxYear ? 2 : "";
    search.value = state.query;
  }

  window.addEventListener("hashchange", () => {
    readHash();
    update();
  });

  readHash();
  update();
})();
