import React, { useState, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Upload,
  FileText,
  Loader2,
  CheckCircle,
  Sparkles,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import ScoreRing from "@/components/candidates/ScoreRing";
import { useNavigate } from "react-router";
import { toast, Toaster } from "sonner";
import { formatPhone } from "../lib/utils";
import { apiFetch } from "@/lib/api";

export default function AnalyzeResume() {
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    telefone: "",
    cargo_pretendido: "",
  });
  const [analysisResult, setAnalysisResult] = useState(null);
  const [step, setStep] = useState("upload");
  const navigate = useNavigate();

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) setFile(droppedFile);
  }, []);

  const handleFileChange = (e) => {
    if (e.target.files[0]) setFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!file) return toast.error("Envie um currículo");
    if (!formData.nome.trim()) return toast.error("Preencha o nome");
    if (!formData.email.trim()) return toast.error("Preencha o email");
    try {
      setStep("analyzing");

      const form = new FormData();

      form.append("file", file);
      form.append("nome", formData.nome);
      form.append("email", formData.email);
      form.append("telefone", formData.telefone);
      form.append("cargo_pretendido", formData.cargo_pretendido);

      const response = await apiFetch("/curriculo/upload", {
        method: "POST",
        body: form,
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || "Erro no servidor");
      }

      if (data.reanalise) {
        toast.info(
          "Este e-mail já tinha um currículo. A análise anterior foi substituída.",
        );
      }

      setAnalysisResult({
        nome: data.candidato.nome,
        cargo_pretendido: data.candidato.cargo_pretendido,
        score: data.analise.pontuacao,
        resumo: data.analise.resumo,
        pontos_fortes: data.analise.pontos_fortes,
        pontos_fracos: data.analise.pontos_fracos,
        educacao: data.analise.educacao,
      });

      setStep("result");
    } catch (error) {
      toast.error(error.message || "Erro ao analisar currículo");
      console.error(error);
      setStep("upload");
    }
  };

  const reset = () => {
    setFile(null);
    setFormData({ nome: "", email: "", telefone: "", cargo_pretendido: "" });
    setAnalysisResult(null);
    setStep("upload");
  };

  return (
    <div className="p-6 lg:p-8 max-w-3xl mx-auto">
      <Toaster position="top-center" />

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground tracking-tight">
          Analisar Currículo
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Envie um currículo e nossa IA fará a análise completa
        </p>
      </div>

      <AnimatePresence mode="wait">
        {step === "upload" && (
          <motion.div
            key="upload"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <form onSubmit={handleSubmit} className="space-y-6">
              <Card
                className={`p-8 border-2 border-dashed transition-all duration-300 text-center cursor-pointer ${
                  dragOver
                    ? "border-primary bg-primary/5"
                    : file
                      ? "border-green-400 bg-green-50/50"
                      : "border-border hover:border-primary/40"
                }`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => document.getElementById("file-input").click()}
              >
                <input
                  id="file-input"
                  type="file"
                  accept=".pdf,.docx"
                  className="hidden"
                  onChange={handleFileChange}
                />
                {file ? (
                  <div className="flex items-center justify-center gap-3">
                    <FileText className="w-8 h-8 text-green-600" />
                    <div className="text-left">
                      <p className="text-sm font-medium text-foreground">
                        {file.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {(file.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="ml-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFile(null);
                      }}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <>
                    <Upload className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
                    <p className="text-sm font-medium text-foreground">
                      Arraste o currículo aqui
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      ou clique para selecionar • PDF ou DOCX
                    </p>
                  </>
                )}
              </Card>

              <Card className="p-5 border-border/60 space-y-4">
                <h3 className="text-sm font-semibold text-foreground">
                  Dados do Candidato
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs">Nome *</Label>
                    <Input
                      placeholder="Nome completo"
                      value={formData.nome}
                      onChange={(e) =>
                        setFormData({ ...formData, nome: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Email *</Label>
                    <Input
                      type="email"
                      placeholder="email@exemplo.com"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Telefone</Label>
                    <Input
                      placeholder="(00) 00000-0000"
                      value={formData.telefone}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          telefone: formatPhone(e.target.value),
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Cargo Pretendido</Label>
                    <Input
                      placeholder="Ex: Desenvolvedor Full Stack"
                      value={formData.cargo_pretendido}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          cargo_pretendido: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
              </Card>

              <Button
                type="submit"
                className="w-full shadow-md shadow-primary/20 cursor-pointer"
                size="lg"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Analisar com IA
              </Button>
            </form>
          </motion.div>
        )}

        {step === "analyzing" && (
          <motion.div
            key="analyzing"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-20"
          >
            <div className="relative">
              <Loader2 className="w-12 h-12 text-primary animate-spin" />
            </div>
            <p className="mt-6 text-lg font-semibold text-foreground">
              Analisando currículo...
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Isso pode levar alguns segundos
            </p>
          </motion.div>
        )}

        {step === "result" && analysisResult && (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <Card className="p-6 border-border/60">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <h3 className="text-lg font-bold text-foreground">
                      Análise Concluída
                    </h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {analysisResult.nome} —{" "}
                    {analysisResult.cargo_pretendido ||
                      "Cargo não especificado"}
                  </p>
                </div>
                <ScoreRing
                  score={analysisResult.score}
                  size={72}
                  strokeWidth={5}
                />
              </div>

              <p className="text-sm text-muted-foreground leading-relaxed">
                {analysisResult.resumo}
              </p>
            </Card>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Card className="p-5 border-border/60">
                <h4 className="text-sm font-semibold mb-3 flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-green-600" /> Pontos
                  Fortes
                </h4>
                <p className="text-sm text-muted-foreground">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 mt-1.5 shrink-0" />
                  {analysisResult.pontos_fortes}
                </p>
              </Card>

              <Card className="p-5 border-border/60">
                <h4 className="text-sm font-semibold mb-3 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" /> Pontos a
                  Melhorar
                </h4>
                <p className="text-sm text-muted-foreground">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                  {analysisResult.pontos_fracos}
                </p>
              </Card>
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1 cursor-pointer"
                onClick={reset}
              >
                Analisar Outro
              </Button>
              <Button
                className="flex-1 cursor-pointer"
                onClick={() => navigate("/candidatos")}
              >
                Ver Candidatos
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
