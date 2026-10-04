/**
 * CSV Utilities with RFC 4180 compliance and OWASP CSV / Formula Injection protection.
 */

export interface CsvOptions {
  delimiter?: string;
  includeBom?: boolean;
}

/**
 * Sanitizes a single cell value to prevent CSV Formula Injection (OWASP).
 * If cell starts with '=', '+', '-', '@', '\t', or '\r', a leading single quote is prepended.
 * Any double quotes are escaped as `""`, and cells with delimiters or newlines are enclosed in quotes.
 */
export function sanitizeCsvCell(value: any, delimiter: string = ','): string {
  if (value === null || value === undefined) {
    return '';
  }

  let str = String(value);

  // Check for CSV / Formula Injection: dangerous characters at the beginning
  const trimmed = str.trimStart();
  const dangerousPrefixes = ['=', '+', '-', '@', '\t', '\r'];
  if (dangerousPrefixes.some((p) => trimmed.startsWith(p))) {
    // Prepend single quote to neutralize formula execution in Excel/Calc
    str = `'${str}`;
  }

  // RFC 4180: If cell contains delimiter, quote, or newline, escape quotes and wrap in quotes
  const needsQuotes =
    str.includes(delimiter) ||
    str.includes('"') ||
    str.includes('\n') ||
    str.includes('\r');

  if (needsQuotes) {
    return `"${str.replace(/"/g, '""')}"`;
  }

  return str;
}

/**
 * Generates RFC 4180 compliant CSV string from headers and rows.
 */
export function generateCsv(
  headers: string[],
  rows: any[][],
  options: CsvOptions = {},
): string {
  const delimiter = options.delimiter || ',';
  const includeBom = options.includeBom !== false; // Default true for Excel Indonesian locale

  const escapedHeaders = headers.map((h) => sanitizeCsvCell(h, delimiter));
  const headerLine = escapedHeaders.join(delimiter);

  const dataLines = rows.map((row) =>
    row.map((cell) => sanitizeCsvCell(cell, delimiter)).join(delimiter),
  );

  const content = [headerLine, ...dataLines].join('\r\n');
  return includeBom ? `\uFEFF${content}` : content;
}
