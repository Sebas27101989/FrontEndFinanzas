// Espejo de app/schemas/simulacion.py

export type TipoTasa = "Nominal" | "Efectiva";
export type TipoGracia = "Ninguno" | "Total" | "Parcial";
export type FrecuenciaCapitalizacion =
  | "Diaria"
  | "Mensual"
  | "Bimestral"
  | "Trimestral"
  | "Cuatrimestral"
  | "Semestral"
  | "Anual";

export interface SimulacionInput {
  precio_vehiculo: number;
  cuota_inicial: number;
  moneda: "PEN" | "USD";

  tasa_interes: number;
  tipo_tasa: TipoTasa;
  frecuencia_capitalizacion?: FrecuenciaCapitalizacion;

  plazo_meses: number;
  cuota_balon_pct: number;

  tipo_gracia: TipoGracia;
  meses_gracia: number;

  seguro_vehicular_mensual: number;
  seguro_desgravamen_mensual: number;
  gastos_administrativos: number;

  tasa_descuento_van?: number;

  fecha_inicio: string; // YYYY-MM-DD
}

export interface CuotaOut {
  numero_cuota: number;
  fecha_pago: string;
  cuota: number;
  interes: number;
  amortizacion: number;
  saldo: number;
  seguro_vehicular: number;
  seguro_desgravamen: number;
  total: number;
  es_periodo_gracia: boolean;
  es_cuota_balon: boolean;
}

export interface IndicadoresOut {
  monto_financiado: number;
  cuota_regular: number;
  cuota_balon_monto: number;
  total_pagado: number;
  total_intereses: number;
  costos_adicionales: number;
  van: number;
  tir_mensual: number;
  tir_anual: number;
  tcea: number;
}

export interface SimulacionResultado {
  cronograma: CuotaOut[];
  indicadores: IndicadoresOut;
}
