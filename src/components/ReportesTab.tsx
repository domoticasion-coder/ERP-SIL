import React from 'react';
import { Cliente, Fichaje, Trabajador } from '../types';
import { BarChart, TrendingUp, TrendingDown, Users, AlertCircle, RefreshCw, BarChart2, ShieldAlert } from 'lucide-react';

interface ReportesTabProps {
  clientes: Cliente[];
  fichajes: Fichaje[];
  trabajadores: Trabajador[];
}

export function ReportesTab({ clientes, fichajes, trabajadores }: ReportesTabProps) {
  
  // Calcular horas reales acumuladas para cada cliente basándonos en los fichajes
  const calcularHorasReales = (clienteId: number): number => {
    const fichajesCliente = fichajes.filter(f => f.clienteId === clienteId);
    
    let totalMinutos = 0;
    
    fichajesCliente.forEach(f => {
      if (f.entrada) {
        const [hIn, mIn] = f.entrada.split(':').map(Number);
        
        // Si no tiene salida registrada aún, simulamos que ha trabajado hasta una hora estándar (p. ej. +4 horas o hasta salida estipulada)
        const salidaHora = f.salida || "12:00"; 
        const [hOut, mOut] = salidaHora.split(':').map(Number);
        
        let diffMinutos = (hOut * 60 + mOut) - (hIn * 60 + mIn);
        if (diffMinutos > 0) {
          totalMinutos += diffMinutos;
        }
      }
    });
    
    // Devolver en horas redondeadas
    return Math.round((totalMinutos / 60) * 10) / 10;
  };

  return (
    <div className="section-container animate-fadeIn select-none">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-sky-400">Panel Sólido de Auditoría</span>
          <h2 className="text-2xl font-bold text-white mt-1">Cruce de Horas Operativas vs Contratadas</h2>
          <p className="text-sm text-slate-400">
            Cruce logístico en tiempo real de SIL. Monitorea desvíos comparando las horas reales registradas por empleados en local mediante QR contra las horas estipuladas en contrato comercial.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* RESUMEN ANALÍTICO GENERAL */}
        <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#0f1c2e] p-4 rounded-xl border border-white/5 space-y-1">
            <span className="text-[10px] text-slate-400 font-bold uppercase">Clientes Sobre-Asistidos 📈</span>
            <div className="text-xl font-bold text-amber-400">
              {clientes.filter(c => {
                const reales = calcularHorasReales(c.id);
                // Si excede el 10% de horas mensuales
                return reales > c.horasContratadasMensuales;
              }).length} locales
            </div>
            <p className="text-[10.5px] text-slate-400">Operaciones excedieron las horas inicialmente contratadas por el cliente.</p>
          </div>

          <div className="bg-[#0f1c2e] p-4 rounded-xl border border-white/5 space-y-1">
            <span className="text-[10px] text-slate-400 font-bold uppercase">Clientes Sub-Asistidos 📉</span>
            <div className="text-xl font-bold text-sky-400">
              {clientes.filter(c => {
                const reales = calcularHorasReales(c.id);
                return reales < c.horasContratadasMensuales && reales > 0;
              }).length} locales
            </div>
            <p className="text-[10.5px] text-slate-400">Brechas donde faltó cobertura o el personal fichó de menos por debajo del abono.</p>
          </div>

          <div className="bg-[#0f1c2e] p-4 rounded-xl border border-white/5 space-y-1">
            <span className="text-[10px] text-slate-400 font-bold uppercase">Déficit Crítico de Cobertura ⚠️</span>
            <div className="text-xl font-bold text-rose-400">
              {clientes.filter(c => {
                const reales = calcularHorasReales(c.id);
                return reales === 0;
              }).length} locales
            </div>
            <p className="text-[10.5px] text-slate-400">Clientes activos que no registran ningún fichaje o asistencia QR para el periodo corriente.</p>
          </div>
        </div>

        {/* TABLA DE AUDITORÍA COMPARATIVA */}
        <div className="lg:col-span-12">
          <div className="bg-[#0f1c2e] border border-white/5 rounded-xl p-5 overflow-x-auto">
            <h3 className="text-sm font-bold text-white border-b border-white/10 pb-3 flex items-center gap-1.5 mb-4">
              <BarChart2 size={16} className="text-sky-400" />
              Sincronización y Cruce de Horas de Cartera
            </h3>

            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-white/10 text-slate-450 uppercase font-black text-[10px] tracking-wider">
                  <th className="pb-3 text-left">Cliente / Local Comercial</th>
                  <th className="pb-3 text-center">Horas Mensuales de Contrato</th>
                  <th className="pb-3 text-center">Horas Reales de Fichajes (QR)</th>
                  <th className="pb-3 text-center">Desvío / Brecha Relativa</th>
                  <th className="pb-3 text-center">Barra de Cobertura Proporcional</th>
                  <th className="pb-3 text-right">Dirección Operativa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {clientes.map((c) => {
                  const horasReales = calcularHorasReales(c.id);
                  const contratadas = c.horasContratadasMensuales;
                  const desvio = horasReales - contratadas;
                  
                  // Proporción de barra
                  const pct = Math.min(100, Math.round((horasReales / (contratadas || 1)) * 100));

                  return (
                    <tr key={c.id} className="hover:bg-white/[0.01]">
                      {/* Cliente */}
                      <td className="py-4">
                        <strong className="text-white text-xs block">{c.nombre}</strong>
                        <span className="text-[10px] text-slate-400">Dirección: {c.direccion}</span>
                      </td>

                      {/* Contratadas */}
                      <td className="py-4 text-center font-bold text-white font-mono">
                        {contratadas} hs
                      </td>

                      {/* Reales */}
                      <td className="py-4 text-center font-bold font-mono text-sky-450 text-indigo-300">
                        {horasReales} hs
                      </td>

                      {/* Desvío */}
                      <td className="py-4 text-center font-bold">
                        {desvio === 0 && (
                          <span className="text-slate-400 text-[10px]">Sincronizado (0 hs)</span>
                        )}
                        {desvio > 0 && (
                          <span className="text-amber-400 text-[10px] bg-amber-500/10 px-2 py-0.5 rounded">
                            Exceso: +{desvio} hs
                          </span>
                        )}
                        {desvio < 0 && (
                          <span className="text-rose-400 text-[10px] bg-rose-500/10 px-2 py-0.5 rounded">
                            Deuda: {desvio} hs
                          </span>
                        )}
                      </td>

                      {/* Barra */}
                      <td className="py-4 text-center">
                        <div className="flex items-center gap-2 justify-center">
                          <div className="w-24 bg-slate-800 h-2.5 rounded-full overflow-hidden border border-white/5">
                            <div 
                              style={{ width: `${pct}%` }} 
                              className={`h-full rounded-full transition-all duration-500 ${
                                desvio > 0 ? 'bg-amber-400' : desvio === 0 ? 'bg-emerald-400' : 'bg-red-400'
                              }`}
                            ></div>
                          </div>
                          <span className="text-[10px] font-mono font-bold text-slate-300">{pct}%</span>
                        </div>
                      </td>

                      {/* Dictamen */}
                      <td className="py-4 text-right">
                        {desvio === 0 && (
                          <span className="text-[10px] text-emerald-400 font-bold uppercase">Facturación Óptima</span>
                        )}
                        {desvio > 0 && (
                          <span className="text-[10px] text-amber-400 font-bold uppercase">Reclamar Adicionales</span>
                        )}
                        {desvio < 0 && (
                          <span className="text-[10px] text-rose-400 font-bold uppercase">Falta Cobertura</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
