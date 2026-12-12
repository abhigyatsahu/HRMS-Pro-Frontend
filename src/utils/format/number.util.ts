// src/utils/format/number.util.ts

export function formatNumber(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === "") {
    return "0";
  }
  const num = typeof value === "string" ? Number(value) : value;
  if (Number.isNaN(num)) {
    return "0";
  }
  return new Intl.NumberFormat("en-IN").format(num);
}

export function formatDecimal(
  value: number | string | null | undefined,
  decimals = 2
): string {
  if (value === null || value === undefined || value === "") {
    return "0.00";
  }
  const num = typeof value === "string" ? Number(value) : value;
  if (Number.isNaN(num)) {
    return "0.00";
  }
  return num.toFixed(decimals);
}

export function formatPercentage(
  value: number | string | null | undefined,
  decimals = 1
): string {
  const num = typeof value === "string" ? Number(value) : (value ?? 0);
  if (Number.isNaN(num)) {
    return "0%";
  }
  return `${num.toFixed(decimals)}%`;
}
