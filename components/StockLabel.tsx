/*
Name: Adrian Lexter Paule
Date: December 5, 2026
File: components/StockLabel.tsx

This component displays a color-coded availability badge based on a phone's
stock quantity. It shows "Out of stock" when stock is 0 or less, "Low stock"
when stock is between 1 and 5, and "In stock" when more than 5 units remain.
*/

interface StockLabelProps {
  stock: number;
  className?: string;
}

const LOW_STOCK_THRESHOLD = 5;

export default function StockLabel({ stock, className = "" }: StockLabelProps) {
  const count = Number(stock);

  if (count <= 0) {
    return (
      <span
        className={`inline-flex items-center rounded-full border border-red-200 bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-800 ${className}`.trim()}
      >
        Out of stock
      </span>
    );
  }

  if (count <= LOW_STOCK_THRESHOLD) {
    return (
      <span
        className={`inline-flex items-center rounded-full border border-amber-200 bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ${className}`.trim()}
      >
        Low stock
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center rounded-full border border-emerald-200 bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 ${className}`.trim()}
    >
      In stock
    </span>
  );
}
