import axios from "axios";
import type {
  TrackingApiResponse,
  TrackingDetailApiResponse,
  TrackingEvent,
} from "../types";
import { CONSULTA_DETALHADA_URL, CONSULTA_URL } from "../config";

const consultUrl = axios.create({ baseURL: CONSULTA_URL });
const detailedConsultUrl = axios.create({ baseURL: CONSULTA_DETALHADA_URL });

export async function fetchTracking(
  codigo: string,
): Promise<TrackingApiResponse> {
  const { data } = await consultUrl.post<TrackingApiResponse[]>(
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
  const { data } = await detailedConsultUrl.post<TrackingDetailApiResponse>(
    `/?codigo=${encodeURIComponent(codigo)}`,
  );

  if (!data?.events) {
    throw new Error("Resposta inválida da API");
  }

  return data.events;
}
