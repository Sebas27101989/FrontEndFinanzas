import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { login as loginRequest, obtenerUsuarioActual } from "../api/auth";
import type { UsuarioLogin, UsuarioOut } from "../types/usuario";

interface AuthContextType {
  usuario: UsuarioOut | null;
  cargando: boolean;
  iniciarSesion: (datos: UsuarioLogin) => Promise<void>;
  cerrarSesion: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<UsuarioOut | null>(null);
  const [cargando, setCargando] = useState(true);

  // Al cargar la app, si hay un token guardado, intenta recuperar la sesión.
  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (!token) {
      setCargando(false);
      return;
    }
    obtenerUsuarioActual()
      .then(setUsuario)
      .catch(() => localStorage.removeItem("access_token"))
      .finally(() => setCargando(false));
  }, []);

  async function iniciarSesion(datos: UsuarioLogin) {
    const token = await loginRequest(datos);
    localStorage.setItem("access_token", token.access_token);
    const usuarioActual = await obtenerUsuarioActual();
    setUsuario(usuarioActual);
  }

  function cerrarSesion() {
    localStorage.removeItem("access_token");
    setUsuario(null);
  }

  return (
    <AuthContext.Provider value={{ usuario, cargando, iniciarSesion, cerrarSesion }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}
