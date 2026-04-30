import React from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const statusConfig = {
  Pendente: {
    label: "Pendente",
    className: "bg-amber-50 text-amber-700 border-amber-200",
  },
  Analisado: {
    label: "Analisado",
    className: "bg-blue-50 text-blue-700 border-blue-200",
  },
  Aprovado: {
    label: "Aprovado",
    className: "bg-green-50 text-green-700 border-green-200",
  },
  Rejeitado: {
    label: "Rejeitado",
    className: "bg-red-50 text-red-700 border-red-200",
  },
};

export default function StatusBadge({ status }) {
  const config = statusConfig[status] || statusConfig["Pendente"];
  return (
    <Badge
      variant="outline"
      className={cn(
        "text-xs font-medium px-2.5 py-0.5 border",
        config.className,
      )}
    >
      {config.label}
    </Badge>
  );
}
