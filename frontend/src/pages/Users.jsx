import React, { useState, useMemo, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Users as UserIcon, User } from "lucide-react";
import { Link } from "react-router";
import { motion } from "motion/react";
import { toast, Toaster } from "sonner";
import UserCard from "../components/users/UserCard";
import UserModal from "../components/users/UserModal";
import { useAuth } from "../context/AuthContext";

export default function Users() {
  const { user: usuarioLogado } = useAuth();
  const token = localStorage.getItem("token");
  const [modalMode, setModalMode] = useState("edit");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [usuarios, setUsuarios] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const selectedUsuario = usuarios.find((u) => u.id === selectedId);
  const fetchUsuarios = async () => {
    try {
      const res = await fetch("http://localhost:3000/users", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      setUsuarios(data);
    } catch (error) {
      console.error("Erro ao buscar usuários:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsuarios();
  }, []);

  const filtered = useMemo(() => {
    let result = [...usuarios];

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (c) =>
          c.nome?.toLowerCase().includes(q) ||
          c.email?.toLowerCase().includes(q),
      );
    }
    return result;
  }, [usuarios, search]);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "user",
  });

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:3000/users/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error("Erro ao criar");
      const novoUsuario = await res.json();
      setUsuarios((prev) => [...prev, novoUsuario]);
      toast.success("Usuário criado com sucesso!");
      setFormData({ name: "", email: "", password: "", role: "USER" });
      setModalMode(null);
    } catch (error) {
      toast.error("Erro ao criar usuário");
      console.error("Erro ao criar usuário:", error);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch(`http://localhost:3000/users/${selectedId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error("Erro ao atualizar");

      toast.success("Usuário atualizado com sucesso!");

      const usuarioAtualizado = await res.json();

      setUsuarios((prev) =>
        prev.map((u) => (u.id === selectedId ? usuarioAtualizado : u)),
      );
      setModalMode(null);
      setSelectedId(null);
    } catch (err) {
      toast.error("Erro ao atualizar usuário");
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`http://localhost:3000/users/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error("Erro ao deletar");

      setUsuarios((prev) => prev.filter((u) => u.id !== id));
      toast.success("Usuário deletado com sucesso!");
    } catch (err) {
      console.error(err);
      toast.error("Erro ao deletar usuário");
    }
  };

  useEffect(() => {
    if (selectedId && selectedUsuario) {
      setFormData({
        name: selectedUsuario.nome || "",
        email: selectedUsuario.email || "",
        password: "",
        role: selectedUsuario.role || "user",
      });
    } else {
      setFormData({ name: "", email: "", password: "", role: "user" });
    }
  }, [selectedId, selectedUsuario]);

  return (
    <div className="p-2 md:p-6 lg:p-8 max-w-6xl mx-auto">
      <Toaster position="top-center" />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">
            Usuários
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {usuarios.length} usuário{usuarios.length !== 1 ? "s" : ""}{" "}
            cadastrado{usuarios.length !== 1 ? "s" : ""}
          </p>
        </div>
        {usuarioLogado.role === "ADMIN" && (
          <Button
            className="shadow-md shadow-primary/20 cursor-pointer"
            onClick={() => {
              setSelectedId(null);
              setModalMode("create");
            }}
          >
            <User className="w-4 h-4 mr-2" />
            Novo Usuário
          </Button>
        )}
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
          <UserIcon className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
          <p className="text-lg font-medium text-foreground">
            {usuarios.length === 0
              ? "Nenhum usuário ainda"
              : "Nenhum resultado encontrado"}
          </p>
        </motion.div>
      ) : (
        <div className="grid gap-3">
          {filtered.map((usuario, i) => (
            <UserCard
              key={usuario.id}
              usuarioLogado={usuarioLogado}
              usuario={usuario}
              onClick={() => {
                setSelectedId(usuario.id);
                setModalMode("edit");
              }}
              handleDelete={handleDelete}
              index={i}
            />
          ))}
        </div>
      )}
      <UserModal
        usuario={selectedUsuario}
        mode={modalMode}
        open={modalMode === "create" || !!selectedId}
        formData={formData}
        setFormData={setFormData}
        handleCreate={handleCreate}
        handleUpdate={handleUpdate}
        onClose={() => {
          setSelectedId(null);
          setModalMode(null);
        }}
      />
    </div>
  );
}
