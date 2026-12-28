// checks for js/filters.js, test.html runs them and shows the result
// check(name, fn) and same(a, b) come from the page that loads this file
(function () {
  const F = Filters;
  const sample = [
    { name: "Sputnik 1", date: "1957-10-04", type: "satellite", country: "USSR", target: "Earth orbit", summary: "First artificial satellite." },
    { name: "Apollo 11", date: "1969-07-16", type: "crewed", country: "USA", target: "Moon", summary: "First people on the Moon." },
    { name: "Luna 16", date: "1970-09-12", type: "sample return", country: "USSR", target: "Moon", summary: "Brought back moon rock." },
    { name: "Viking 1", date: "1975-08-20", type: "lander", country: "USA", target: "Mars", summary: "First long stay on Mars." },
    { name: "Curiosity", date: "2011-11-26", type: "rover", country: "USA", target: "Mars", summary: "Rover in Gale crater." }
  ];
  const bounds = F.yearBounds(sample);
  const types = F.typesOf(sample);
  const names = (list) => list.map((m) => m.name).join(", ");
  const state = (extra) => Object.assign(F.emptyState(bounds), extra);

  check("year bounds", () => same(bounds, { min: 1957, max: 2011 }));
  check("no data gives no bounds", () => same(F.yearBounds([]), null));
  check("one year", () => same(F.yearBounds([sample[0]]), { min: 1957, max: 1957 }));
  check("sort by date", () => same(names(F.sortByDate([sample[3], sample[0], sample[1]])), "Sputnik 1, Apollo 11, Viking 1"));

  check("types in fixed order", () => same(types, ["crewed", "satellite", "lander", "rover", "sample return"]));
  check("unknown types go last", () => same(F.typesOf([{ type: "zeta" }, { type: "alpha" }, { type: "rover" }]), ["rover", "alpha", "zeta"]));

  check("no filters keeps all", () => same(F.apply(sample, state()).length, 5));
  check("year range", () => same(names(F.apply(sample, state({ from: 1969, to: 1970 }))), "Apollo 11, Luna 16"));
  check("types", () => same(names(F.apply(sample, state({ types: new Set(["rover", "lander"]) }))), "Viking 1, Curiosity"));
  check("search ignores case", () => same(names(F.apply(sample, state({ query: "  MARS " }))), "Viking 1, Curiosity"));
  check("search looks at the text too", () => same(names(F.apply(sample, state({ query: "moon rock" }))), "Luna 16"));
  check("everything together", () => same(names(F.apply(sample, state({ types: new Set(["crewed", "rover"]), from: 1960, query: "moon" }))), "Apollo 11"));
  check("nothing found", () => same(F.apply(sample, state({ query: "zzz" })).length, 0));

  check("default state is not filtered", () => same(F.isFiltered(state(), bounds), false));
  check("spaces only is not a search", () => same(F.isFiltered(state({ query: "   " }), bounds), false));
  check("changed year is filtered", () => same(F.isFiltered(state({ to: 2000 }), bounds), true));

  check("empty hash for default state", () => same(F.toHash(state(), bounds), ""));
  check("hash keeps only changed values", () =>
    same(F.toHash(state({ types: new Set(["rover", "sample return"]), from: 1990, query: "red planet" }), bounds), "type=rover,sample+return&from=1990&q=red+planet"));

  check("hash round trip", () => {
    const s = state({ types: new Set(["lander", "sample return"]), from: 1960, to: 1980, query: "a&b=c" });
    const back = F.fromHash("#" + F.toHash(s, bounds), types, bounds);
    same([...back.types].sort(), ["lander", "sample return"]);
    same([back.from, back.to, back.query], [1960, 1980, "a&b=c"]);
  });
  check("bad hash is cleaned up", () => {
    const s = F.fromHash("#type=rover,bogus,,&from=3000&to=1900&q=%E0%A4%A&junk", types, bounds);
    same([...s.types], ["rover"]);
    same([s.from, s.to, s.query], [1957, 2011, ""]);
  });
  check("years from hash are swapped if reversed", () => {
    const s = F.fromHash("from=2000&to=1960", types, bounds);
    same([s.from, s.to], [1960, 2000]);
  });
  check("not a number in hash", () => {
    const s = F.fromHash("from=abc&to=", types, bounds);
    same([s.from, s.to], [1957, 2011]);
  });
})();
