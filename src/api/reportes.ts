import { apiClient } from "./client";

async function descargarPdf(url: string, nombreArchivo: string): Promise<void> {
  const response = await apiClient.get(url, { responseType: "blob" });
  const blobUrl = window.URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }));
  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = nombreArchivo;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(blobUrl);
}

export function descargarResumenPdf(idCredito: number) {
  return descargarPdf(`/reportes/creditos/${idCredito}/resumen.pdf`, `Resumen_Credito_${idCredito}.pdf`);
}

export function descargarCronogramaPdf(idCredito: number) {
  return descargarPdf(`/reportes/creditos/${idCredito}/cronograma.pdf`, `Cronograma_Credito_${idCredito}.pdf`);
}
