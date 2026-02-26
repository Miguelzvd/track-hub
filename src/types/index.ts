// ─── API response types (dashboard) ─────────────────────────────────────────

export interface EventoMaisRecente {
  codigo: string;
  descricao: string;
  data: string; // ISO 8601
  local: string;
  destino?: string;
}

export interface TrackingApiResult {
  codigo: string;
  status: string; // "found" | others
  success: boolean;
  eventoMaisRecente: EventoMaisRecente;
  linkDetalhesCompletos: string;
  message: string;
}

// ─── API response types (detail / full history) ───────────────────────────────

export interface TrackingEvent {
  title: string;
  type: string;
  detail: string | null;
  dateText: string;
  eventAt: string; // ISO 8601
  location: string | null;
  destino: string | null;
  category: TrackingCategory;
}

/** Inner payload of the detail endpoint response */
export interface TrackingDetailPayload {
  success: boolean;
  count: number;
  events: TrackingEvent[];
}

/** Wrapper returned by the detail endpoint: [{ response: { success, count, events } }] */
export interface TrackingDetailApiResponse {
  response: TrackingDetailPayload;
}

// ─── Local storage types ──────────────────────────────────────────────────────

export interface SavedCode {
  codigo: string;
  title?: string;
  store?: string;
  createdAt: string; // ISO 8601
}

// ─── Derived status types ─────────────────────────────────────────────────────

export type TrackingStatus = "FOUND" | "NOT_FOUND" | "ERROR";

export type TrackingCategory =
  | "IN_TRANSIT"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "EXCEPTION"
  | "CUSTOMS"
  | "UNKNOWN";

// ─── Aggregated row for UI ────────────────────────────────────────────────────

export interface TrackingRow {
  saved: SavedCode;
  result?: TrackingApiResult;
  status: TrackingStatus;
  category: TrackingCategory;
  isLoading: boolean;
  isError: boolean;
}
