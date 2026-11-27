export function formatNumber(val: number, decimals = 0): string {
  return new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(val);
}

export function formatEuro(val: number, decimals = 0): string {
  return `€${formatNumber(val, decimals)}`;
}

export function formatCompactEuro(val: number): string {
  if (Math.abs(val) >= 1_000_000) {
    return `€${formatNumber(val / 1_000_000, 2)} jt`;
  }
  if (Math.abs(val) >= 1_000) {
    return `€${formatNumber(val / 1_000, 1)} rb`;
  }
  return `€${formatNumber(val, 0)}`;
}

export function formatPercent(val: number, decimals = 2): string {
  return `${formatNumber(val, decimals)}%`;
}

export function formatYearMonthShort(ym: string): string {
  const [y, m] = ym.split("-");
  const months: Record<string, string> = {
    "01": "Jan",
    "02": "Feb",
    "03": "Mar",
    "04": "Apr",
    "05": "Mei",
    "06": "Jun",
    "07": "Jul",
    "08": "Agu",
    "09": "Sep",
    "10": "Okt",
    "11": "Nov",
    "12": "Des",
  };
  return `${months[m] ?? m} '${y.slice(2)}`;
}
