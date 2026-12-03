import React, { useState, useMemo, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Users, Upload, SlidersHorizontal } from "lucide-react";
import { Link } from "react-router";
import { motion } from "motion/react";
import CandidateCard from "@/components/candidates/CandidateCard";
import CandidateDetailModal from "@/components/candidates/CandidateDetailModal";
import { toast, Toaster } from "sonner";
import { apiFetch } from "@/lib/api";

export default function Candidates() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("recent");
  const [selectedId, setSelectedId] = useState(null);
  const [candidatos, setCandidatos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const selectedCandidato = candidatos.find(c => c.id === selectedId);

  useEffect(() => {
    async function fetchCandidatos() {
      try {
        const res = await apiFetch("/candidatos");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setCandidatos(data);
      } catch (error) {
        console.error("Erro ao buscar candidatos:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchCandidatos();
  }, []);

  const filtered = useMemo(() => {
    let result = [...candidatos];

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (c) =>
          c.nome?.toLowerCase().includes(q) ||
          c.email?.toLowerCase().includes(q) ||
          c.cargo_pretendido?.toLowerCase().includes(q),
      );
    }

    if (statusFilter !== "all") {
      result = result.filter((c) => c.status === statusFilter);
    }

    if (sortBy === "score_high")
      result.sort((a, b) => (b.pontuacao || 0) - (a.pontuacao || 0));
    else if (sortBy === "score_low")
      result.sort((a, b) => (a.pontuacao || 0) - (b.pontuacao || 0));
    else if (sortBy === "name")
      result.sort((a, b) => (a.nome || "").localeCompare(b.nome || ""));

    return result;
  }, [candidatos, search, statusFilter, sortBy]);

  const handleDelete = async (id) => {
    try {
      const res = await apiFetch(`/candidatos/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Erro ao deletar");

      setCandidatos((prev) => prev.filter((c) => c.id !== id));
      toast.success("Candidato deletado com sucesso!");
    } catch (err) {
      console.error(err);
      toast.error("Erro ao deletar candidato");
    }
  };

  const handleStatus = async (id, status) => {
    try {
      const res = await apiFetch(`/candidatos/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (!res.ok) throw new Error("Erro ao atualizar status");

      setCandidatos((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status } : c)),
      );

      toast.success("Status atualizado com sucesso!");
    } catch (err) {
      toast.error("Erro ao atualizar status");
      console.error(err);
    }
  };

  return (
    <div className="p-2 md:p-6 lg:p-8 max-w-6xl mx-auto">
      <Toaster position="top-center" />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">
            Candidatos
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {candidatos.length} candidato{candidatos.length !== 1 ? "s" : ""}{" "}
            cadastrado{candidatos.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Button asChild className="shadow-md shadow-primary/20">
          <Link to="/analise">
            <Upload className="w-4 h-4 mr-2" />
            Novo Currículo
          </Link>
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome, email ou cargo..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-35">
              <SlidersHorizontal className="w-3.5 h-3.5 mr-1.5" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="Pendente">Pendentes</SelectItem>
              {/* <SelectItem value="Analisado">Analisados</SelectItem> */}
              <SelectItem value="Aprovado">Aprovados</SelectItem>
              <SelectItem value="Rejeitado">Rejeitados</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-37.5">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recent">Mais recentes</SelectItem>
              <SelectItem value="score_high">Maior score</SelectItem>
              <SelectItem value="score_low">Menor score</SelectItem>
              <SelectItem value="name">Nome A-Z</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-20"
        >
          <Users className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
          <p className="text-lg font-medium text-foreground">
            {candidatos.length === 0
              ? "Nenhum candidato ainda"
              : "Nenhum resultado encontrado"}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            {candidatos.length === 0
              ? "Comece analisando o primeiro currículo"
              : "Tente ajustar os filtros de busca"}
          </p>
          {candidatos.length === 0 && (
            <Button className="mt-4" asChild>
              <Link to="/analise">Analisar Currículo</Link>
            </Button>
          )}
        </motion.div>
      ) : (
        <div className="grid gap-3">
          {filtered.map((candidato, i) => (
            <CandidateCard
              key={candidato.id}
              candidato={candidato}
              onClick={() => setSelectedId(candidato.id)}
              handleDelete={handleDelete}
              index={i}
            />
          ))}
        </div>
      )}

      <CandidateDetailModal
        candidato={selectedCandidato}
        open={!!selectedId}
        handleStatus={handleStatus}
        onClose={() => setSelectedId(null)}
      />
    </div>
  );
}
