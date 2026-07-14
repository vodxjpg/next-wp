export function Price({ amount, currency = "USD" }: { amount: number; currency?: string }) {
  return (
    <span className="price">
      {new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount)}
    </span>
  );
}
