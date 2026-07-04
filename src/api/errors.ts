/** Extrae un mensaje de error legible desde una respuesta de FastAPI. */
export function extraerMensajeError(error: unknown): string {
  const err = error as { response?: { data?: { detail?: unknown } } };
  const detail = err.response?.data?.detail;

  if (typeof detail === "string") return detail;

  if (Array.isArray(detail)) {
    // Errores de validación de Pydantic: [{msg, loc}, ...]
    return detail.map((d: { msg?: string }) => d.msg).join(". ");
  }

  return "Ocurrió un error inesperado. Intenta nuevamente.";
}
