import { readFileSync } from 'node:fs';
import path from 'node:path';

/**
 * Resolve a file under the repo-root `testdata/` directory.
 */
export function testDataPath(fileName: string): string {
  return path.resolve(process.cwd(), 'testdata', fileName);
}

/**
 * Parse RFC 4180-style CSV (header row + data rows) into objects keyed by column name.
 */
export function parseCsv(content: string): Record<string, string>[] {
  const rows = parseCsvRows(content);
  if (rows.length === 0) {
    return [];
  }

  const [header, ...dataRows] = rows;
  return dataRows.map((cells) => {
    const record: Record<string, string> = {};
    header.forEach((key, index) => {
      record[key] = cells[index] ?? '';
    });
    return record;
  });
}

export function readCsvRecords(fileName: string): Record<string, string>[] {
  const filePath = testDataPath(fileName);
  const content = readFileSync(filePath, 'utf8');
  return parseCsv(content);
}

export function readCsvRecord(
  fileName: string,
  predicate: (row: Record<string, string>) => boolean,
): Record<string, string> {
  const match = readCsvRecords(fileName).find(predicate);
  if (!match) {
    throw new Error(`No matching row in ${testDataPath(fileName)}`);
  }
  return match;
}

/** First data row (single-row datasets). */
export function readCsvSingleton(fileName: string): Record<string, string> {
  const records = readCsvRecords(fileName);
  if (records.length === 0) {
    throw new Error(`No data rows in ${testDataPath(fileName)}`);
  }
  return records[0]!;
}

function parseCsvRows(content: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < content.length; i += 1) {
    const char = content[i]!;
    const next = content[i + 1];

    if (inQuotes) {
      if (char === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      row.push(field);
      field = '';
    } else if (char === '\r' && next === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      i += 1;
    } else if (char === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += char;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((cells) => cells.some((cell) => cell.trim().length > 0));
}