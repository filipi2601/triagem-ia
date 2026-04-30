import React from "react";
import { Card } from "@/components/ui/card";
import {
  Mail,
  Phone,
  Briefcase,
  GraduationCap,
  Trash,
  Pen,
} from "lucide-react";
import { motion } from "motion/react";
import { format } from "date-fns";

export default function UserCard({
  usuarioLogado,
  usuario,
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
      <Card className="p-5 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 border border-border/60 group">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2.5">
              <div className="flex flex-1 gap-1 flex-col">
                <h3 className="font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                  {usuario.nome}
                </h3>
                {usuario.email && (
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Mail className="w-3 h-3" /> {usuario.email}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {(usuarioLogado.role == "ADMIN" ||
                  usuarioLogado.email == usuario.email) && (
                  <button
                    onClick={() => onClick(usuario)}
                    className="cursor-pointer p-2 border-border/50 rounded-md bg-gray-100 text-muted-foreground hover:text-amber-400 hover:bg-amber-400/10 transition-colors"
                  >
                    <Pen className="w-4 h-4" />
                  </button>
                )}
                {usuarioLogado.role == "ADMIN" &&
                  usuario.email !== usuarioLogado.email && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(usuario.id);
                      }}
                      className="cursor-pointer p-2 border-border/50 rounded-md bg-gray-100 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                    >
                      <Trash className="w-4 h-4" />
                    </button>
                  )}
              </div>
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
