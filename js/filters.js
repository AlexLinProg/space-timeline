// Filter logic without any DOM, so it can be tested on its own (see test.html)
(function (root) {
  const TYPE_ORDER = ["crewed", "station", "satellite", "telescope", "flyby", "orbiter", "lander", "rover", "sample return", "impactor"];

  function yearOf(m) {
    return Number(String(m.date).slice(0, 4));
  }

  function sortByDate(missions) {
    return missions.slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));
  }

  // min and max year in the data, null when there is no data
  function yearBounds(missions) {
    const years = missions.map(yearOf).filter((y) => Number.isFinite(y));
    if (years.length === 0) return null;
    return { min: Math.min(...years), max: Math.max(...years) };
  }

  // known types first in a fixed order, unknown ones after them by name
  function typesOf(missions) {
    const rank = (t) => (TYPE_ORDER.includes(t) ? TYPE_ORDER.indexOf(t) : TYPE_ORDER.length);
    return [...new Set(missions.map((m) => m.type))].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
  }

  function emptyState(bounds) {
    return { types: new Set(), from: bounds.min, to: bounds.max, query: "" };
  }

  function matchesQuery(m, query) {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const text = [m.name, m.target, m.country, m.type, m.summary].join(" ").toLowerCase();
    return text.includes(q);
  }

  function apply(missions, state) {
    return missions.filter((m) => {
      const y = yearOf(m);
      if (y < state.from || y > state.to) return false;
      if (state.types.size > 0 && !state.types.has(m.type)) return false;
      return matchesQuery(m, state.query);
    });
  }

  function isFiltered(state, bounds) {
    return state.types.size > 0 || state.from !== bounds.min || state.to !== bounds.max || state.query.trim() !== "";
  }

  // state -> "type=rover,lander&from=1990&q=mars", default values are left out
  function toHash(state, bounds) {
    const parts = [];
    const enc = (v) => encodeURIComponent(v).replace(/%20/g, "+");
    if (state.types.size) parts.push("type=" + [...state.types].map(enc).join(","));
    if (state.from !== bounds.min) parts.push("from=" + state.from);
    if (state.to !== bounds.max) parts.push("to=" + state.to);
    if (state.query.trim()) parts.push("q=" + enc(state.query.trim()));
    return parts.join("&");
  }

  function decode(v) {
    try {
      return decodeURIComponent(v.replace(/\+/g, " "));
    } catch (e) {
      return "";
    }
  }

  // anything strange in the hash is ignored, years are kept inside the data range
  function fromHash(hash, knownTypes, bounds) {
    const params = {};
    for (const pair of String(hash).replace(/^#/, "").split("&")) {
      if (!pair) continue;
      const i = pair.indexOf("=");
      const key = i < 0 ? pair : pair.slice(0, i);
      params[key] = i < 0 ? "" : pair.slice(i + 1);
    }
    const year = (v, def) => {
      const n = parseInt(decode(v || ""), 10);
      return Number.isFinite(n) ? Math.min(bounds.max, Math.max(bounds.min, n)) : def;
    };
    const state = emptyState(bounds);
    const types = (params.type || "").split(",").map(decode).filter((t) => knownTypes.includes(t));
    state.types = new Set(types);
    state.from = year(params.from, bounds.min);
    state.to = year(params.to, bounds.max);
    if (state.from > state.to) [state.from, state.to] = [state.to, state.from];
    state.query = decode(params.q || "");
    return state;
  }

  root.Filters = { TYPE_ORDER, yearOf, sortByDate, yearBounds, typesOf, emptyState, matchesQuery, apply, isFiltered, toHash, fromHash };
})(typeof window !== "undefined" ? window : globalThis);
