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

  function render(missions) {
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
    });
  }

  // data comes from data/missions.js, fetch() does not work when the page is opened as a file
  const missions = (window.MISSIONS || []).slice().sort((a, b) => a.date.localeCompare(b.date));

  // empty set means "all types"
  const state = { types: new Set() };

  function update() {
    const list = missions.filter((m) => state.types.size === 0 || state.types.has(m.type));
    render(list);
    for (const chip of chipsBox.children) {
      chip.setAttribute("aria-pressed", state.types.has(chip.dataset.type) ? "true" : "false");
    }
  }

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

  update();
})();
