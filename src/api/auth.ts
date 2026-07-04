import { apiClient } from "./client";
import type { Token, UsuarioLogin, UsuarioOut, UsuarioRegistro } from "../types/usuario";

export { extraerMensajeError } from "./errors";

/**
 * POST /auth/login
 * OJO: el backend usa OAuth2PasswordRequestForm, por lo tanto NO acepta
 * JSON aquí -- espera application/x-www-form-urlencoded (campos
 * "username" y "password"), no un body JSON como el resto de la API.
 */
export async function login(datos: UsuarioLogin): Promise<Token> {
  const form = new URLSearchParams();
  form.append("username", datos.username);
  form.append("password", datos.password);

  const { data } = await apiClient.post<Token>("/auth/login", form, {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });
  return data;
}

/**
 * POST /auth/registro
 * Este sí es JSON normal. Crea el usuario (rol "cliente" por defecto)
 * y su perfil de cliente asociado en un solo paso.
 */
export async function registrar(datos: UsuarioRegistro): Promise<UsuarioOut> {
  const { data } = await apiClient.post<UsuarioOut>("/auth/registro", datos);
  return data;
}

/**
 * GET /auth/yo
 * Requiere el Bearer token (el interceptor de client.ts ya lo agrega).
 */
export async function obtenerUsuarioActual(): Promise<UsuarioOut> {
  const { data } = await apiClient.get<UsuarioOut>("/auth/yo");
  return data;
}

