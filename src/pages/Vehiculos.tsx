import { useEffect, useState, type FormEvent } from "react";
import { Search, Plus, Pencil } from "lucide-react";
import { listarVehiculos, crearVehiculo, actualizarVehiculo } from "../api/vehiculos";
import { extraerMensajeError } from "../api/errors";
import type { VehiculoOut, VehiculoCreate, Moneda, EstadoVehiculo } from "../types/vehiculo";
import { Modal } from "../components/Modal";

const FORM_VACIO: VehiculoCreate = {
  marca: "",
  modelo: "",
  anio: new Date().getFullYear(),
  precio: 0,
  moneda: "PEN",
  estado: "Nuevo",
};

const ESTADO_BADGE: Record<EstadoVehiculo, string> = {
  Nuevo: "bg-green-100 text-green-700",
  Seminuevo: "bg-amber-100 text-amber-700",
  Antiguo: "bg-slate-200 text-slate-700",
};

export function Vehiculos() {
  const [vehiculos, setVehiculos] = useState<VehiculoOut[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [vehiculoEditando, setVehiculoEditando] = useState<VehiculoOut | null>(null);
  const [form, setForm] = useState<VehiculoCreate>(FORM_VACIO);
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  async function cargar(q?: string) {
    setCargando(true);
    try {
      setVehiculos(await listarVehiculos(q));
    } catch (err) {
      setError(extraerMensajeError(err));
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargar();
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => cargar(busqueda || undefined), 400);
    return () => clearTimeout(timeout);
  }, [busqueda]);

  function abrirNuevo() {
    setVehiculoEditando(null);
    setForm(FORM_VACIO);
    setError(null);
    setModalAbierto(true);
  }

  function abrirEdicion(v: VehiculoOut) {
    setVehiculoEditando(v);
    setForm({ marca: v.marca, modelo: v.modelo, anio: v.anio, precio: v.precio, moneda: v.moneda, estado: v.estado });
    setError(null);
    setModalAbierto(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setGuardando(true);
    setError(null);
    try {
      if (vehiculoEditando) {
        await actualizarVehiculo(vehiculoEditando.id_vehiculo, form);
      } else {
        await crearVehiculo(form);
      }
      setModalAbierto(false);
      await cargar(busqueda || undefined);
    } catch (err) {
      setError(extraerMensajeError(err));
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Gestión de Vehículos</h1>
      <p className="mt-1 text-sm text-slate-500">Administre el catálogo de vehículos disponibles para financiamiento</p>

      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Catálogo de Vehículos</h2>
            <p className="text-sm text-slate-500">Vehículos disponibles para financiamiento</p>
          </div>
          <button
            onClick={abrirNuevo}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plus size={16} /> Nuevo Vehículo
          </button>
        </div>

        <div className="relative mt-4">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por marca o modelo..."
            className="w-full rounded-lg bg-slate-100 py-2.5 pl-9 pr-4 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-4 font-medium">Marca</th>
                <th className="py-2 pr-4 font-medium">Modelo</th>
                <th className="py-2 pr-4 font-medium">Año</th>
                <th className="py-2 pr-4 font-medium">Precio</th>
                <th className="py-2 pr-4 font-medium">Moneda</th>
                <th className="py-2 pr-4 font-medium">Estado</th>
                <th className="py-2 pr-4 font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cargando ? (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-slate-400">
                    Cargando...
                  </td>
                </tr>
              ) : vehiculos.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-slate-400">
                    No se encontraron vehículos.
                  </td>
                </tr>
              ) : (
                vehiculos.map((v) => (
                  <tr key={v.id_vehiculo} className="border-b border-slate-100">
                    <td className="py-3 pr-4">{v.marca}</td>
                    <td className="py-3 pr-4">{v.modelo}</td>
                    <td className="py-3 pr-4">{v.anio}</td>
                    <td className="py-3 pr-4">
                      {v.moneda === "PEN" ? "S/" : "$"} {v.precio.toLocaleString()}
                    </td>
                    <td className="py-3 pr-4">{v.moneda}</td>
                    <td className="py-3 pr-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${ESTADO_BADGE[v.estado]}`}>
                        {v.estado}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <button onClick={() => abrirEdicion(v)} className="text-slate-500 hover:text-blue-600">
                        <Pencil size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalAbierto && (
        <Modal titulo={vehiculoEditando ? "Editar Vehículo" : "Nuevo Vehículo"} onClose={() => setModalAbierto(false)}>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <CampoTexto label="Marca" value={form.marca} onChange={(v) => setForm({ ...form, marca: v })} />
              <CampoTexto label="Modelo" value={form.modelo} onChange={(v) => setForm({ ...form, modelo: v })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <CampoTexto
                label="Año"
                type="number"
                value={String(form.anio)}
                onChange={(v) => setForm({ ...form, anio: Number(v) })}
              />
              <CampoTexto
                label="Precio"
                type="number"
                value={String(form.precio)}
                onChange={(v) => setForm({ ...form, precio: Number(v) })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Moneda</label>
                <select
                  value={form.moneda}
                  onChange={(e) => setForm({ ...form, moneda: e.target.value as Moneda })}
                  className="w-full rounded-lg bg-slate-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="PEN">Soles (PEN)</option>
                  <option value="USD">Dólares (USD)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Estado</label>
                <select
                  value={form.estado}
                  onChange={(e) => setForm({ ...form, estado: e.target.value as EstadoVehiculo })}
                  className="w-full rounded-lg bg-slate-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="Nuevo">Nuevo</option>
                  <option value="Seminuevo">Seminuevo</option>
                  <option value="Antiguo">Antiguo</option>
                </select>
              </div>
            </div>

            {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

            <button
              type="submit"
              disabled={guardando}
              className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {guardando ? "Guardando..." : vehiculoEditando ? "Guardar Cambios" : "Registrar Vehículo"}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function CampoTexto({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-semibold text-slate-700">{label}</label>
      <input
        type={type}
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg bg-slate-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
      />
    </div>
  );
}
