import React, { useState, useEffect } from "react";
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
import { Input } from "../components/ui/input";
import { toast, Toaster } from "sonner";
import { apiUrl } from "@/lib/api";

export default function Login() {
  const handleLogin = async (e) => {
    e.preventDefault();
    const email = e.target.email.value;
    const password = e.target.password.value;

    try {
      const res = await fetch(apiUrl("/auth/login"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) throw new Error("Erro ao fazer login");
      const data = await res.json();
      localStorage.setItem("token", data.token);
      localStorage.setItem("token", data.access_token);
      localStorage.setItem("user", JSON.stringify(data.user));

      toast.success(`Bem-vindo, ${data.user.nome}!`);

      window.location.href = "/";
    } catch (err) {
      toast.error("Erro ao fazer login");
    }
  };
  return (
    <div className="bg-slate-200 min-h-screen flex items-center justify-center">
      <Toaster position="top-center" />
      <div className="p-6 lg:p-8 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-bold mb-2">
            Bem-vindo ao Análise de Currículos
          </h1>
          <p className="text-muted-foreground">
            Faça login para acessar o painel de controle e gerenciar seus
            candidatos.
          </p>
        </motion.div>
        <motion.div className="bg-white rounded-xl shadow-lg p-6 max-w-md mx-auto">
          <form onSubmit={handleLogin}>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1" htmlFor="email">
                Email
              </label>
              <Input placeholder="Digite seu e-mail" name="email" type="email" required />
            </div>
            <div className="mb-4">
              <label
                className="block text-sm font-medium mb-1"
                htmlFor="password"
              >
                Senha
              </label>
              <Input placeholder="Digite sua senha" name="password" type="password" required />
            </div>
            <Button type="submit" className="w-full cursor-pointer">
              Entrar
            </Button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
