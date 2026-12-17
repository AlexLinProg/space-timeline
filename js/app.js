(function () {
  const root = document.getElementById("timeline");

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }

  function card(m) {
    const item = el("article", "card");
    item.append(
      el("time", "card-date", m.date),
      el("h2", "card-title", m.name),
      el("p", "card-meta", m.country + " · " + m.target),
      el("p", "card-text", m.summary)
    );
    return item;
  }

  function render(missions) {
    root.innerHTML = "";
    for (const m of missions) {
      root.append(card(m));
    }
  }

  fetch("data/missions.json")
    .then((res) => res.json())
    .then(render);
})();
