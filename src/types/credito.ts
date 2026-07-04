// Espejo de app/schemas/credito.py
import type { CuotaOut, IndicadoresOut, SimulacionInput } from "./simulacion";

export interface CreditoCreate extends SimulacionInput {
  id_cliente: number;
  id_vehiculo: number;
  id_entidad: number;
}

export interface CreditoOut {
  id_credito: number;
  id_cliente: number;
  id_vehiculo: number;
  id_entidad: number;
  monto_financiado: number;
  cuota_inicial: number;
  tipo_moneda: string;
  tipo_tasa: string;
  tasa_interes: number;
  plazo_meses: number;
  tipo_gracia: string;
  meses_gracia: number;
  cuota_balon_pct: number;
  estado: string;
  fecha_registro: string;
}

export interface CreditoDetalle {
  credito: CreditoOut;
  cronograma: CuotaOut[];
  indicadores: IndicadoresOut;
}
