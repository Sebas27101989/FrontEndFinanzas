import { useState, type FormEvent } from "react";
import { Calculator, FileSpreadsheet, TrendingUp } from "lucide-react";
import { simularCredito } from "../api/creditos";
import { extraerMensajeError } from "../api/errors";
import type { SimulacionInput, SimulacionResultado, TipoTasa, TipoGracia, FrecuenciaCapitalizacion } from "../types/simulacion";

type Tab = "parametros" | "cronograma" | "indicadores";

const FORM_INICIAL: SimulacionInput = {
  precio_vehiculo: 85000,
  cuota_inicial: 17000,
  moneda: "PEN",
  tasa_interes: 12.5,
  tipo_tasa: "Efectiva",
  frecuencia_capitalizacion: undefined,
  plazo_meses: 60,
  cuota_balon_pct: 15,
  tipo_gracia: "Ninguno",
  meses_gracia: 0,
  seguro_vehicular_mensual: 0,
  seguro_desgravamen_mensual: 0,
  gastos_administrativos: 0,
  tasa_descuento_van: undefined,
  fecha_inicio: new Date().toISOString().slice(0, 10),
};

export function Simulador() {
  const [tab, setTab] = useState<Tab>("parametros");
  const [form, setForm] = useState<SimulacionInput>(FORM_INICIAL);
  const [resultado, setResultado] = useState<SimulacionResultado | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  const montoFinanciar = Math.max(form.precio_vehiculo - form.cuota_inicial, 0);

  function actualizar<K extends keyof SimulacionInput>(campo: K, valor: SimulacionInput[K]) {
    setForm((prev) => ({ ...prev, [campo]: valor }));
  }

  async function handleSimular(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setCargando(true);
    try {
      const resultado = await simularCredito(form);
      setResultado(resultado);
      setTab("cronograma");
    } catch (err) {
      setError(extraerMensajeError(err));
    } finally {
      setCargando(false);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Simulador de Créditos</h1>
      <p className="mt-1 text-sm text-slate-500">Simule créditos vehiculares con diferentes parámetros</p>

      <div className="mt-6 mb-6 inline-flex rounded-full bg-slate-100 p-1">
        <TabButton activo={tab === "parametros"} onClick={() => setTab("parametros")} icono={<Calculator size={15} />}>
          Parámetros
        </TabButton>
        <TabButton
          activo={tab === "cronograma"}
          onClick={() => resultado && setTab("cronograma")}
          icono={<FileSpreadsheet size={15} />}
          deshabilitado={!resultado}
        >
          Cronograma
        </TabButton>
        <TabButton
          activo={tab === "indicadores"}
          onClick={() => resultado && setTab("indicadores")}
          icono={<TrendingUp size={15} />}
          deshabilitado={!resultado}
        >
          Indicadores
        </TabButton>
      </div>

      {tab === "parametros" && (
        <form onSubmit={handleSimular} className="max-w-2xl rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-semibold text-slate-900">Configuración del Crédito</h2>
          <p className="mb-4 text-sm text-slate-500">Configure los parámetros para la simulación</p>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Campo
                label="Precio del Vehículo"
                type="number"
                value={form.precio_vehiculo}
                onChange={(v) => actualizar("precio_vehiculo", Number(v))}
              />
              <Campo
                label="Cuota Inicial"
                type="number"
                value={form.cuota_inicial}
                onChange={(v) => actualizar("cuota_inicial", Number(v))}
              />
            </div>

            <div className="rounded-lg bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-900">
              Monto a Financiar: {form.moneda === "PEN" ? "S/" : "$"} {montoFinanciar.toLocaleString()}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Campo
                label="Tasa de Interés (%)"
                type="number"
                step="0.01"
                value={form.tasa_interes}
                onChange={(v) => actualizar("tasa_interes", Number(v))}
              />
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-900">Tipo de Tasa</label>
                <select
                  value={form.tipo_tasa}
                  onChange={(e) => actualizar("tipo_tasa", e.target.value as TipoTasa)}
                  className="w-full rounded-lg bg-slate-100 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="Efectiva">Efectiva (TEA)</option>
                  <option value="Nominal">Nominal (TNA)</option>
                </select>
              </div>
            </div>

            {form.tipo_tasa === "Nominal" && (
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-900">Frecuencia de Capitalización</label>
                <select
                  value={form.frecuencia_capitalizacion ?? ""}
                  onChange={(e) => actualizar("frecuencia_capitalizacion", e.target.value as FrecuenciaCapitalizacion)}
                  required
                  className="w-full rounded-lg bg-slate-100 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="" disabled>
                    Seleccione...
                  </option>
                  {["Diaria", "Mensual", "Bimestral", "Trimestral", "Cuatrimestral", "Semestral", "Anual"].map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-3 gap-4">
              <Campo
                label="Plazo (meses)"
                type="number"
                value={form.plazo_meses}
                onChange={(v) => actualizar("plazo_meses", Number(v))}
              />
              <Campo
                label="Cuota Balón (%)"
                type="number"
                step="0.01"
                value={form.cuota_balon_pct}
                onChange={(v) => actualizar("cuota_balon_pct", Number(v))}
              />
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-900">Moneda</label>
                <select
                  value={form.moneda}
                  onChange={(e) => actualizar("moneda", e.target.value as "PEN" | "USD")}
                  className="w-full rounded-lg bg-slate-100 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="PEN">Soles (PEN)</option>
                  <option value="USD">Dólares (USD)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-900">Periodo de Gracia</label>
                <select
                  value={form.tipo_gracia}
                  onChange={(e) => actualizar("tipo_gracia", e.target.value as TipoGracia)}
                  className="w-full rounded-lg bg-slate-100 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="Ninguno">No aplica</option>
                  <option value="Total">Total</option>
                  <option value="Parcial">Parcial</option>
                </select>
              </div>
              {form.tipo_gracia !== "Ninguno" && (
                <Campo
                  label="Meses de Gracia"
                  type="number"
                  value={form.meses_gracia}
                  onChange={(v) => actualizar("meses_gracia", Number(v))}
                />
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Campo
                label="Fecha de Inicio"
                type="date"
                value={form.fecha_inicio}
                onChange={(v) => actualizar("fecha_inicio", v)}
              />
              <Campo
                label="Tasa de Descuento VAN (%) — opcional"
                type="number"
                step="0.01"
                value={form.tasa_descuento_van ?? ""}
                onChange={(v) => actualizar("tasa_descuento_van", v === "" ? undefined : Number(v))}
                requerido={false}
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <Campo
                label="Seguro Vehicular Mensual"
                type="number"
                value={form.seguro_vehicular_mensual}
                onChange={(v) => actualizar("seguro_vehicular_mensual", Number(v))}
                requerido={false}
              />
              <Campo
                label="Seguro Desgravamen Mensual"
                type="number"
                value={form.seguro_desgravamen_mensual}
                onChange={(v) => actualizar("seguro_desgravamen_mensual", Number(v))}
                requerido={false}
              />
              <Campo
                label="Gastos Administrativos"
                type="number"
                value={form.gastos_administrativos}
                onChange={(v) => actualizar("gastos_administrativos", Number(v))}
                requerido={false}
              />
            </div>
          </div>

          {error && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

          <button
            type="submit"
            disabled={cargando}
            className="mt-6 w-full rounded-lg bg-blue-600 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {cargando ? "Calculando..." : "Simular Crédito"}
          </button>
        </form>
      )}

      {tab === "cronograma" && resultado && <TablaCronograma resultado={resultado} moneda={form.moneda} />}
      {tab === "indicadores" && resultado && <PanelIndicadores resultado={resultado} moneda={form.moneda} />}
    </div>
  );
}

function TabButton({
  activo,
  onClick,
  icono,
  children,
  deshabilitado = false,
}: {
  activo: boolean;
  onClick: () => void;
  icono: React.ReactNode;
  children: React.ReactNode;
  deshabilitado?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={deshabilitado}
      className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
        activo ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
      }`}
    >
      {icono}
      {children}
    </button>
  );
}

function Campo({
  label,
  value,
  onChange,
  type = "text",
  step,
  requerido = true,
}: {
  label: string;
  value: number | string;
  onChange: (v: string) => void;
  type?: string;
  step?: string;
  requerido?: boolean;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-semibold text-slate-900">{label}</label>
      <input
        type={type}
        step={step}
        required={requerido}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg bg-slate-100 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
      />
    </div>
  );
}

function TablaCronograma({ resultado, moneda }: { resultado: SimulacionResultado; moneda: string }) {
  const simbolo = moneda === "PEN" ? "S/" : "$";
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="mb-4 text-base font-semibold text-slate-900">Tabla de Amortización</h2>
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-slate-500">
            <th className="py-2 pr-3 font-medium">#</th>
            <th className="py-2 pr-3 font-medium">Fecha</th>
            <th className="py-2 pr-3 font-medium">Cuota</th>
            <th className="py-2 pr-3 font-medium">Interés</th>
            <th className="py-2 pr-3 font-medium">Amortización</th>
            <th className="py-2 pr-3 font-medium">Saldo</th>
            <th className="py-2 pr-3 font-medium">Total</th>
          </tr>
        </thead>
        <tbody>
          {resultado.cronograma.map((c) => (
            <tr
              key={c.numero_cuota}
              className={`border-b border-slate-100 ${c.es_cuota_balon ? "bg-amber-50 font-semibold" : c.es_periodo_gracia ? "bg-blue-50" : ""}`}
            >
              <td className="py-2 pr-3">{c.numero_cuota}</td>
              <td className="py-2 pr-3">{c.fecha_pago}</td>
              <td className="py-2 pr-3">
                {simbolo} {c.cuota.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </td>
              <td className="py-2 pr-3">
                {simbolo} {c.interes.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </td>
              <td className="py-2 pr-3">
                {simbolo} {c.amortizacion.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </td>
              <td className="py-2 pr-3">
                {simbolo} {c.saldo.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </td>
              <td className="py-2 pr-3">
                {simbolo} {c.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                {c.es_cuota_balon && <span className="ml-2 text-xs text-amber-600">Cuota Balón</span>}
                {c.es_periodo_gracia && <span className="ml-2 text-xs text-blue-600">Gracia</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PanelIndicadores({ resultado, moneda }: { resultado: SimulacionResultado; moneda: string }) {
  const simbolo = moneda === "PEN" ? "S/" : "$";
  const i = resultado.indicadores;
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <IndicadorCard etiqueta="Monto Financiado" valor={`${simbolo} ${i.monto_financiado.toLocaleString()}`} />
      <IndicadorCard etiqueta="Cuota Regular" valor={`${simbolo} ${i.cuota_regular.toLocaleString()}`} />
      <IndicadorCard etiqueta="Cuota Balón" valor={`${simbolo} ${i.cuota_balon_monto.toLocaleString()}`} />
      <IndicadorCard etiqueta="Total Pagado" valor={`${simbolo} ${i.total_pagado.toLocaleString()}`} />
      <IndicadorCard etiqueta="Total Intereses" valor={`${simbolo} ${i.total_intereses.toLocaleString()}`} />
      <IndicadorCard etiqueta="Costos Adicionales" valor={`${simbolo} ${i.costos_adicionales.toLocaleString()}`} />
      <IndicadorCard
        etiqueta="VAN"
        valor={`${simbolo} ${i.van.toLocaleString(undefined, { maximumFractionDigits: 2 })}`}
        destacar={i.van > 0 ? "positivo" : "negativo"}
      />
      <IndicadorCard etiqueta="TIR Mensual" valor={`${(i.tir_mensual * 100).toFixed(2)}%`} />
      <IndicadorCard etiqueta="TIR Anual" valor={`${(i.tir_anual * 100).toFixed(2)}%`} />
      <IndicadorCard etiqueta="TCEA" valor={`${(i.tcea * 100).toFixed(2)}%`} />
    </div>
  );
}

function IndicadorCard({
  etiqueta,
  valor,
  destacar,
}: {
  etiqueta: string;
  valor: string;
  destacar?: "positivo" | "negativo";
}) {
  const color =
    destacar === "positivo" ? "text-green-600" : destacar === "negativo" ? "text-red-600" : "text-slate-900";
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <p className="text-sm font-medium text-slate-500">{etiqueta}</p>
      <p className={`mt-2 text-xl font-bold ${color}`}>{valor}</p>
    </div>
  );
}
