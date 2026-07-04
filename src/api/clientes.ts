import { apiClient } from "./client";
import type { ClienteCreate, ClienteOut, ClienteUpdate } from "../types/cliente";

export async function listarClientes(q?: string): Promise<ClienteOut[]> {
  const { data } = await apiClient.get<ClienteOut[]>("/clientes", { params: q ? { q } : {} });
  return data;
}

export async function crearCliente(datos: ClienteCreate): Promise<ClienteOut> {
  const { data } = await apiClient.post<ClienteOut>("/clientes", datos);
  return data;
}

export async function actualizarCliente(id: number, datos: ClienteUpdate): Promise<ClienteOut> {
  const { data } = await apiClient.put<ClienteOut>(`/clientes/${id}`, datos);
  return data;
}

export async function eliminarCliente(id: number): Promise<void> {
  await apiClient.delete(`/clientes/${id}`);
}
