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
      el("h3", "card-title", m.name),
      el("p", "card-meta", m.country + " · " + m.target),
      el("p", "card-text", m.summary)
    );
    if (m.link) {
      const a = el("a", "card-link", "Read more");
      a.href = m.link;
      a.target = "_blank";
      a.rel = "noopener";
      a.setAttribute("aria-label", "Read more about " + m.name);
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
        const mark = el("h2", "tl-decade");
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
  const F = window.Filters;
  const missions = F.sortByDate(window.MISSIONS || []);
  const bounds = F.yearBounds(missions);

  // no data file or an empty list: say so instead of a page with broken filters
  if (!bounds) {
    document.querySelector(".filters").style.display = "none";
    root.append(el("p", "empty", "No missions to show. Check that data/missions.js is there and not empty."));
    return;
  }

  const minYear = bounds.min;
  const maxYear = bounds.max;

  // empty set means "all types"
  let state = F.emptyState(bounds);

  function update() {
    const list = F.apply(missions, state);
    render(list);
    if (list.length === 0) {
      root.append(el("p", "empty", "Nothing matches these filters. Try a wider range of years or fewer types."));
    }
    countBox.textContent = list.length === missions.length
      ? missions.length + " missions"
      : list.length + " of " + missions.length + " missions";
    resetBtn.hidden = !F.isFiltered(state, bounds);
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

  function showYears() {
    const span = maxYear - minYear || 1;
    fill.style.left = ((state.from - minYear) / span) * 100 + "%";
    fill.style.right = ((maxYear - state.to) / span) * 100 + "%";
    yearOut.textContent = state.from + " - " + state.to;
  }

  // put the state back into the inputs
  function syncInputs() {
    fromInput.value = state.from;
    toInput.value = state.to;
    // if both handles are at the right end, keep the left one on top so it can move back
    fromInput.style.zIndex = state.from === maxYear ? 2 : "";
    search.value = state.query;
  }

  // handles can meet but not cross
  fromInput.addEventListener("input", () => {
    state.from = Math.min(Number(fromInput.value), state.to);
    syncInputs();
    update();
  });
  toInput.addEventListener("input", () => {
    state.to = Math.max(Number(toInput.value), state.from);
    syncInputs();
    update();
  });

  const countBox = document.getElementById("count");
  const search = document.getElementById("search");
  search.addEventListener("input", () => {
    state.query = search.value;
    update();
  });

  const resetBtn = document.getElementById("reset");
  resetBtn.addEventListener("click", () => {
    state = F.emptyState(bounds);
    syncInputs();
    update();
  });

  const chipsBox = document.getElementById("type-chips");
  const types = F.typesOf(missions);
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
    const hash = F.toHash(state, bounds);
    if (hash === location.hash.slice(1)) return;
    history.replaceState(null, "", hash ? "#" + hash : location.pathname + location.search);
  }

  function readHash() {
    state = F.fromHash(location.hash, types, bounds);
    syncInputs();
  }

  window.addEventListener("hashchange", () => {
    readHash();
    update();
  });

  readHash();
  update();
})();
