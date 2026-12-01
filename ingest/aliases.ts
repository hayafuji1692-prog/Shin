import { normalizeMerchant } from "./categorize";

export type NamedRow = { merchant_raw: string; merchant_normalized: string };

// 「Visa加盟店」のような名前は、別々の店がまとめてこの名前で届くため引き継がない
function isCatchAllName(normalized: string): boolean {
  return normalized.includes("加盟店");
}

/**
 * 画面で表示名を変えた取引から「元の店名 → 変更後の名前」の対応表を作る。
 * merchant_normalized は元の店名のまま残るので、表示名と食い違う行が名前を変えた行になる。
 * rows は新しい順に渡すこと（同じ店で名前が複数ある場合は新しいものを採用する）。
 */
export function buildNameAliases(rows: NamedRow[]): Map<string, string> {
  const aliases = new Map<string, string>();
  for (const row of rows) {
    const original = normalizeMerchant(row.merchant_normalized);
    if (isCatchAllName(original) || aliases.has(original)) continue;
    if (normalizeMerchant(row.merchant_raw) !== original) aliases.set(original, row.merchant_raw);
  }
  return aliases;
}
