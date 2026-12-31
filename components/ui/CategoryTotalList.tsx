import Link from "next/link";
import type { CategorySlice } from "@/components/charts/CategoryPieChart";
import { formatYen } from "@/lib/date";

/** 月のカテゴリ別の金額一覧。ダッシュボードと取引一覧で共通 */
export function CategoryTotalList({ slices, month }: { slices: CategorySlice[]; month: string }) {
  if (slices.length === 0) return null;

  return (
    <ul className="transaction-list">
      {slices.map((slice) =>
        slice.id ? (
          <li key={slice.name} className="transaction-item">
            <Link href={`/transactions?month=${month}&category=${slice.id}`} className="category-link">
              <span className="transaction-merchant">{slice.name}</span>
              <span className="transaction-amount">{formatYen(slice.value)}</span>
            </Link>
          </li>
        ) : (
          <li key={slice.name} className="transaction-item">
            <span className="transaction-merchant">{slice.name}</span>
            <span className="transaction-amount">{formatYen(slice.value)}</span>
          </li>
        )
      )}
    </ul>
  );
}
