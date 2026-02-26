import axios from "axios";
import type {
  TrackingApiResult,
  TrackingDetailApiResponse,
  TrackingEvent,
} from "../types";
import { CONSULTA_DETALHADA_URL, CONSULTA_URL } from "../config";

const consultUrl = axios.create({ baseURL: CONSULTA_URL });
const detailedConsultUrl = axios.create({ baseURL: CONSULTA_DETALHADA_URL });

export async function fetchTracking(
  codigo: string,
): Promise<TrackingApiResult> {
  const { data } = await consultUrl.post<TrackingApiResult[]>(
    `/?codigo=${encodeURIComponent(codigo)}`,
  );

  if (!Array.isArray(data) || data.length === 0) {
    throw new Error("Resposta inválida da API");
  }

  return data[0];
}

export async function fetchTrackingDetails(
  codigo: string,
): Promise<TrackingEvent[]> {
  const { data } = await detailedConsultUrl.post<TrackingDetailApiResponse[]>(
    `/?codigo=${encodeURIComponent(codigo)}`,
  );

  if (!Array.isArray(data) || data.length === 0) {
    throw new Error("Resposta inválida da API");
  }

  return data[0].response?.events ?? [];
}
