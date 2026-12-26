function isValidTimeRange(startTime, endTime) {
  if (!startTime || !endTime) return false;
  const start = new Date(startTime).getTime();
  const end = new Date(endTime).getTime();
  if (Number.isNaN(start) || Number.isNaN(end)) return false;
  return end > start;
}

function hasTimeOverlap(startA, endA, startB, endB) {
  const aS = new Date(startA).getTime();
  const aE = new Date(endA).getTime();
  const bS = new Date(startB).getTime();
  const bE = new Date(endB).getTime();
  if ([aS, aE, bS, bE].some((v) => Number.isNaN(v))) return false;
  return aS < bE && aE > bS;
}

module.exports = {
  isValidTimeRange,
  hasTimeOverlap,
};
