exports.detectCardNetwork = (number) => {
  const n = number.replace(/[\s-]/g, "");

  if (n.startsWith("4")) return "visa";

  const two = parseInt(n.slice(0, 2));

  if (two >= 51 && two <= 55) return "mastercard";
  if (two === 34 || two === 37) return "amex";
  if (two === 64 || two === 65 || (two >= 81 && two <= 89)) return "rupay";

  return "unknown";
};
