import { useEffect, useState, type FormEvent } from "react";
import { Search, Plus, Pencil } from "lucide-react";
import { listarClientes, crearCliente, actualizarCliente } from "../api/clientes";
import { extraerMensajeError } from "../api/errors";
import type { ClienteOut, ClienteCreate } from "../types/cliente";
import { Modal } from "../components/Modal";

const FORM_VACIO: ClienteCreate = {
  nombre: "",
  apellidos: "",
  dni: "",
  telefono: "",
  correo: "",
  direccion: "",
  ingresos_mensuales: 0,
};

export function Clientes() {
  const [clientes, setClientes] = useState<ClienteOut[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [clienteEditando, setClienteEditando] = useState<ClienteOut | null>(null);
  const [form, setForm] = useState<ClienteCreate>(FORM_VACIO);
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  async function cargar(q?: string) {
    setCargando(true);
    try {
      setClientes(await listarClientes(q));
    } catch (err) {
      setError(extraerMensajeError(err));
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargar();
  }, []);

  // Búsqueda con debounce simple
  useEffect(() => {
    const timeout = setTimeout(() => cargar(busqueda || undefined), 400);
    return () => clearTimeout(timeout);
  }, [busqueda]);

  function abrirNuevo() {
    setClienteEditando(null);
    setForm(FORM_VACIO);
    setError(null);
    setModalAbierto(true);
  }

  function abrirEdicion(cliente: ClienteOut) {
    setClienteEditando(cliente);
    setForm({
      nombre: cliente.nombre,
      apellidos: cliente.apellidos,
      dni: cliente.dni,
      telefono: cliente.telefono ?? "",
      correo: cliente.correo ?? "",
      direccion: cliente.direccion ?? "",
      ingresos_mensuales: cliente.ingresos_mensuales,
    });
    setError(null);
    setModalAbierto(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setGuardando(true);
    setError(null);
    try {
      if (clienteEditando) {
        await actualizarCliente(clienteEditando.id_cliente, form);
      } else {
        await crearCliente(form);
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Gestión de Clientes</h1>
          <p className="mt-1 text-sm text-slate-500">Administre la información de sus clientes</p>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Clientes Registrados</h2>
            <p className="text-sm text-slate-500">Visualice y gestione todos los clientes del sistema</p>
          </div>
          <button
            onClick={abrirNuevo}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plus size={16} /> Nuevo Cliente
          </button>
        </div>

        <div className="relative mt-4">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre, apellido o DNI..."
            className="w-full rounded-lg bg-slate-100 py-2.5 pl-9 pr-4 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-4 font-medium">DNI</th>
                <th className="py-2 pr-4 font-medium">Nombres</th>
                <th className="py-2 pr-4 font-medium">Apellidos</th>
                <th className="py-2 pr-4 font-medium">Teléfono</th>
                <th className="py-2 pr-4 font-medium">Email</th>
                <th className="py-2 pr-4 font-medium">Ingresos</th>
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
              ) : clientes.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-slate-400">
                    No se encontraron clientes.
                  </td>
                </tr>
              ) : (
                clientes.map((c) => (
                  <tr key={c.id_cliente} className="border-b border-slate-100">
                    <td className="py-3 pr-4">{c.dni}</td>
                    <td className="py-3 pr-4">{c.nombre}</td>
                    <td className="py-3 pr-4">{c.apellidos}</td>
                    <td className="py-3 pr-4">{c.telefono || "—"}</td>
                    <td className="py-3 pr-4">{c.correo || "—"}</td>
                    <td className="py-3 pr-4">S/ {c.ingresos_mensuales.toLocaleString()}</td>
                    <td className="py-3 pr-4">
                      <button onClick={() => abrirEdicion(c)} className="text-slate-500 hover:text-blue-600">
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
        <Modal titulo={clienteEditando ? "Editar Cliente" : "Nuevo Cliente"} onClose={() => setModalAbierto(false)}>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <CampoTexto label="Nombre" value={form.nombre} onChange={(v) => setForm({ ...form, nombre: v })} />
              <CampoTexto
                label="Apellidos"
                value={form.apellidos}
                onChange={(v) => setForm({ ...form, apellidos: v })}
              />
            </div>
            <CampoTexto
              label="DNI"
              value={form.dni}
              onChange={(v) => setForm({ ...form, dni: v.replace(/\D/g, "").slice(0, 8) })}
              disabled={!!clienteEditando}
            />
            <CampoTexto
              label="Teléfono"
              value={form.telefono ?? ""}
              onChange={(v) => setForm({ ...form, telefono: v })}
              requerido={false}
            />
            <CampoTexto
              label="Correo"
              type="email"
              value={form.correo ?? ""}
              onChange={(v) => setForm({ ...form, correo: v })}
              requerido={false}
            />
            <CampoTexto
              label="Dirección"
              value={form.direccion ?? ""}
              onChange={(v) => setForm({ ...form, direccion: v })}
              requerido={false}
            />
            <CampoTexto
              label="Ingresos Mensuales (S/)"
              type="number"
              value={String(form.ingresos_mensuales)}
              onChange={(v) => setForm({ ...form, ingresos_mensuales: Number(v) })}
            />

            {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

            <button
              type="submit"
              disabled={guardando}
              className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {guardando ? "Guardando..." : clienteEditando ? "Guardar Cambios" : "Registrar Cliente"}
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
  requerido = true,
  disabled = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  requerido?: boolean;
  disabled?: boolean;
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-semibold text-slate-700">{label}</label>
      <input
        type={type}
        required={requerido}
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg bg-slate-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:opacity-60"
      />
    </div>
  );
}
