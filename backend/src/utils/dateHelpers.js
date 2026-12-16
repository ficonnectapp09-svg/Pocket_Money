export function addMinutes(date, minutes) {
  return new Date(date.getTime() + minutes * 60 * 1000);
}

export function isExpired(date) {
  if (!date) return true;
  return new Date(date).getTime() <= Date.now();
}
