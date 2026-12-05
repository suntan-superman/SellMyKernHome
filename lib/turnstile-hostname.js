export function isValidTurnstileHostname(hostname, expectedHostname) {
  const actual = String(hostname || "").toLowerCase();
  const expected = String(expectedHostname || "").toLowerCase();
  return Boolean(expected) && (actual === expected || actual === `www.${expected}`);
}
