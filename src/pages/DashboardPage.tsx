import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  Box,
  CheckCircle,
  Package,
  RefreshCw,
  Search,
  Truck,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

import { Layout } from "../components/layout/Layout";
import { MetricCard } from "../components/MetricCard";
import { TrackingTable } from "../components/TrackingTable";
import { EmptyState } from "../components/EmptyState";
import { StatusBadge } from "../components/StatusBadge";
import { useLocalCodes } from "../hooks/useLocalCodes";
import { useTrackings } from "../hooks/useTrackings";
import type { TrackingCategory, TrackingStatus } from "../types";

type StatusFilter = "ALL" | TrackingStatus;
type CategoryFilter = "ALL" | TrackingCategory;

export function DashboardPage() {
  const { codes, remove } = useLocalCodes();
  const { rows, isLoading } = useTrackings(codes);
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("ALL");

  // Metrics
  const metrics = useMemo(() => {
    const total = rows.length;
    const inTransit = rows.filter((r) => r.category === "IN_TRANSIT").length;
    const outForDelivery = rows.filter(
      (r) => r.category === "OUT_FOR_DELIVERY",
    ).length;
    const delivered = rows.filter((r) => r.category === "DELIVERED").length;
    const exceptions = rows.filter((r) => r.category === "EXCEPTION").length;
    return { total, inTransit, outForDelivery, delivered, exceptions };
  }, [rows]);

  // Filtered rows
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (statusFilter !== "ALL" && row.status !== statusFilter) return false;
      if (categoryFilter !== "ALL" && row.category !== categoryFilter)
        return false;
      if (q) {
        const haystack = [
          row.saved.codigo,
          row.saved.title ?? "",
          row.saved.store ?? "",
          row.result?.eventoMaisRecente?.descricao ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [rows, search, statusFilter, categoryFilter]);

  function handleRemove(codigo: string) {
    remove(codigo);
    queryClient.removeQueries({ queryKey: ["tracking", codigo] });
  }

  function handleRetry() {
    queryClient.invalidateQueries({ queryKey: ["tracking"] });
  }

  const statusOptions: { value: StatusFilter; label: string }[] = [
    { value: "ALL", label: "Todos os status" },
    { value: "FOUND", label: "Encontrado" },
    { value: "NOT_FOUND", label: "Não encontrado" },
    { value: "ERROR", label: "Erro" },
  ];

  const categoryOptions: { value: CategoryFilter; label: string }[] = [
    { value: "ALL", label: "Todas as categorias" },
    { value: "IN_TRANSIT", label: "Em trânsito" },
    { value: "OUT_FOR_DELIVERY", label: "Saiu para entrega" },
    { value: "DELIVERED", label: "Entregue" },
    { value: "EXCEPTION", label: "Problema" },
    { value: "UNKNOWN", label: "Desconhecido" },
  ];

  return (
    <Layout>
      {/* Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        <MetricCard
          label="Total"
          value={metrics.total}
          icon={<Package className="w-5 h-5" />}
          colorClass="text-indigo-600"
        />
        <MetricCard
          label="Em trânsito"
          value={metrics.inTransit}
          icon={<Truck className="w-5 h-5" />}
          colorClass="text-blue-600"
        />
        <MetricCard
          label="Saiu p/ entrega"
          value={metrics.outForDelivery}
          icon={<Box className="w-5 h-5" />}
          colorClass="text-amber-600"
        />
        <MetricCard
          label="Entregues"
          value={metrics.delivered}
          icon={<CheckCircle className="w-5 h-5" />}
          colorClass="text-emerald-600"
        />
        <MetricCard
          label="Problemas"
          value={metrics.exceptions}
          icon={<AlertCircle className="w-5 h-5" />}
          colorClass="text-red-500"
        />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por código, título, loja ou evento…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
          className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
        >
          {statusOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as CategoryFilter)}
          className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
        >
          {categoryOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>

        <button
          onClick={handleRetry}
          className="inline-flex items-center gap-2 text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white hover:bg-gray-50 transition-colors text-gray-600"
        >
          <RefreshCw className="w-4 h-4" />
          Atualizar
        </button>
      </div>

      {/* Table / States */}
      {codes.length === 0 ? (
        <EmptyState
          title="Nenhum rastreio cadastrado"
          description="Adicione seu primeiro código de rastreio para monitorar suas entregas."
          action={
            <Link
              to="/new"
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors"
            >
              Adicionar rastreio
            </Link>
          }
        />
      ) : isLoading && filtered.length === 0 ? (
        <div className="flex items-center justify-center py-20 text-gray-400 gap-3">
          <RefreshCw className="w-5 h-5 animate-spin" />
          <span>Consultando rastreios…</span>
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="Nenhum resultado"
          description="Tente ajustar os filtros ou a busca."
        />
      ) : (
        <TrackingTable rows={filtered} onRemove={handleRemove} />
      )}

      {/* Active filters summary */}
      {(statusFilter !== "ALL" || categoryFilter !== "ALL") && (
        <div className="mt-4 flex flex-wrap gap-2 items-center text-xs text-gray-500">
          <span>Filtros ativos:</span>
          {statusFilter !== "ALL" && <StatusBadge variant={statusFilter} />}
          {categoryFilter !== "ALL" && <StatusBadge variant={categoryFilter} />}
          <button
            onClick={() => {
              setStatusFilter("ALL");
              setCategoryFilter("ALL");
            }}
            className="ml-1 text-indigo-500 hover:underline"
          >
            Limpar
          </button>
        </div>
      )}
    </Layout>
  );
}
