import { apiClient } from "./client";
import type { SimulacionInput, SimulacionResultado } from "../types/simulacion";
import type { CreditoCreate, CreditoDetalle } from "../types/credito";

/** POST /simulador/simular — cálculo en memoria, no persiste nada. */
export async function simularCredito(datos: SimulacionInput): Promise<SimulacionResultado> {
  const { data } = await apiClient.post<SimulacionResultado>("/simulador/simular", datos);
  return data;
}

/** POST /creditos — recalcula y además persiste el crédito en la base de datos. */
export async function registrarCredito(datos: CreditoCreate): Promise<CreditoDetalle> {
  const { data } = await apiClient.post<CreditoDetalle>("/creditos", datos);
  return data;
}

/** GET /creditos/{id} — detalle completo de un crédito ya registrado. */
export async function obtenerCredito(id: number): Promise<CreditoDetalle> {
  const { data } = await apiClient.get<CreditoDetalle>(`/creditos/${id}`);
  return data;
}
