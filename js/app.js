(function () {
  const root = document.getElementById("timeline");

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }

  function card(m) {
    const box = el("div", "card");
    const date = el("time", "card-date", m.date);
    date.dateTime = m.date;
    box.append(
      date,
      el("h2", "card-title", m.name),
      el("p", "card-meta", m.country + " · " + m.target),
      el("p", "card-text", m.summary)
    );
    return box;
  }

  function render(missions) {
    root.innerHTML = "";
    missions.forEach((m, i) => {
      const item = el("article", "tl-item " + (i % 2 ? "right" : "left"));
      item.append(el("span", "tl-dot"), card(m));
      root.append(item);
    });
  }

  // data comes from data/missions.js, fetch() does not work when the page is opened as a file
  const missions = (window.MISSIONS || []).slice().sort((a, b) => a.date.localeCompare(b.date));
  render(missions);
})();
