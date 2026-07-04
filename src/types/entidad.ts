// Espejo de app/schemas/entidad_financiera.py

export interface EntidadFinancieraCreate {
  nombre: string;
  tipo_entidad: string;
  tasa_base?: number;
  estado: string;
}

export interface EntidadFinancieraOut extends EntidadFinancieraCreate {
  id_entidad: number;
}
