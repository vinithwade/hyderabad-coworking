// All amounts are published INR day rates. Missing values never satisfy a numeric filter.
function findSpaces(rows, { query = "", area, price, rating, sort } = {}) {
  const words = query.trim().toLowerCase().split(/\s+/);
  const matches = rows.filter(s => {
    const text = [s.name, s.area, s.desk, "Hyderabad", s.keywords].join(" ").toLowerCase();
    if (!words.every(word => text.includes(word))) return false;
    if (area && s.area !== area) return false;
    if (price === "unknown") {
      if (s.dayINR !== null) return false;
    } else if (price) {
      if (s.dayINR === null) return false;
      if (price === "over" ? s.dayINR <= 700 : price !== "known" && s.dayINR > Number(price)) return false;
    }
    if (rating === "unknown") return s.rating === null;
    return !rating || (s.rating !== null && s.rating >= Number(rating));
  });
  if (!sort) return matches;
  if (sort === "name") return matches.sort((a, b) => a.name.localeCompare(b.name));
  const key = sort === "best" ? "rating" : "dayINR";
  return matches.sort((a, b) => {
    if (a[key] === null || b[key] === null) return Number(a[key] === null) - Number(b[key] === null);
    return (a[key] - b[key]) * (sort === "low" ? 1 : -1);
  });
}

if (typeof module !== "undefined") module.exports = findSpaces;
