import { useState } from "react";
import { FileText, TrendingUp, Download, AlertCircle } from "lucide-react";
import { descargarResumenPdf, descargarCronogramaPdf } from "../api/reportes";
import { extraerMensajeError } from "../api/errors";

export function Reportes() {
  const [idCredito, setIdCredito] = useState("");
  const [descargando, setDescargando] = useState<"resumen" | "cronograma" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleDescargar(tipo: "resumen" | "cronograma") {
    const id = Number(idCredito);
    if (!id || id <= 0) {
      setError("Ingresa un ID de crédito válido.");
      return;
    }
    setError(null);
    setDescargando(tipo);
    try {
      if (tipo === "resumen") {
        await descargarResumenPdf(id);
      } else {
        await descargarCronogramaPdf(id);
      }
    } catch (err) {
      setError(extraerMensajeError(err));
    } finally {
      setDescargando(null);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Reportes y Exportación</h1>
      <p className="mt-1 text-sm text-slate-500">Genere y descargue reportes financieros en PDF</p>

      <div className="mt-6 max-w-xl rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">ID del Crédito</h2>
        <p className="mb-3 text-sm text-slate-500">
          Ingresa el ID del crédito registrado (visible al guardarlo desde el simulador o en la base de datos).
        </p>
        <input
          type="number"
          value={idCredito}
          onChange={(e) => setIdCredito(e.target.value)}
          placeholder="Ej. 1"
          className="w-full rounded-lg bg-slate-100 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
        />

        {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <ReporteCard
            icono={<FileText size={18} />}
            color="bg-blue-100 text-blue-600"
            titulo="Cronograma de Pagos"
            descripcion="Tabla de amortización detallada del crédito"
            cargando={descargando === "cronograma"}
            onDescargar={() => handleDescargar("cronograma")}
          />
          <ReporteCard
            icono={<TrendingUp size={18} />}
            color="bg-purple-100 text-purple-600"
            titulo="Resumen del Crédito"
            descripcion="Condiciones e indicadores financieros (VAN, TIR, TCEA)"
            cargando={descargando === "resumen"}
            onDescargar={() => handleDescargar("resumen")}
          />
        </div>
      </div>

      <div className="mt-6 flex max-w-xl items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
        <AlertCircle size={20} className="mt-0.5 shrink-0 text-amber-600" />
        <div className="text-sm text-amber-800">
          <p className="font-semibold">Nota para el equipo de backend</p>
          <p className="mt-1">
            Tu mockup original tenía 4 tarjetas ("Indicadores Financieros" y "Historial de Simulaciones" además de
            estas dos), pero el backend solo expone{" "}
            <code className="rounded bg-amber-100 px-1">GET /reportes/creditos/&#123;id&#125;/resumen.pdf</code> y{" "}
            <code className="rounded bg-amber-100 px-1">GET /reportes/creditos/&#123;id&#125;/cronograma.pdf</code>.
            El PDF de "Resumen" ya incluye los indicadores (VAN/TIR/TCEA), así que cubre esa tarjeta. Para
            "Historial de Simulaciones" se necesitaría un endpoint que liste simulaciones o créditos guardados.
          </p>
        </div>
      </div>
    </div>
  );
}

function ReporteCard({
  icono,
  color,
  titulo,
  descripcion,
  cargando,
  onDescargar,
}: {
  icono: React.ReactNode;
  color: string;
  titulo: string;
  descripcion: string;
  cargando: boolean;
  onDescargar: () => void;
}) {
  return (
    <div className="rounded-xl border border-slate-200 p-4">
      <div className={`mb-3 flex h-9 w-9 items-center justify-center rounded-lg ${color}`}>{icono}</div>
      <p className="text-sm font-semibold text-slate-900">{titulo}</p>
      <p className="mt-1 text-xs text-slate-500">{descripcion}</p>
      <button
        onClick={onDescargar}
        disabled={cargando}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
      >
        <Download size={15} />
        {cargando ? "Descargando..." : "Descargar PDF"}
      </button>
    </div>
  );
}
