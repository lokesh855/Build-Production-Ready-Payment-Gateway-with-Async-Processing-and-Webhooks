const isTestMode = process.env.WEBHOOK_RETRY_INTERVALS_TEST === "true";

// Delays in milliseconds
const TEST_INTERVALS = [0, 5000, 10000, 15000, 20000];
const PROD_INTERVALS = [
  60 * 1000,        // 1 min
  5 * 60 * 1000,    // 5 min
  30 * 60 * 1000,   // 30 min
  2 * 60 * 60 * 1000 // 2 hr
];

exports.getNextRetryTime= (attempts) => {
  const intervals = isTestMode ? TEST_INTERVALS : PROD_INTERVALS;

  // attempts start from 1
  const index = attempts - 1;

  if (!intervals[index]) return null;

  return new Date(Date.now() + intervals[index]);
}
