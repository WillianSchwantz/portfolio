export function check(stock: number, quantity: number) {
  if (
    ![stock, quantity].every(Number.isSafeInteger) ||
    stock < 0 ||
    quantity < 1
  )
    throw new Error("Invalid quantity");
  return Math.max(0, quantity - stock);
}
export function classify(value: string) {
  if (!value.trim()) return "missing";
  const x = Number(value.replace(",", "."));
  return Math.abs(x - 6) <= 1e-9 ? "ok" : "review";
}
