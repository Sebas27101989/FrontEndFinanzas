import { apiClient } from "./client";
import type { EntidadFinancieraCreate, EntidadFinancieraOut } from "../types/entidad";

export async function listarEntidades(): Promise<EntidadFinancieraOut[]> {
  const { data } = await apiClient.get<EntidadFinancieraOut[]>("/entidades-financieras");
  return data;
}

export async function crearEntidad(datos: EntidadFinancieraCreate): Promise<EntidadFinancieraOut> {
  const { data } = await apiClient.post<EntidadFinancieraOut>("/entidades-financieras", datos);
  return data;
}
