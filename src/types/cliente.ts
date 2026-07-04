// Espejo de app/schemas/cliente.py

export interface ClienteCreate {
  nombre: string;
  apellidos: string;
  dni: string;
  telefono?: string;
  correo?: string;
  direccion?: string;
  ingresos_mensuales: number;
}

export type ClienteUpdate = Partial<ClienteCreate>;

export interface ClienteOut extends ClienteCreate {
  id_cliente: number;
}
