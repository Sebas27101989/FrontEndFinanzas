import { apiClient } from "./client";
import type { VehiculoCreate, VehiculoOut, VehiculoUpdate } from "../types/vehiculo";

export async function listarVehiculos(q?: string): Promise<VehiculoOut[]> {
  const { data } = await apiClient.get<VehiculoOut[]>("/vehiculos", { params: q ? { q } : {} });
  return data;
}

export async function crearVehiculo(datos: VehiculoCreate): Promise<VehiculoOut> {
  const { data } = await apiClient.post<VehiculoOut>("/vehiculos", datos);
  return data;
}

export async function actualizarVehiculo(id: number, datos: VehiculoUpdate): Promise<VehiculoOut> {
  const { data } = await apiClient.put<VehiculoOut>(`/vehiculos/${id}`, datos);
  return data;
}

export async function eliminarVehiculo(id: number): Promise<void> {
  await apiClient.delete(`/vehiculos/${id}`);
}
