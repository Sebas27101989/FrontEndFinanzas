import { useEffect, useState } from "react";
import { Users, Car, TrendingUp, AlertCircle } from "lucide-react";
import { listarClientes } from "../api/clientes";
import { listarVehiculos } from "../api/vehiculos";

export function Dashboard() {
  const [totalClientes, setTotalClientes] = useState<number | null>(null);
  const [totalVehiculos, setTotalVehiculos] = useState<number | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    Promise.all([listarClientes(), listarVehiculos()])
      .then(([clientes, vehiculos]) => {
        setTotalClientes(clientes.length);
        setTotalVehiculos(vehiculos.length);
      })
      .finally(() => setCargando(false));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
      <p className="mt-1 text-sm text-slate-500">Vista general del sistema de créditos vehiculares</p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          icono={<Users size={18} />}
          color="bg-blue-100 text-blue-600"
          etiqueta="Total Clientes"
          valor={cargando ? "..." : totalClientes ?? 0}
          detalle="Clientes activos registrados"
        />
        <KpiCard
          icono={<Car size={18} />}
          color="bg-green-100 text-green-600"
          etiqueta="Vehículos en Catálogo"
          valor={cargando ? "..." : totalVehiculos ?? 0}
          detalle="Disponibles para financiamiento"
        />
        <KpiCard
          icono={<TrendingUp size={18} />}
          color="bg-purple-100 text-purple-600"
          etiqueta="Créditos Activos"
          valor="—"
          detalle="Requiere endpoint de listado"
        />
        <KpiCard
          icono={<TrendingUp size={18} />}
          color="bg-orange-100 text-orange-600"
          etiqueta="Monto Total Financiado"
          valor="—"
          detalle="Requiere endpoint de listado"
        />
      </div>

      <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
        <AlertCircle size={20} className="mt-0.5 shrink-0 text-amber-600" />
        <div className="text-sm text-amber-800">
          <p className="font-semibold">Nota para el equipo de backend</p>
          <p className="mt-1">
            El backend actual solo expone <code className="rounded bg-amber-100 px-1">POST /creditos</code> (crear)
            y <code className="rounded bg-amber-100 px-1">GET /creditos/&#123;id&#125;</code> (uno por uno). Para que
            "Créditos Activos" y "Monto Total Financiado" muestren datos reales, se necesita un endpoint
            <code className="rounded bg-amber-100 px-1">GET /creditos</code> que liste todos los créditos registrados.
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-base font-semibold text-slate-900">Accesos rápidos</h2>
        <p className="mt-1 text-sm text-slate-500">
          Usa el menú lateral para gestionar clientes, vehículos, correr el simulador de créditos o generar
          reportes en PDF.
        </p>
      </div>
    </div>
  );
}

function KpiCard({
  icono,
  color,
  etiqueta,
  valor,
  detalle,
}: {
  icono: React.ReactNode;
  color: string;
  etiqueta: string;
  valor: string | number;
  detalle: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{etiqueta}</p>
        <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${color}`}>{icono}</div>
      </div>
      <p className="mt-3 text-2xl font-bold text-slate-900">{valor}</p>
      <p className="mt-1 text-xs text-slate-400">{detalle}</p>
    </div>
  );
}
