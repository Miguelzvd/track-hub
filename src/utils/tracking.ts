import type {
  TrackingApiResponse,
  TrackingCategory,
  TrackingStatus,
} from "../types";

export function deriveStatus(result?: TrackingApiResponse): TrackingStatus {
  if (!result) return "ERROR";
  if (result.success && result.status === "found") return "FOUND";
  return "NOT_FOUND";
}

export function deriveCategory(result?: TrackingApiResponse): TrackingCategory {
  const desc = result?.eventoMaisRecente?.descricao?.toLowerCase() ?? "";
  if (desc.includes("entregue")) return "DELIVERED";
  if (desc.includes("saiu para entrega")) return "OUT_FOR_DELIVERY";
  if (desc.includes("transferência") || desc.includes("em trânsito"))
    return "IN_TRANSIT";
  if (
    desc.includes("falha") ||
    desc.includes("devolvido") ||
    desc.includes("endereço") ||
    desc.includes("cancelado")
  )
    return "EXCEPTION";
  return "UNKNOWN";
}
