import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Mail,
  Phone,
  Briefcase,
  GraduationCap,
  Calendar,
  ExternalLink,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react";
import ScoreRing from "./ScoreRing";
import StatusBadge from "./StatusBadge";
import { format } from "date-fns";
import { apiUrl } from "@/lib/api";

export default function CandidateDetailModal({
  candidato,
  open,
  onClose,
  handleStatus,
}) {
  if (!candidato) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between gap-4">
            <div>
              <DialogTitle className="text-xl text-left">{candidato.nome}</DialogTitle>
              {candidato.cargo_pretendido && (
                <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5" />
                  {candidato.cargo_pretendido}
                </p>
              )}
            </div>
            {candidato.pontuacao != null && (
              <ScoreRing
                score={candidato.pontuacao}
                size={64}
                strokeWidth={5}
              />
            )}
          </div>
        </DialogHeader>

        <div className="space-y-5 mt-2">
          <div className="flex items-center gap-2">
            <StatusBadge status={candidato.status} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            {candidato.email && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Mail className="w-4 h-4" />
                <span>{candidato.email}</span>
              </div>
            )}
            {candidato.telefone && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Phone className="w-4 h-4" />
                <span>{candidato.telefone}</span>
              </div>
            )}
            {candidato.educacao && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <GraduationCap className="w-4 h-4" />
                <span>{candidato.educacao}</span>
              </div>
            )}
            {candidato.created_curriculo && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="w-4 h-4" />
                <span>
                  {format(
                    new Date(candidato.created_curriculo),
                    "dd/MM/yyyy HH:mm",
                  )}
                </span>
              </div>
            )}
          </div>

          {candidato.resumo && (
            <>
              <Separator />
              <div>
                <h4 className="text-sm font-semibold mb-2">
                  Análise do Currículo
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {candidato.resumo}
                </p>
              </div>
            </>
          )}

          {candidato.pontos_fortes && (
            <div>
              <h4 className="text-sm font-semibold mb-2 flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-green-600" />
                Pontos Fortes
              </h4>
              <p className="text-sm text-muted-foreground mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 mt-1.5 shrink-0" />
                {candidato.pontos_fortes}
              </p>
            </div>
          )}

          {candidato.pontos_fracos && (
            <div>
              <h4 className="text-sm font-semibold mb-2 flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-amber-600" />
                Pontos Fracos
              </h4>
              <p className="text-sm text-muted-foreground mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                {candidato.pontos_fracos}
              </p>
            </div>
          )}

          {candidato.curriculoUrl && (
            <>
              <Separator />

              <div className="flex items-center gap-3">
                {candidato.status !== "Aprovado" && (
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleStatus(candidato.id, "Aprovado");
                    }}
                    variant="outline"
                    className="bg-green-600 hover:bg-green-700 text-white w-full cursor-pointer"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Aprovar
                  </Button>
                )}
                {candidato.status !== "Pendente" && (
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleStatus(candidato.id, "Pendente");
                    }}
                    variant="outline"
                    className="bg-amber-600 hover:bg-amber-700 text-white w-full cursor-pointer"
                  >
                    <Clock className="w-4 h-4 mr-2" />
                    Pendente
                  </Button>
                )}
                {candidato.status !== "Rejeitado" && (
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleStatus(candidato.id, "Rejeitado");
                    }}
                    variant="outline"
                    className="bg-red-600 hover:bg-red-700 text-white w-full cursor-pointer"
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Rejeitar
                  </Button>
                )}
              </div>
              <div>
                <Button variant="outline" className="w-full" asChild>
                  <a
                    href={apiUrl(candidato.curriculoUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Ver Currículo Original
                  </a>
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
