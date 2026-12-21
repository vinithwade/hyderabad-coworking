const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const spaces = require("./spaces.js");
const findSpaces = require("./directory.js");

test("each listing has an ID, valid values, dated public source and local photo", () => {
  assert.ok(spaces.length);
  assert.equal(new Set(spaces.map(s => s.id)).size, spaces.length);
  for (const s of spaces) {
    assert.match(s.id, /^[a-z0-9-]+$/);
    for (const key of ["name", "area", "desk", "source"]) assert.ok(s[key].trim());
    assert.match(s.checked, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(new Date(s.checked).toISOString().slice(0,10), s.checked);
    assert.ok(new Date(s.checked).getTime() <= Date.now() + 86400000);
    assert.equal(new URL(s.url).protocol, "https:");
    assert.equal(new URL(s.photoURL).protocol, "https:");
    assert.ok(fs.statSync(path.join(__dirname, "assets/spaces", s.photo)).size > 0);
    assert.ok(s.dayINR === null || Number.isFinite(s.dayINR) && s.dayINR > 0);
    assert.ok(s.rating === null || Number.isFinite(s.rating) && s.rating >= 1 && s.rating <= 5);
    assert.ok(s.reviews === null || Number.isInteger(s.reviews) && s.reviews > 0);
    if (s.rating === null) assert.equal(s.reviews, null);
    if (s.startingAt) assert.ok(s.dayINR > 0);
  }
});
test("operator snapshots preserve the advertised minimum and unknowns", () => {
  const [ck] = findSpaces(spaces, {query:"cokarma", area:"Financial District"});
  assert.equal(ck.dayINR, 500);
  assert.ok(ck.startingAt);
  assert.equal(ck.rating, null);
  const [hive] = findSpaces(spaces, {query:"corporate capital"});
  assert.equal(hive.dayINR, null);
  assert.equal(hive.rating, null);
  assert.equal(hive.desk, "Hot desk");
});
test("names, area tokens and landmarks are case and whitespace insensitive", () => {
  const matches = findSpaces(spaces, {query:"  FINANCIAL    karma  "});
  assert.deepEqual(matches.map(s => s.id), ["financial"]);
  assert.deepEqual(findSpaces(spaces, {query:"weave"}), matches);
  assert.deepEqual(findSpaces(spaces, {query:"  "}), spaces);
});
test("filters intersect and include exact numeric thresholds", () => {
  const options = {area:"Kondapur", price:"500", rating:"4.5", query:"Awfis"};
  assert.deepEqual(findSpaces(spaces, options).map(s => s.id), ["3383"]);
  assert.deepEqual(findSpaces(spaces, {...options, rating:"4.8"}), []);
  assert.ok(findSpaces(spaces, {price:"500"}).some(s => s.dayINR === 500));
});
test("unknowns are selectable and excluded by numeric constraints", () => {
  const absent = findSpaces(spaces, {price:"unknown"});
  assert.ok(absent.some(s => s.id === "hive"));
  assert.equal(absent.length + findSpaces(spaces, {price:"known"}).length, spaces.length);
  for (const price of ["500","600","700","over"]) {
    const rows = findSpaces(spaces, {price});
    assert.ok(rows.length && rows.every(s => s.dayINR !== null &&
      (price === "over" ? s.dayINR > 700 : s.dayINR <= Number(price))));
  }
  assert.ok(findSpaces(spaces, {rating:"unknown"}).every(s => s.rating === null));
  assert.ok(findSpaces(spaces, {rating:"4.5"}).every(s => s.rating >= 4.5));
});
test("numeric sorts place missing values last and preserve the original order", () => {
  const original = [...spaces];
  for (const sort of ["low","high","best"]) {
    const values = findSpaces(spaces, {sort}).map(s => sort === "best" ? s.rating : s.dayINR);
    const known = values.filter(n => n !== null);
    assert.deepEqual(values, [...known.sort((a,b) => sort === "low" ? a-b : b-a),
      ...values.filter(n => n === null)]);
  }
  assert.deepEqual(spaces, original);
});
