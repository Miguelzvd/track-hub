import { useState, useCallback } from "react";
import { loadCodes, addCode, removeCode } from "../utils/storage";
import type { SavedCode } from "../types";

export function useLocalCodes() {
  const [codes, setCodes] = useState<SavedCode[]>(() => loadCodes());

  const refresh = useCallback(() => {
    setCodes(loadCodes());
  }, []);

  const add = useCallback(
    (entry: SavedCode) => {
      addCode(entry);
      refresh();
    },
    [refresh],
  );

  const remove = useCallback(
    (codigo: string) => {
      removeCode(codigo);
      refresh();
    },
    [refresh],
  );

  return { codes, add, remove, refresh };
}
