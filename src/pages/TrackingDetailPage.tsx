import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Loader2,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Truck,
  PackageCheck,
  PackageX,
  HelpCircle,
} from "lucide-react";
import { Layout } from "../components/layout/Layout";
import { StatusBadge } from "../components/StatusBadge";
import { fetchTrackingDetails } from "../services/api";
import { loadCodes, removeCode } from "../utils/storage";
import type { TrackingCategory } from "../types";

// ── Category → icon + dot color ──────────────────────────────────────────────
const categoryDot: Record<TrackingCategory, string> = {
  IN_TRANSIT: "bg-blue-400",
  OUT_FOR_DELIVERY: "bg-amber-400",
  DELIVERED: "bg-emerald-400",
  EXCEPTION: "bg-red-400",
  CUSTOMS: "bg-purple-400",
  UNKNOWN: "bg-gray-300",
};

function CategoryIcon({ category }: { category: TrackingCategory }) {
  const cls = "w-4 h-4";
  switch (category) {
    case "IN_TRANSIT":
      return <Truck className={cls} />;
    case "OUT_FOR_DELIVERY":
      return <Truck className={cls} />;
    case "DELIVERED":
      return <PackageCheck className={cls} />;
    case "EXCEPTION":
      return <PackageX className={cls} />;
    case "CUSTOMS":
      return <ShieldCheck className={cls} />;
    default:
      return <HelpCircle className={cls} />;
  }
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

export function TrackingDetailPage() {
  const { codigo } = useParams<{ codigo: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const savedList = loadCodes();
  const saved = savedList.find(
    (c) => c.codigo.toUpperCase() === codigo?.toUpperCase(),
  );

  const {
    data: events,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["tracking-detail", codigo],
    queryFn: () => fetchTrackingDetails(codigo!),
    enabled: !!codigo,
    retry: 1,
  });

  function handleRemove() {
    if (!codigo) return;
    removeCode(codigo);
    queryClient.removeQueries({ queryKey: ["tracking", codigo] });
    queryClient.removeQueries({ queryKey: ["tracking-detail", codigo] });
    navigate("/");
  }

  if (!saved) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center py-20 text-gray-400 gap-4">
          <AlertTriangle className="w-10 h-10 text-amber-400" />
          <p className="text-lg font-medium text-gray-600">
            Rastreio não encontrado
          </p>
          <button
            onClick={() => navigate("/")}
            className="text-sm text-indigo-600 hover:underline"
          >
            Voltar ao Dashboard
          </button>
        </div>
      </Layout>
    );
  }

  const latestCategory = events?.[0]?.category ?? "UNKNOWN";

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </button>

        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          {/* ── Color stripe ── */}
          <div className={`h-1 w-full ${categoryDot[latestCategory]}`} />

          {/* ── Header ── */}
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-gray-400 mb-1">
                  {saved.codigo}
                </p>
                <h1 className="text-xl font-bold text-gray-900">
                  {saved.title ?? saved.codigo}
                </h1>
                {saved.store && (
                  <p className="text-sm text-gray-400 mt-0.5">{saved.store}</p>
                )}
              </div>
              {!isLoading && events && events.length > 0 && (
                <div className="shrink-0">
                  <StatusBadge variant={latestCategory} />
                </div>
              )}
            </div>
          </div>

          {/* ── Body ── */}
          <div className="p-6">
            {isLoading && (
              <div className="flex items-center gap-3 py-12 justify-center text-gray-400">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Consultando histórico…</span>
              </div>
            )}

            {isError && !isLoading && (
              <div className="flex flex-col items-center py-12 gap-4 text-gray-400">
                <AlertTriangle className="w-8 h-8 text-red-400" />
                <p className="text-sm">
                  Não foi possível consultar este rastreio.
                </p>
                <button
                  onClick={() => refetch()}
                  className="inline-flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-800"
                >
                  <RefreshCw className="w-4 h-4" />
                  Tentar novamente
                </button>
              </div>
            )}

            {events && !isLoading && events.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-10">
                Nenhum evento encontrado para este código.
              </p>
            )}

            {/* ── Timeline ── */}
            {events && !isLoading && events.length > 0 && (
              <div className="relative">
                {/* vertical line */}
                <div className="absolute left-[18px] top-2 bottom-2 w-px bg-gray-200" />

                <ol className="space-y-0">
                  {events.map((ev, i) => (
                    <li key={i} className="relative flex gap-4 pb-6 last:pb-0">
                      {/* ── Dot ── */}
                      <div
                        className={`relative z-10 flex items-center justify-center w-9 h-9 rounded-full border-2 border-white shadow-sm shrink-0
                          ${
                            i === 0
                              ? `${categoryDot[ev.category]} text-white`
                              : "bg-gray-100 text-gray-400"
                          }`}
                      >
                        <CategoryIcon category={ev.category} />
                      </div>

                      {/* ── Content ── */}
                      <div
                        className={`flex-1 min-w-0 rounded-xl border p-4 ${
                          i === 0
                            ? "border-gray-200 bg-gray-50 shadow-sm"
                            : "border-gray-100 bg-white"
                        }`}
                      >
                        {/* Title + badge */}
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <p
                            className={`text-sm font-semibold leading-snug ${
                              i === 0 ? "text-gray-900" : "text-gray-700"
                            }`}
                          >
                            {ev.title}
                          </p>
                          <StatusBadge variant={ev.category} />
                        </div>

                        {/* Type */}
                        <p className="text-xs text-gray-400 mb-2">{ev.type}</p>

                        {/* Location */}
                        {ev.location && (
                          <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-1.5">
                            <MapPin className="w-3.5 h-3.5 shrink-0 text-gray-400" />
                            <span>{ev.location}</span>
                            {ev.destino && (
                              <>
                                <ArrowRight className="w-3.5 h-3.5 shrink-0 text-gray-300" />
                                <span className="font-medium text-gray-600">
                                  {ev.destino}
                                </span>
                              </>
                            )}
                          </div>
                        )}

                        {/* Detail */}
                        {ev.detail && (
                          <p className="text-xs text-gray-500 italic border-l-2 border-gray-200 pl-2 mb-1.5">
                            {ev.detail}
                          </p>
                        )}

                        {/* Date */}
                        <p className="text-xs text-gray-400">
                          {formatDate(ev.eventAt)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>

          {/* ── Footer actions ── */}
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end">
            <button
              onClick={handleRemove}
              className="inline-flex items-center gap-2 border border-red-200 text-red-600 hover:bg-red-50 text-sm font-medium px-4 py-2.5 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Remover rastreio
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
