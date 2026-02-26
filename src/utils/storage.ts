import { STORAGE_KEY } from "../config";
import type { SavedCode } from "../types";

export function loadCodes(): SavedCode[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SavedCode[]) : [];
  } catch {
    return [];
  }
}

export function saveCodes(codes: SavedCode[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(codes));
}

export function addCode(entry: SavedCode): void {
  const codes = loadCodes();
  // Prevent duplicates
  const exists = codes.some(
    (c) => c.codigo.toUpperCase() === entry.codigo.toUpperCase(),
  );
  if (!exists) {
    saveCodes([...codes, entry]);
  } else {
    // Update existing
    saveCodes(
      codes.map((c) =>
        c.codigo.toUpperCase() === entry.codigo.toUpperCase() ? entry : c,
      ),
    );
  }
}

export function removeCode(codigo: string): void {
  const codes = loadCodes();
  saveCodes(
    codes.filter((c) => c.codigo.toUpperCase() !== codigo.toUpperCase()),
  );
}
