import React from "react";
import { Card } from "@/components/ui/card";
import { Mail, Phone, Briefcase, GraduationCap, Trash } from "lucide-react";
import ScoreRing from "./ScoreRing";
import StatusBadge from "./StatusBadge";
import { motion } from "motion/react";
import { format } from "date-fns";

export default function CandidateCard({
  candidato,
  onClick,
  handleDelete,
  index = 0,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
    >
      <Card
        className="p-5 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 cursor-pointer border border-border/60 group"
        onClick={() => onClick(candidato)}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2.5 mb-1">
              <h3 className="font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                {candidato.nome}
              </h3>
              <StatusBadge status={candidato.status} />
            </div>

            {candidato.cargo_pretendido && (
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground mb-2">
                <Briefcase className="w-3.5 h-3.5" />
                <span className="truncate">{candidato.cargo_pretendido}</span>
              </div>
            )}

            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
              {candidato.email && (
                <span className="flex items-center gap-1">
                  <Mail className="w-3 h-3" /> {candidato.email}
                </span>
              )}
              {candidato.telefone && (
                <span className="flex items-center gap-1">
                  <Phone className="w-3 h-3" /> {candidato.telefone}
                </span>
              )}
              {candidato.educacao && (
                <span className="flex items-center gap-1">
                  <GraduationCap className="w-3 h-3" /> {candidato.educacao}
                </span>
              )}
            </div>
          </div>

          {candidato.pontuacao != null && (
            <div className="shrink-0">
              <ScoreRing score={candidato.pontuacao} />
            </div>
          )}
        </div>

        <div className="mt-3 pt-3 border-t border-border/50">
          <div className="flex items-center justify-between gap-4">
            <p className="text-[11px] text-muted-foreground">
              Enviado em{" "}
              {candidato.created_curriculo
                ? format(new Date(candidato.created_curriculo), "dd/MM/yyyy")
                : "—"}
            </p>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDelete(candidato.id);
              }}
              className="cursor-pointer p-2 border-border/50 rounded-md bg-gray-100 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
            >
              <Trash className="w-4 h-4" />
            </button>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
