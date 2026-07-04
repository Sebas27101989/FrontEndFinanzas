import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { AuthHeader } from "../components/AuthHeader";
import { AuthTabs } from "../components/AuthTabs";
import { registrar, extraerMensajeError } from "../api/auth";

interface FormState {
  username: string;
  nombre: string;
  apellidos: string;
  dni: string;
  telefono: string;
  correo: string;
  direccion: string;
  ingresos_mensuales: string;
  password: string;
  confirmarPassword: string;
}

const ESTADO_INICIAL: FormState = {
  username: "",
  nombre: "",
  apellidos: "",
  dni: "",
  telefono: "",
  correo: "",
  direccion: "",
  ingresos_mensuales: "",
  password: "",
  confirmarPassword: "",
};

export function Registro() {
  const [form, setForm] = useState<FormState>(ESTADO_INICIAL);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState(false);
  const [cargando, setCargando] = useState(false);
  const navigate = useNavigate();

  function actualizarCampo<K extends keyof FormState>(campo: K, valor: string) {
    setForm((prev) => ({ ...prev, [campo]: valor }));
  }

  function validar(): string | null {
    if (form.dni.length !== 8 || !/^\d{8}$/.test(form.dni)) {
      return "El DNI debe tener exactamente 8 dígitos.";
    }
    if (form.password.length < 8) {
      return "La contraseña debe tener al menos 8 caracteres.";
    }
    if (form.password !== form.confirmarPassword) {
      return "Las contraseñas no coinciden.";
    }
    if (form.username.length < 3) {
      return "El usuario debe tener al menos 3 caracteres.";
    }
    return null;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const errorValidacion = validar();
    if (errorValidacion) {
      setError(errorValidacion);
      return;
    }

    setError(null);
    setCargando(true);
    try {
      await registrar({
        username: form.username,
        password: form.password,
        nombre: form.nombre,
        apellidos: form.apellidos,
        dni: form.dni,
        telefono: form.telefono || undefined,
        correo: form.correo || undefined,
        direccion: form.direccion || undefined,
        ingresos_mensuales: Number(form.ingresos_mensuales),
      });
      setExito(true);
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setError(extraerMensajeError(err));
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-2xl rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
        <AuthHeader />
        <AuthTabs />

        {exito ? (
          <p className="rounded-lg bg-green-50 px-4 py-3 text-center text-sm font-medium text-green-700">
            Cuenta creada correctamente. Redirigiendo al login...
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Nota: "Usuario" no aparece en el mockup original, pero el backend
                lo requiere (username es el campo de login). Se agregó aquí. */}
            <Campo
              label="Usuario"
              value={form.username}
              onChange={(v) => actualizarCampo("username", v)}
              placeholder="Elija un nombre de usuario"
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Campo
                label="Nombre"
                value={form.nombre}
                onChange={(v) => actualizarCampo("nombre", v)}
                placeholder="Ingrese su nombre"
              />
              <Campo
                label="Apellido"
                value={form.apellidos}
                onChange={(v) => actualizarCampo("apellidos", v)}
                placeholder="Ingrese su apellido"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Campo
                label="DNI"
                value={form.dni}
                onChange={(v) => actualizarCampo("dni", v.replace(/\D/g, "").slice(0, 8))}
                placeholder="Ingrese su DNI"
              />
              <Campo
                label="Teléfono"
                value={form.telefono}
                onChange={(v) => actualizarCampo("telefono", v)}
                placeholder="Ingrese su teléfono"
                requerido={false}
              />
            </div>

            <Campo
              label="Correo Electrónico"
              type="email"
              value={form.correo}
              onChange={(v) => actualizarCampo("correo", v)}
              placeholder="Ingrese su correo electrónico"
              requerido={false}
            />

            <Campo
              label="Dirección"
              value={form.direccion}
              onChange={(v) => actualizarCampo("direccion", v)}
              placeholder="Ingrese su dirección"
              requerido={false}
            />

            <Campo
              label="Ingresos Mensuales (S/)"
              type="number"
              value={form.ingresos_mensuales}
              onChange={(v) => actualizarCampo("ingresos_mensuales", v)}
              placeholder="Ingrese sus ingresos mensuales"
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Campo
                label="Contraseña"
                type="password"
                value={form.password}
                onChange={(v) => actualizarCampo("password", v)}
                placeholder="Cree una contraseña"
              />
              <Campo
                label="Confirmar Contraseña"
                type="password"
                value={form.confirmarPassword}
                onChange={(v) => actualizarCampo("confirmarPassword", v)}
                placeholder="Confirme su contraseña"
              />
            </div>

            {error && (
              <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={cargando}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {cargando ? "Registrando..." : "Registrar Cuenta"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

interface CampoProps {
  label: string;
  value: string;
  onChange: (valor: string) => void;
  placeholder: string;
  type?: string;
  requerido?: boolean;
}

function Campo({ label, value, onChange, placeholder, type = "text", requerido = true }: CampoProps) {
  return (
    <div>
      <label className="mb-1 block text-sm font-semibold text-slate-900">{label}</label>
      <input
        type={type}
        required={requerido}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg bg-slate-100 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
      />
    </div>
  );
}
