import Papa from "papaparse";
import type { CsvAttendeeRow, ParsedCsvResult } from "@/types/application.types";
import { sanitizeCsvCell } from "./format";

const NAME_HEADERS = ["name", "full name", "fullname", "attendee", "guest", "student"];
const CONTACT_HEADERS = ["email", "e-mail", "phone", "mobile", "contact", "whatsapp"];
const TIER_HEADERS = ["tier", "category", "pass type", "type", "ticket"];

function detectColumn(headers: string[], candidates: string[]): string | undefined {
  return headers.find((h) => candidates.includes(h.toLowerCase().trim()));
}

export function parseAttendeeCsv(
  rawText: string,
  defaultTier = "Standard"
): ParsedCsvResult {
  const cleaned = rawText.replace(/^\uFEFF/, "").trim();
  if (!cleaned) {
    return { validRows: [], invalidRows: [], duplicateRows: [], headers: [] };
  }

  const parsed = Papa.parse<Record<string, string>>(cleaned, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim()
  });

  const headers = parsed.meta.fields || [];
  const nameCol = detectColumn(headers, NAME_HEADERS) || headers[0];
  const contactCol = detectColumn(headers, CONTACT_HEADERS) || headers[1];
  const tierCol = detectColumn(headers, TIER_HEADERS);

  const validRows: CsvAttendeeRow[] = [];
  const invalidRows: CsvAttendeeRow[] = [];
  const duplicateRows: CsvAttendeeRow[] = [];
  const seenKeys = new Set<string>();

  parsed.data.forEach((row, index) => {
    const name = (nameCol ? row[nameCol] : "")?.trim() || "";
    const contact = (contactCol ? row[contactCol] : "")?.trim() || "";
    const tier = (tierCol ? row[tierCol] : "")?.trim() || defaultTier;
    const rowIndex = index + 2;

    if (!name) {
      invalidRows.push({
        name,
        contact,
        tier,
        rowIndex,
        error: "Missing attendee name"
      });
      return;
    }

    const dedupeKey = `${name.toLowerCase()}::${contact.toLowerCase()}`;
    if (seenKeys.has(dedupeKey)) {
      duplicateRows.push({
        name,
        contact,
        tier,
        rowIndex,
        isDuplicate: true
      });
      return;
    }

    seenKeys.add(dedupeKey);
    validRows.push({ name, contact, tier, rowIndex });
  });

  return { validRows, invalidRows, duplicateRows, headers };
}

export function generateCsvDownload(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number | boolean>>
): void {
  const safeRows = rows.map((row) => row.map((cell) => sanitizeCsvCell(cell)));
  const csv = Papa.unparse({ fields: headers, data: safeRows });
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
