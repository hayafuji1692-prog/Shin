import { CategoryPieChart } from "@/components/charts/CategoryPieChart";
import { MonthlyTrendChart } from "@/components/charts/MonthlyTrendChart";
import { CategoryTotalList } from "@/components/ui/CategoryTotalList";
import { TransactionFilters } from "@/components/ui/TransactionFilters";
import { TransactionList } from "@/components/ui/TransactionList";
import { currentMonthJst, formatMoney, formatMonthLabel, formatYen, monthsBeforeJst } from "@/lib/date";
import { buildCategorySlices } from "@/lib/pie";
import { getCategories, getMonthlyCategoryTotals, getMonthlyTrend, getTransactions } from "@/lib/queries";

export const revalidate = 0;

const MONTH_OPTIONS_COUNT = 12;

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string; category?: string }>;
}) {
  const params = await searchParams;
  const current = currentMonthJst();
  const months = Array.from({ length: MONTH_OPTIONS_COUNT }, (_, i) => monthsBeforeJst(current, i));
  const monthLabels = months.map(formatMonthLabel);

  const selectedMonth = params.month && months.includes(params.month) ? params.month : current;
  const selectedCategory = params.category ?? "";

  // グラフはカテゴリで絞り込まず、その月の全カテゴリの内訳を常に表示する
  const [categories, transactions, monthlyTotals, trend] = await Promise.all([
    getCategories(),
    getTransactions({ month: selectedMonth, categoryId: selectedCategory || undefined, includeCancelled: true }),
    getMonthlyCategoryTotals(selectedMonth),
    getMonthlyTrend(current, 6),
  ]);

  // 円の合計には円の取引だけを入れ、外貨は換算せず通貨ごとに別に合計する
  const activeTransactions = transactions.filter((tx) => !tx.is_cancelled);
  const total = activeTransactions.filter((tx) => tx.currency === "JPY").reduce((sum, tx) => sum + Number(tx.amount), 0);
  const foreignTotals = new Map<string, number>();
  for (const tx of activeTransactions) {
    if (tx.currency !== "JPY") foreignTotals.set(tx.currency, (foreignTotals.get(tx.currency) ?? 0) + Number(tx.amount));
  }
  const pieData = buildCategorySlices(monthlyTotals, categories);

  return (
    <>
      <h1 className="section-title">取引一覧</h1>
      <TransactionFilters months={months} monthLabels={monthLabels} categories={categories} />

      <div className="card">
        <div className="summary-label">{formatMonthLabel(selectedMonth)}の合計</div>
        <p className="summary-value">{formatYen(total)}</p>
        {foreignTotals.size > 0 && (
          <div className="summary-label" style={{ marginTop: 6 }}>
            外貨（換算なし）: {[...foreignTotals].map(([currency, sum]) => formatMoney(sum, currency)).join(" / ")}
          </div>
        )}
      </div>

      <div className="card">
        <h2 className="section-title">{formatMonthLabel(selectedMonth)}のカテゴリ別内訳</h2>
        <CategoryPieChart data={pieData} month={selectedMonth} />
        <CategoryTotalList slices={pieData} month={selectedMonth} />
      </div>

      <div className="card">
        <h2 className="section-title">月次推移（直近6ヶ月）</h2>
        <MonthlyTrendChart data={trend} />
      </div>

      <div className="card">
        <TransactionList transactions={transactions} categories={categories} />
      </div>
    </>
  );
}
