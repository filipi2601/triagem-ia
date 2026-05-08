import React, { useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectItem,
  SelectContent,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Input } from "../ui/input";

export default function UserModal({
  usuario,
  mode,
  open,
  handleCreate,
  handleUpdate,
  formData,
  setFormData,
  onClose,
}) {
  useEffect(() => {
    if (mode === "edit" && usuario) {
      setFormData({
        name: usuario.nome || "",
        email: usuario.email || "",
        password: "",
        role: usuario.role || "USER",
      });
    }

    if (mode === "create") {
      setFormData({
        name: "",
        email: "",
        password: "",
        role: "USER",
      });
    }
  }, [mode, setFormData, usuario]);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl text-left">
            {mode === "create" ? "Novo usuário" : "Editar usuário"}
          </DialogTitle>
        </DialogHeader>
        <Separator />
        <div className="space-y-5 mt-2">
          <form onSubmit={mode === "edit" ? handleUpdate : handleCreate}>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1" htmlFor="name">
                Nome
              </label>
              <Input
                type="text"
                id="name"
                placeholder="Digite seu nome"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
              />
            </div>
            {mode === "create" && (
              <div className="mb-4">
                <label
                  className="block text-sm font-medium mb-1"
                  htmlFor="email"
                >
                  Email
                </label>
                <Input
                  type="email"
                  id="email"
                  placeholder="Digite seu email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                />
              </div>
            )}
            <div className="mb-4">
              <label
                className="block text-sm font-medium mb-1"
                htmlFor="password"
              >
                Senha
              </label>
              <Input
                type="password"
                id="password"
                placeholder="Digite sua senha"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
              />
            </div>
            {mode === "create" && (
              <>
                <div className="mb-4">
                  <label
                    className="block text-sm font-medium mb-1"
                    htmlFor="role"
                  >
                    Função
                  </label>
                  <Select
                    id="role"
                    value={formData.role}
                    onValueChange={(value) =>
                      setFormData({ ...formData, role: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione uma função" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ADMIN">Administrador</SelectItem>
                      <SelectItem value="USER">Usuário</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}
            <Button type="submit" className="w-full cursor-pointer">
              {mode === "edit" ? "Salvar Alterações" : "Criar Usuário"}
            </Button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
