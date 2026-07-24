import React from 'react';
import { Trabajador, Cliente } from '../types';
import { Calendar, MapPin, ClipboardList, Clock, ShieldCheck, HeartHandshake, PhoneCall } from 'lucide-react';
import { motion } from 'motion/react';

interface MiCronogramaTrabajadorProps {
  worker: Trabajador;
  clientes: Cliente[];
  onNavigate: (tab: string) => void;
}

export function MiCronogramaTrabajador({ worker, clientes, onNavigate }: MiCronogramaTrabajadorProps) {
  const matchingCliente = clientes.find(c => c.id === worker.clienteAsignadoId);

  return (
    <div className="space-y-6 animate-fadeIn select-none">
      {/* HEADER CRONOGRAMA */}
      <div className="bg-[#0f1c2e] p-6 rounded-2xl border border-white/5 relative overflow-hidden">
        <div className="absolute right-4 top-4 text-emerald-400 bg-emerald-500/10 p-2 rounded-xl flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider">
          <ShieldCheck size={16} /> Operario Oficial SIL
        </div>

        <div className="space-y-1">
          <span className="text-xs font-extrabold uppercase tracking-widest text-sky-400">Portal del Colaborador</span>
          <h2 className="text-3xl font-black text-white leading-tight">¡Hola, {worker.nombre}!</h2>
          <p className="text-sm text-slate-300 max-w-xl leading-relaxed">
            Bienvenido/a a tu terminal de servicios. Aquí puedes consultar tu planificación semanal oficial, registrar asistencias en planta con QR y gestionar tus licencias de forma autónoma.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6 mt-2 border-t border-white/5 text-xs">
          <div className="bg-[#07111f] p-3 rounded-xl border border-white/5 space-y-1">
            <span className="text-slate-400 font-bold block uppercase tracking-wider text-[9px]">Número de Legajo</span>
            <span className="text-white font-bold font-mono text-sm uppercase">{worker.legajo}</span>
          </div>
          <div className="bg-[#07111f] p-3 rounded-xl border border-white/5 space-y-1">
            <span className="text-slate-400 font-bold block uppercase tracking-wider text-[9px]">Sector Asignado</span>
            <span className="text-white font-bold text-sm">{worker.sector}</span>
          </div>
          <div className="bg-[#07111f] p-3 rounded-xl border border-white/5 space-y-1">
            <span className="text-slate-400 font-bold block uppercase tracking-wider text-[9px]">Turno Combinado</span>
            <span className="text-white font-bold text-sm">{worker.turno}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* MI ESTABLECIMIENTO FIJO */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-[#0f1c2e] border border-white/5 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-white/5 pb-2.5">
              <MapPin size={16} className="text-sky-450 text-sky-400" /> Mi Destinto / Cliente
            </h3>

            {matchingCliente ? (
              <div className="space-y-4">
                <div className="bg-[#07111f] p-4 rounded-xl border border-white/5 space-y-2">
                  <span className="text-[10px] bg-sky-500/10 text-sky-400 p-1 px-2 rounded-full font-bold uppercase tracking-wider">
                    Establecimiento Principal
                  </span>
                  <h4 className="text-lg font-bold text-white leading-snug">{matchingCliente.nombre}</h4>
                  <p className="text-xs text-slate-400">📍 {matchingCliente.direccion}</p>
                </div>

                <div className="space-y-2.5 text-xs text-slate-300">
                  <div className="flex justify-between">
                    <span className="text-slate-450 text-slate-400">Rubro del Local:</span>
                    <span className="font-bold text-white">{matchingCliente.rubro}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-450 text-slate-400">Frecuencia Laboral:</span>
                    <span className="font-bold text-white">{matchingCliente.frecuencia}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-450 text-slate-400">Ciudad Operativa:</span>
                    <span className="font-bold text-sky-300 font-mono">{matchingCliente.ciudad}</span>
                  </div>
                </div>

                <div className="bg-[#07111f] p-3 rounded-xl border border-white/5 text-xs text-slate-400 flex items-start gap-2 leading-relaxed">
                  <HeartHandshake size={18} className="text-[#57d68d] shrink-0 mt-0.5" />
                  <span>
                    Recuerda fichar al iniciar y finalizar jornada laboral escaneando el cartel QR oficial colocado en la entrada.
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-440 italic">Pendiente de asignación comercial fija por Operaciones.</p>
            )}
          </div>

          {/* SOPORTE SIL DE SUPERVISOR */}
          <div className="bg-[#0c1a2b] border border-white/5 rounded-2xl p-4 text-xs space-y-2">
            <span className="text-[10px] text-slate-450 uppercase tracking-widest block font-bold">Línea Directa SIL Emergencias</span>
            <p className="text-slate-300 leading-normal">
              Si tienes demoras, imprevistos o algún siniestro en camino, comunícate de inmediato con tu Supervisor para gestionar suplencias de cobertura:
            </p>
            <div className="bg-[#07111f] p-2.5 rounded border border-white/5 font-mono text-sky-400 flex items-center justify-between font-bold">
              <span className="flex items-center gap-1.5"><PhoneCall size={13} /> +54 9 343 510 5000</span>
              <span className="text-[9px] bg-sky-950/50 text-sky-300 px-1.5 py-0.5 rounded">Sebastián (Supervisor)</span>
            </div>
          </div>
        </div>

        {/* PLANIFICACIÓN SEMANAL DE HORARIOS */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-[#0f1c2e] border border-white/5 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-white/5 pb-2.5">
              <Clock size={16} className="text-emerald-400" /> Plan Semanal de Horarios fijos
            </h3>

            {worker.horariosFijos && worker.horariosFijos.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {worker.horariosFijos.map((h, idx) => (
                  <div key={idx} className="bg-[#07111f] p-4 rounded-xl border border-white/5 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-black text-white block uppercase tracking-wider">{h.diaSemana}</span>
                      <span className="text-[10px] text-slate-400 font-bold block mt-0.5">SIL Planta Activa</span>
                    </div>
                    <div className="text-right font-mono">
                      <span className="text-xs text-slate-400 block font-bold">Horario Semanal</span>
                      <strong className="text-emerald-400 text-sm">{h.entrada} hs a {h.salida} hs</strong>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-[#07111f] p-6 text-center text-slate-500 rounded-xl font-medium text-xs">
                No hay horarios fijos específicos cargados en el panel de Sebastián. Comuníquese por planilla general.
              </div>
            )}
          </div>

          {/* RUTINA ASIGNADA */}
          <div className="bg-[#0f1c2e] border border-white/5 rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-white/5 pb-2.5">
              <ClipboardList size={16} className="text-amber-400" /> Mi Hoja de Ruta / Rutina Laboral Estipulada
            </h3>
            <div className="bg-[#07111f] p-4 rounded-xl border border-white/5 text-xs leading-relaxed text-slate-350 space-y-3">
              <p className="font-bold text-[#ffb84d]">📋 Detalle de Procedimiento Oficial SIL:</p>
              <blockquote className="border-l-2 border-amber-400/50 pl-3 italic text-xs text-slate-300 py-1">
                "{worker.rutinaFija || 'Procedimiento general de limpieza estructurada del local (aspirado, desinfección, etc).'}"
              </blockquote>
              <p className="text-[11px] text-slate-400">
                ⚠️ Recuerde siempre utilizar el uniforme completo del SIL, guantes de protección recomendados según rubro y mantener el depósito de insumos limpio y ordenado.
              </p>
            </div>
          </div>

          {/* SECTORES AUTORIZADOS DE COBERTURA */}
          {worker.lugaresTrabajoFijos && worker.lugaresTrabajoFijos.length > 0 && (
            <div className="bg-[#0f1c2e] border border-white/5 rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                🏠 Sectores del Establecimiento Autorizados
              </h3>
              <div className="divide-y divide-white/5">
                {worker.lugaresTrabajoFijos.map(sec => (
                  <div key={sec.id} className="py-2.5 flex items-center justify-between text-xs">
                    <div>
                      <strong className="text-white">{sec.nombre}</strong>
                      <span className="text-[10px] text-slate-400 block mt-0.5">Sede: {sec.direccion}</span>
                    </div>
                    <span className="text-[10px] uppercase font-bold text-sky-400 bg-sky-950/40 px-2 py-0.5 rounded border border-sky-400/10">
                      Entrada QR Autorizada
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ACCIONES RÁPIDAS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4">
            <button
              onClick={() => onNavigate('fichaje-qr')}
              className="py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-xl text-xs text-center flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-950/40 transition-colors"
            >
              Registrar Asistencia Hoy (QR) 📸
            </button>
            <button
              onClick={() => onNavigate('licencias')}
              className="py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs text-center flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
               Declarar Certificado / Solicitar Licencia 📝
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
