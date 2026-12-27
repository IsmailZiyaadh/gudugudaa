export const money = (n: number, currency: "MVR" | "USD") =>
  `${currency} ${n.toLocaleString("en", Number.isInteger(n) ? {} : { minimumFractionDigits: 2 })}`;
