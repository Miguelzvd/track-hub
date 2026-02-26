import type { TrackingCategory, TrackingStatus } from "../types";

type BadgeVariant = TrackingStatus | TrackingCategory;

const variants: Record<BadgeVariant, { label: string; className: string }> = {
  // API status
  FOUND: { label: "Encontrado", className: "bg-green-100 text-green-800" },
  NOT_FOUND: {
    label: "Não encontrado",
    className: "bg-gray-100 text-gray-600",
  },
  ERROR: { label: "Erro", className: "bg-red-100 text-red-700" },
  // Category
  IN_TRANSIT: { label: "Em trânsito", className: "bg-blue-100 text-blue-800" },
  OUT_FOR_DELIVERY: {
    label: "Saiu p/ entrega",
    className: "bg-amber-100 text-amber-800",
  },
  DELIVERED: {
    label: "Entregue",
    className: "bg-emerald-100 text-emerald-800",
  },
  EXCEPTION: { label: "Problema", className: "bg-red-100 text-red-700" },
  CUSTOMS: { label: "Alfândega", className: "bg-purple-100 text-purple-800" },
  UNKNOWN: { label: "Desconhecido", className: "bg-gray-100 text-gray-500" },
};

interface StatusBadgeProps {
  variant: BadgeVariant;
}

export function StatusBadge({ variant }: StatusBadgeProps) {
  const { label, className } = variants[variant] ?? variants.UNKNOWN;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${className}`}
    >
      {label}
    </span>
  );
}
