// Espejo de app/schemas/vehiculo.py

export type Moneda = "PEN" | "USD";
export type EstadoVehiculo = "Nuevo" | "Seminuevo" | "Antiguo";

export interface VehiculoCreate {
  marca: string;
  modelo: string;
  anio: number;
  precio: number;
  moneda: Moneda;
  estado: EstadoVehiculo;
}

export type VehiculoUpdate = Partial<VehiculoCreate>;

export interface VehiculoOut extends VehiculoCreate {
  id_vehiculo: number;
}
