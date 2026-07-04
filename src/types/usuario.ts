// Espejo exacto de app/schemas/usuario.py del backend.
// Si el backend cambia un campo, actualiza aquí también.

export interface UsuarioRegistro {
  username: string; // min 3, max 50
  password: string; // min 8
  nombre: string;
  apellidos: string;
  dni: string; // exactamente 8 dígitos
  telefono?: string;
  correo?: string;
  direccion?: string;
  ingresos_mensuales: number; // >= 0
}

export interface UsuarioLogin {
  username: string;
  password: string;
}

export interface UsuarioOut {
  id_usuario: number;
  username: string;
  rol: string;
  estado: string;
}

export interface Token {
  access_token: string;
  token_type: string;
}

// Forma en la que FastAPI devuelve errores (detail: string | objeto de validación)
export interface ApiError {
  detail: string | { msg: string; loc: (string | number)[] }[];
}
