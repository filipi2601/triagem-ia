import React, { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router";
import {
  Users,
  Upload,
  TrendingUp,
  Clock,
  ArrowRight,
  CheckCircle,
} from "lucide-react";
import { motion } from "motion/react";
import ScoreRing from "@/components/candidates/ScoreRing";
import { apiFetch } from "@/lib/api";

function StatCard({ title, value, icon: Icon, color, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
    >
      <Card className="p-5 border-border/60">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              {title}
            </p>
            <p className="text-2xl font-bold mt-1 text-foreground">{value}</p>
          </div>
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}
          >
            <Icon className="w-5 h-5" />
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

export default function Dashboard() {
  const [candidatos, setCandidatos] = useState([]);

  useEffect(() => {
    async function fetchCandidatos() {
      try {
        const res = await apiFetch("/candidatos");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setCandidatos(data);
      } catch (error) {
        console.error("Erro ao buscar candidatos:", error);
      }
    }
    fetchCandidatos();
  }, []);

  const stats = {
    total: candidatos.length,
    analyzed: candidatos.filter((c) => c.status === "Analisado").length,
    approved: candidatos.filter((c) => c.status === "Aprovado").length,
    pending: candidatos.filter((c) => c.status === "Pendente").length,
  };

  const avgScore =
    candidatos.filter((c) => c.pontuacao != null).length > 0
      ? Math.round(
          candidatos
            .filter((c) => c.pontuacao != null)
            .reduce((sum, c) => sum + c.pontuacao, 0) /
            candidatos.filter((c) => c.pontuacao != null).length,
        )
      : 0;

  const recentCandidates = candidatos.slice(0, 5);

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">
            Dashboard
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Visão geral das análises de currículos
          </p>
        </div>
        <Button asChild className="shadow-md shadow-primary/20">
          <Link to="/analise">
            <Upload className="w-4 h-4 mr-2" />
            Analisar Currículo
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Total"
          value={stats.total}
          icon={Users}
          color="bg-primary/10 text-primary"
          delay={0}
        />
        <StatCard
          title="Pendentes"
          value={stats.pending}
          icon={Clock}
          color="bg-amber-50 text-amber-600"
          delay={0.05}
        />
        <StatCard
          title="Aprovados"
          value={stats.approved}
          icon={CheckCircle}
          color="bg-green-50 text-green-600"
          delay={0.1}
        />
        <StatCard
          title="Score Médio"
          value={avgScore}
          icon={TrendingUp}
          color="bg-accent/10 text-accent"
          delay={0.15}
        />
      </div>

      <Card className="border-border/60">
        <div className="p-5 border-b border-border/60 flex items-center justify-between">
          <h2 className="font-semibold text-foreground">Candidatos Recentes</h2>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/candidatos" className="text-xs text-muted-foreground">
              Ver todos <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Link>
          </Button>
        </div>
        {recentCandidates.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">
              Nenhum candidato ainda
            </p>
            <Button variant="outline" size="sm" className="mt-4" asChild>
              <Link to="/analise">Analisar primeiro currículo</Link>
            </Button>
          </div>
        ) : (
          <div className="divide-y divide-border/50">
            {recentCandidates.map((c) => (
              <div
                key={c.id}
                className="px-5 py-3.5 flex items-center justify-between hover:bg-secondary/30 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-foreground truncate">
                    {c.nome}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {c.cargo_pretendido || c.email}
                  </p>
                </div>
                {c.pontuacao != null && (
                  <ScoreRing score={c.pontuacao} size={40} strokeWidth={3} />
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
