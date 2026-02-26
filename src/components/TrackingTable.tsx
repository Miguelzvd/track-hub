import { Link } from "react-router-dom";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  ArrowRight,
  CalendarClock,
  ExternalLink,
  MapPin,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { StatusBadge } from "./StatusBadge";
import type { TrackingRow } from "../types";

interface TrackingTableProps {
  rows: TrackingRow[];
  onRemove: (codigo: string) => void;
}

function formatDate(iso?: string): string {
  if (!iso) return "—";
  try {
    return format(parseISO(iso), "dd 'de' MMM 'de' yyyy 'às' HH:mm", {
      locale: ptBR,
    });
  } catch {
    return iso;
  }
}

export function TrackingTable({ rows, onRemove }: TrackingTableProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
      {rows.map(({ saved, result, status, category, isLoading }) => {
        const evento = result?.eventoMaisRecente;
        return (
          <div
            key={saved.codigo}
            className="bg-white border border-gray-200 rounded-xl shadow-sm flex flex-col overflow-hidden hover:shadow-md transition-shadow"
          >
            {/* ── Top stripe: status color indicator ── */}
            <div
              className={`h-1 w-full ${
                status === "FOUND"
                  ? "bg-emerald-400"
                  : status === "ERROR"
                    ? "bg-red-400"
                    : "bg-gray-200"
              }`}
            />

            {/* ── Header ── */}
            <div className="px-4 pt-4 pb-3 flex items-start justify-between gap-3">
              <div className="min-w-0">
                {/* Title — highest relevance */}
                <h3 className="font-semibold text-gray-900 text-sm leading-tight truncate">
                  {saved.title ?? saved.codigo}
                </h3>

                {/* Store — secondary */}
                {saved.store && (
                  <span className="inline-flex items-center gap-1 mt-0.5 text-xs text-gray-400">
                    <ShoppingBag className="w-3 h-3 shrink-0" />
                    {saved.store}
                  </span>
                )}

                {/* Code — tertiary, mono */}
                {saved.title && (
                  <p className="mt-0.5 font-mono text-[11px] text-gray-400 tracking-wide">
                    {saved.codigo}
                  </p>
                )}
              </div>

              {/* Badges */}
              <div className="flex flex-col items-end gap-1.5 shrink-0">
                {isLoading ? (
                  <span className="text-[11px] text-gray-300 animate-pulse">
                    carregando…
                  </span>
                ) : (
                  <>
                    <StatusBadge variant={status} />
                    <StatusBadge variant={category} />
                  </>
                )}
              </div>
            </div>

            {/* ── Divider ── */}
            <div className="mx-4 border-t border-gray-100" />

            {/* ── Event body ── */}
            <div className="px-4 py-3 flex-1 space-y-2.5">
              {/* Description — most prominent in body */}
              <p className="text-sm text-gray-800 font-medium leading-snug">
                {evento?.descricao ?? (
                  <span className="text-gray-300 italic text-xs">
                    Sem eventos disponíveis
                  </span>
                )}
              </p>

              {/* Location */}
              {evento?.local && (
                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                  <MapPin className="w-3.5 h-3.5 shrink-0 text-gray-400" />
                  <span>{evento.local}</span>
                  {evento.destino && (
                    <>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0 text-gray-300" />
                      <span className="font-medium text-gray-600">
                        {evento.destino}
                      </span>
                    </>
                  )}
                </div>
              )}

              {/* Date */}
              {evento?.data && (
                <div className="flex items-center gap-1.5 text-xs text-gray-400">
                  <CalendarClock className="w-3.5 h-3.5 shrink-0" />
                  <span>{formatDate(evento.data)}</span>
                </div>
              )}
            </div>

            {/* ── Actions footer ── */}
            <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-2">
              <Link
                to={`/trackings/${saved.codigo}`}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-800 transition-colors"
              >
                Ver detalhes
              </Link>

              <div className="flex items-center gap-3">
                {result?.linkDetalhesCompletos && (
                  <a
                    href={result.linkDetalhesCompletos}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-gray-400 hover:text-gray-700 transition-colors"
                    title="Histórico completo"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Histórico
                  </a>
                )}
                <button
                  onClick={() => onRemove(saved.codigo)}
                  className="inline-flex items-center gap-1 text-xs text-red-400 hover:text-red-600 transition-colors"
                  title="Remover rastreio"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remover
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
