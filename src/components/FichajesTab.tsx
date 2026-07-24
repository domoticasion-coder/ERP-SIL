import React, { useState } from 'react';
import { Fichaje, Trabajador, Cliente, LugarTrabajoFijo, RolUsuario, TipoFichaje } from '../types';
import { QrCode, Scan, Clock, CheckCircle2, AlertCircle, Building, ShieldAlert, ArrowRightCircle, Plus, Clipboard, UserCheck, AlertTriangle } from 'lucide-react';

interface FichajesTabProps {
  fichajes: Fichaje[];
  trabajadores: Trabajador[];
  clientes: Cliente[];
  usuarioRol: RolUsuario;
  selectedTrabajadorId: number | null;
  onAddFichaje: (f: Fichaje) => void;
  onUpdateFichaje: (f: Fichaje) => void;
}

export function FichajesTab({
  fichajes,
  trabajadores,
  clientes,
  usuarioRol,
  selectedTrabajadorId,
  onAddFichaje,
  onUpdateFichaje
}: FichajesTabProps) {
  const HOY = new Date().toISOString().split('T')[0];

  // Identificar el operario activo si estamos en modo Trabajador
  const operarioActivo = trabajadores.find(t => t.id === selectedTrabajadorId);
  const clienteDeOperario = operarioActivo ? clientes.find(c => c.id === operarioActivo.clienteAsignadoId) : null;

  // Estados de carga manual de asistencias por supervisor
  const [showManualForm, setShowManualForm] = useState(false);
  const [manualTrabajadorId, setManualTrabajadorId] = useState(trabajadores[0]?.id || 1);
  const [manualClienteId, setManualClienteId] = useState(clientes[0]?.id || 1);
  const [manualTipo, setManualTipo] = useState<TipoFichaje>('Rutinario');
  const [manualEntrada, setManualEntrada] = useState('08:00');
  const [manualSalida, setManualSalida] = useState('12:00');
  const [manualExcepcional, setManualExcepcional] = useState('');
  const [manualFecha, setManualFecha] = useState(HOY);

  // Simular lectura QR por el empleado
  const [simularQRLocId, setSimularQRLocId] = useState<string | null>(null);
  const [simularQRObbraOpen, setSimularQRObbraOpen] = useState(false);
  const [excepcionalTextForm, setExcepcionalTextForm] = useState('Limpieza Integral de Fin de Obra - Sector Despachos');

  // Filtrar fichajes del día actual para supervisor
  const fichajesHoy = fichajes.filter(f => f.fecha === HOY);

  // Filtrar fichajes históricos del trabajador simulado
  const fichajesDelEmpleado = fichajes.filter(f => f.trabajadorId === selectedTrabajadorId);

  // Métodos de simulación para Fichar con código QR (Empleado)
  const handleFicharQR = (lugar: LugarTrabajoFijo) => {
    if (!operarioActivo || !clienteDeOperario) return;

    // Verificar si ya tiene fichaje de ENTRADA hoy para este cliente
    const asistHoy = fichajes.find(f => f.trabajadorId === operarioActivo.id && f.fecha === HOY && f.clienteId === clienteDeOperario.id && f.tipo === 'Rutinario');

    const tiempoNow = new Date();
    const horaImpresa = tiempoNow.toTimeString().slice(0, 5);

    if (asistHoy) {
      // Si ya tiene entrada de hoy, simulamos fichar SALIDA
      if (asistHoy.salida) {
        alert(`Ya registraste entrada y salida para el día de hoy (${asistHoy.entrada} - ${asistHoy.salida}) en ${clienteDeOperario.nombre}.`);
        return;
      }
      onUpdateFichaje({
        ...asistHoy,
        salida: horaImpresa,
        observaciones: (asistHoy.observaciones || '') + ` | Salida por QR registrada a las ${horaImpresa}`
      });
      alert(`✅ SALIDA CORRECTA registrada con QR comercial a las ${horaImpresa} en local ${lugar.nombre}.`);
    } else {
      // Calcular si llega con demora (ej. hora límite 08:10)
      // Buscamos si hoy le tocaba trabajar a cierta hora estándar
      const hoyNombreString = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][tiempoNow.getDay()];
      const horarioEstandar = operarioActivo.horariosFijos.find(h => h.diaSemana === hoyNombreString);
      
      let estadoFichada: 'Presente' | 'Tardanza' = 'Presente';
      if (horarioEstandar) {
        const [hEst, mEst] = horarioEstandar.entrada.split(':').map(Number);
        const limitMinutos = hEst * 60 + mEst + 15; // 15 minutos de tolerancia
        const [hReal, mReal] = horaImpresa.split(':').map(Number);
        const realMinutos = hReal * 60 + mReal;
        
        if (realMinutos > limitMinutos) {
          estadoFichada = 'Tardanza';
        }
      }

      // Creamos la entrada
      const nuevoFichaje: Fichaje = {
        id: Date.now(),
        trabajadorId: operarioActivo.id,
        clienteId: clienteDeOperario.id,
        lugarTrabajoId: lugar.id,
        fecha: HOY,
        tipo: 'Rutinario',
        entrada: horaImpresa,
        estado: estadoFichada,
        observaciones: `Entrada autorizada por QR Local comercial en ${lugar.nombre}`
      };
      
      onAddFichaje(nuevoFichaje);
      alert(`✅ INGRESO CORRECTO registrado con QR comercial a las ${horaImpresa} en ${lugar.nombre}. Estado: ${estadoFichada === 'Tardanza' ? '⚠️ TARDANZA (Tolerancia excedida)' : 'A tiempo ✓'}`);
    }
  };

  // Simular escaneo de QR Excepcional (Limpieza de obra)
  const handleFicharQRExcepcional = (e: React.FormEvent) => {
    e.preventDefault();
    if (!operarioActivo) return;

    const tiempoNow = new Date();
    const horaImpresa = tiempoNow.toTimeString().slice(0, 5);

    const nuevoFichaje: Fichaje = {
      id: Date.now(),
      trabajadorId: operarioActivo.id,
      clienteId: operarioActivo.clienteAsignadoId, // usa el asignado por defecto
      fecha: HOY,
      tipo: 'Excepcional',
      excepcionalDetalle: excepcionalTextForm,
      entrada: horaImpresa,
      salida: undefined,
      estado: 'Presente',
      observaciones: `Tarea Excepcional iniciada con escaneo QR de local comercial. Detalle: ${excepcionalTextForm}`
    };

    onAddFichaje(nuevoFichaje);
    setSimularQRObbraOpen(false);
    alert(`⚡ QR EXCEPCIONAL ESCANEADO: Iniciado trabajo extraordinario de "${excepcionalTextForm}" a las ${horaImpresa}.`);
  };

  // Simular Fichar SALIDA en Fichaje excepcional
  const handleFicharSalidaExcepcional = (f: Fichaje) => {
    const tiempoNow = new Date();
    const horaImpresa = tiempoNow.toTimeString().slice(0, 5);

    onUpdateFichaje({
      ...f,
      salida: horaImpresa,
      observaciones: f.observaciones + ` | Salida de excepcional fichada con QR a las ${horaImpresa}`
    });
    alert(`✅ Tarea Excepcional finalizada con QR. Horario completo registrado.`);
  };

  // Crear fichaje manual por supervisor/admin
  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const chosenTrabajador = trabajadores.find(t => t.id === manualTrabajadorId);
    if (!chosenTrabajador) return;

    // Calcular estado
    const asist: Fichaje = {
      id: Date.now(),
      trabajadorId: manualTrabajadorId,
      clienteId: manualClienteId,
      fecha: manualFecha,
      tipo: manualTipo,
      excepcionalDetalle: manualTipo === 'Excepcional' ? manualExcepcional : undefined,
      entrada: manualEntrada,
      salida: manualSalida || undefined,
      estado: 'Presente',
      observaciones: 'Fichaje administrativo forzado por Supervisor/Admin SIL.'
    };

    onAddFichaje(asist);
    setShowManualForm(false);
    alert(`Asistencia grabada administrativamente para ${chosenTrabajador.nombre}.`);
  };

  return (
    <div className="section-container animate-fadeIn select-none">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-sky-400">Control Horario y Fichadas</span>
          <h2 className="text-2xl font-bold text-white mt-1">Registro de Ingreso y Egreso</h2>
          <p className="text-sm text-slate-400">
            Asistencia en tiempo real. Los operarios fichan escaneando el código QR impreso en cada establecimiento comercial.
          </p>
        </div>
      </div>

      {/* RENDER DIVERGENTE DEPENDIENDO DEL ACCESO DE SIMULACIÓN */}
      {usuarioRol === 'Trabajador' ? (
        /* VISTA DE EMPLEADO TRABAJADOR SIL */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* COLUMNA IZQUIERDA: TARJETA DEL TRABAJADOR Y ESTABLECIMIENTOS FIJOS */}
          <div className="lg:col-span-7 space-y-4">
            {operarioActivo ? (
              <div className="bg-[#0f1c2e] border-2 border-sky-450/40 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div>
                    <span className="text-[10px] text-sky-400 font-extrabold uppercase block leading-none mb-1">MÓDULO DE AUTOSERVICIO TRABAJADOR SIL</span>
                    <h3 className="text-base font-black text-white">{operarioActivo.nombre}</h3>
                    <span className="text-xs text-slate-400">Legajo: {operarioActivo.legajo} · Sectores: {operarioActivo.sector} ({operarioActivo.ciudad})</span>
                  </div>
                  <div className="bg-sky-500/15 p-2 rounded-lg text-sky-400">
                    <QrCode size={24} />
                  </div>
                </div>

                {/* Cliente asignado obligatorio */}
                <div className="bg-[#07111f] p-3 rounded-lg border border-white/5 space-y-1">
                  <div className="text-[10px] font-extrabold text-sky-400 uppercase tracking-widest flex items-center gap-1">
                    <Building size={11} /> Establecimiento Principal de Destino (SÍ o SÍ):
                  </div>
                  <div className="text-sm font-bold text-white">
                    {clienteDeOperario ? clienteDeOperario.nombre : '⚠️ Sin cliente obligatorio'}
                  </div>
                  <p className="text-xs text-slate-400">{clienteDeOperario?.direccion} ({clienteDeOperario?.ciudad})</p>
                </div>

                {/* Rutina fija */}
                <div className="space-y-1 bg-white/5 p-3 rounded border-l-4 border-slate-500">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Tu Rutina Fija Instruida:</span>
                  <p className="text-xs text-slate-200 italic">{operarioActivo.rutinaFija}</p>
                </div>

                {/* Lugares fijos de ingreso por QR */}
                <div className="space-y-3 pt-2">
                  <span className="text-xs font-extrabold text-sky-400 uppercase tracking-wider block">
                    Escaneo de QR por Local Fijo de Trabajo:
                  </span>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {operarioActivo.lugaresTrabajoFijos && operarioActivo.lugaresTrabajoFijos.length > 0 ? (
                      operarioActivo.lugaresTrabajoFijos.map(place => {
                        const fichajeHoyLugar = fichajes.find(f => f.trabajadorId === operarioActivo.id && f.fecha === HOY && f.lugarTrabajoId === place.id);

                        return (
                          <div key={place.id} className="bg-[#07111f] border border-white/10 rounded-lg p-3 flex flex-col justify-between space-y-3 hover:border-sky-500/35 transition-colors">
                            <div>
                              <strong className="text-xs text-white block">📍 {place.nombre}</strong>
                              <span className="text-[10px] text-slate-500">{place.direccion || clienteDeOperario?.direccion}</span>
                            </div>

                            {/* Estado fichado hoy */}
                            {fichajeHoyLugar ? (
                              <div className="space-y-2">
                                <div className="text-[10px] bg-sky-950 text-sky-300 font-semibold px-2 py-1 rounded flex items-center gap-1">
                                  <Clock size={11} />
                                  <span>Horas: {fichajeHoyLugar.entrada} a {fichajeHoyLugar.salida || '... (Fichar Salida)'}</span>
                                </div>
                                
                                {!fichajeHoyLugar.salida && (
                                  <button
                                    onClick={() => handleFicharQR(place)}
                                    className="w-full py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded text-xs font-bold tracking-wider cursor-pointer transition-colors flex items-center justify-center gap-1.5"
                                  >
                                    <Scan size={12} /> Salir (Fichar QR)
                                  </button>
                                )}
                              </div>
                            ) : (
                              <button
                                onClick={() => handleFicharQR(place)}
                                className="w-full py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded text-xs font-bold tracking-wider cursor-pointer transition-colors flex items-center justify-center gap-1.5"
                              >
                                <Scan size={12} fill="currentColor" /> Ingresar (Fichar QR)
                              </button>
                            )}
                          </div>
                        );
                      })
                    ) : (
                      <div className="col-span-2 text-xs text-slate-500 italic">No hay lugares fijos configurados en tu ficha.</div>
                    )}
                  </div>
                </div>

                {/* TARES EXCEPCIONALES QR */}
                <div className="border-t border-white/5 pt-4 space-y-3 bg-purple-500/5 p-4 rounded-lg border border-purple-500/20">
                  <div>
                    <span className="text-xs font-extrabold text-purple-400 uppercase tracking-widest block flex items-center gap-1.5">
                       ⚡ Tareas Excepcionales (No Rutinarias con QR Especial)
                    </span>
                    <p className="text-[10px] text-slate-400 mt-0.5">Utilice esta simulación para ficharse en limpieza de fin de obra u obras excepcionales de limpieza.</p>
                  </div>

                  {/* Buscar si tiene excepcionales activas de hoy sin cerrar */}
                  {fichajesDelEmpleado.find(f => f.fecha === HOY && f.tipo === 'Excepcional' && !f.salida) ? (
                    <div className="bg-purple-950/40 p-3 rounded border border-purple-500/30 space-y-3">
                      <div>
                        <strong className="text-xs text-white block">📍 Tarea Excepcional en Progreso</strong>
                        <span className="text-xs text-purple-200">{fichajesDelEmpleado.find(f => f.fecha === HOY && f.tipo === 'Excepcional' && !f.salida)?.excepcionalDetalle}</span>
                        <span className="text-[10px] text-slate-400 block mt-1">Iniciado a las: {fichajesDelEmpleado.find(f => f.fecha === HOY && f.tipo === 'Excepcional' && !f.salida)?.entrada} hs</span>
                      </div>
                      <button
                        onClick={() => handleFicharSalidaExcepcional(fichajesDelEmpleado.find(f => f.fecha === HOY && f.tipo === 'Excepcional' && !f.salida)!)}
                        className="w-full py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded cursor-pointer transition-all flex items-center justify-center gap-1"
                      >
                        <Scan size={11} /> Fichar Egreso QR Excepcional
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setSimularQRObbraOpen(true)}
                      className="w-full py-2 bg-purple-900/60 hover:bg-purple-800 border border-purple-400/30 text-purple-200 hover:text-white rounded text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Scan size={14} className="animate-pulse" /> Simular Escaneo de QR Excepcional (Limpieza de Obra, etc)
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-[#0f1c2e] p-6 rounded-xl border border-dashed border-white/10 text-slate-400 text-center italic">
                Por favor seleccione un operario en la barra de control superior para simular su fichada.
              </div>
            )}
          </div>

          {/* COLUMNA DERECHA: HISTORIAL DE FICHADAS DEL SELECCIONADO */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-[#0f1c2e] border border-white/5 rounded-xl p-5">
              <h3 className="text-sm font-bold text-white border-b border-white/10 pb-3 flex items-center justify-between">
                <span>Tus Fichajes Recientes ({operarioActivo?.nombre || 'Empleado'})</span>
                <span className="text-xs text-slate-500 font-mono">Total: {fichajesDelEmpleado.length}</span>
              </h3>

              <div className="divide-y divide-white/5 mt-2">
                {fichajesDelEmpleado.map((f) => {
                  const clientObj = clientes.find(c => c.id === f.clienteId);
                  return (
                    <div key={f.id} className="py-3 flex items-center justify-between gap-4">
                      <div>
                        {f.tipo === 'Excepcional' ? (
                          <span className="text-[9px] bg-purple-500/10 text-purple-400 px-1.5 font-extrabold rounded block mb-1 w-max">
                            ⚡ {f.excepcionalDetalle}
                          </span>
                        ) : (
                          <span className="text-[9px] bg-sky-500/10 text-sky-400 px-1.5 font-bold rounded block mb-1 w-max">
                            Rutinario QR
                          </span>
                        )}
                        <strong className="text-xs text-white block">{clientObj ? clientObj.nombre : 'Cliente asignado'}</strong>
                        <span className="text-[10px] text-slate-400 font-mono block mt-0.5">{f.fecha} · Entrada: {f.entrada} {f.salida ? `| Salida: ${f.salida}` : ' (En curso)'}</span>
                      </div>

                      <div className="text-right">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          f.estado === 'Presente' || f.estado === 'Reemplazo' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-500'
                        }`}>
                          {f.estado}
                        </span>
                      </div>
                    </div>
                  );
                })}

                {fichajesDelEmpleado.length === 0 && (
                  <div className="py-8 text-center text-slate-500 text-xs italic">
                    No registraste fichadas con QR comercial durante este mes.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* VISTA DE SUPERVISOR / ADMIN / SEBASTIAN */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fadeIn">
          {/* CONTROL ADMINISTRATIVO IZQUIERDA */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-[#0f1c2e] border border-white/5 rounded-xl p-5 space-y-4">
              <div>
                <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">Mando de Control de Asistencia</h3>
                <p className="text-xs text-slate-400 mt-1">Supervise entradas forzadas, asigne excepciones y corrija planillas de manera administrativa.</p>
              </div>

              <div className="bg-slate-900 p-3 rounded-lg border border-white/5 space-y-2 select-none">
                <span className="text-[11px] text-[#ffb84d] font-bold uppercase tracking-wider block flex items-center gap-1">
                   <AlertCircle size={12} /> Umbral de Alerta de Demoras
                </span>
                <p className="text-[10px] text-slate-400 leading-normal">
                  Por regla comercial de SIL, los ingresos posteriores a las 08:10 AM sin aviso se notifican automáticamente como Tardanza en los reportes de calidad.
                </p>
              </div>

              {showManualForm ? (
                <form onSubmit={handleManualSubmit} className="bg-[#07111f] p-4 rounded-lg border border-[#ffb84d]/20 space-y-3">
                  <div className="text-xs font-bold text-[#ffb84d] uppercase border-b border-white/5 pb-1 flex items-center gap-1.5">
                    <Plus size={13} /> Forzar Registro Horario
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-300 font-semibold block">Trabajador</label>
                    <select
                      value={manualTrabajadorId}
                      onChange={(e) => setManualTrabajadorId(Number(e.target.value))}
                      className="w-full bg-[#0f1c2e] border border-white/10 text-xs rounded p-1.5 text-white"
                    >
                      {trabajadores.map(t => (
                        <option key={t.id} value={t.id}>{t.nombre}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-300 font-semibold block">Establecimiento / Cliente</label>
                    <select
                      value={manualClienteId}
                      onChange={(e) => setManualClienteId(Number(e.target.value))}
                      className="w-full bg-[#0f1c2e] border border-white/10 text-xs rounded p-1.5 text-white"
                    >
                      {clientes.map(c => (
                        <option key={c.id} value={c.id}>{c.nombre}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-300 font-semibold block">Ingreso</label>
                      <input
                        type="time"
                        value={manualEntrada}
                        onChange={(e) => setManualEntrada(e.target.value)}
                        className="w-full bg-[#0f1c2e] border border-white/10 text-xs rounded p-1.5 text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-300 font-semibold block">Egreso</label>
                      <input
                        type="time"
                        value={manualSalida}
                        onChange={(e) => setManualSalida(e.target.value)}
                        className="w-full bg-[#0f1c2e] border border-white/10 text-xs rounded p-1.5 text-white"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-300 font-semibold block">Tipo Fichaje</label>
                    <select
                      value={manualTipo}
                      onChange={(e) => setManualTipo(e.target.value as TipoFichaje)}
                      className="w-full bg-[#0f1c2e] border border-white/10 text-xs rounded p-1.5 text-white"
                    >
                      <option value="Rutinario">Rutinario</option>
                      <option value="Excepcional">Excepcional (Limpieza de Obra, etc)</option>
                    </select>
                  </div>

                  {manualTipo === 'Excepcional' && (
                    <div className="space-y-1">
                      <label className="text-[10px] text-purple-300 font-semibold block">Detalle de Obra / Excepcional</label>
                      <input
                        type="text"
                        value={manualExcepcional}
                        onChange={(e) => setManualExcepcional(e.target.value)}
                        className="w-full bg-[#0f1c2e] border border-white/10 text-xs rounded p-1.5 text-white"
                        placeholder="Ej: Limpieza de escombros de obra"
                      />
                    </div>
                  )}

                  <div className="flex gap-2 justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => setShowManualForm(false)}
                      className="p-1 px-2 bg-slate-800 text-slate-400 text-[10px] rounded"
                    >
                      Cerrar
                    </button>
                    <button
                      type="submit"
                      className="p-1 px-3.5 bg-emerald-700 hover:bg-emerald-600 font-bold text-white text-[10px] rounded"
                    >
                      + Registrar Fichaje
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  onClick={() => setShowManualForm(true)}
                  className="w-full py-2 bg-sky-650 hover:bg-sky-600 text-white font-bold rounded text-xs cursor-pointer transition-colors"
                >
                  Registrar Fichaje Forzoso Administrativamente
                </button>
              )}
            </div>
          </div>

          {/* LISTADO DE ASISTENCIAS EN VIVO DERECHA */}
          <div className="lg:col-span-8 space-y-4">
            <div className="bg-[#0f1c2e] border border-white/5 rounded-xl p-5 overflow-x-auto">
              <h3 className="text-sm font-bold text-white border-b border-white/10 pb-3 flex items-center justify-between">
                <span>Fichajes Registrados en el Sistema para Hoy ({HOY})</span>
                <span className="text-[11px] text-slate-400">Total Fichas Hoy: {fichajesHoy.length}</span>
              </h3>

              <table className="w-full text-xs text-left mt-3">
                <thead>
                  <tr className="border-b border-white/10 text-slate-400 uppercase font-black">
                    <th className="pb-2 text-left">Trabajador SIL</th>
                    <th className="pb-2 text-left">Cliente / Local</th>
                    <th className="pb-2 text-center">Fichada Ingreso</th>
                    <th className="pb-2 text-center">Fichada Salida</th>
                    <th className="pb-2 text-center">Clasificación asist.</th>
                    <th className="pb-2 text-right">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {fichajesHoy.map((f) => {
                    const oper = trabajadores.find(t => t.id === f.trabajadorId);
                    const cli = clientes.find(c => c.id === f.clienteId);
                    const reemplazadorID = f.reemplazoDeTrabajadorId;
                    const reemplazadorDeObj = reemplazadorID ? trabajadores.find(t => t.id === reemplazadorID) : null;

                    return (
                      <tr key={f.id} className="hover:bg-white/[0.01]">
                        {/* Nombre */}
                        <td className="py-3">
                          <strong className="text-white block">{oper ? oper.nombre : 'Operador'}</strong>
                          <span className="text-[10px] text-slate-400">Legajo {oper?.legajo}</span>
                        </td>
                        
                        {/* Cliente */}
                        <td className="py-3">
                          <span className="text-white font-medium block">{cli ? cli.nombre : 'AFIP'}</span>
                          <span className="text-[10px] text-slate-500 uppercase">({cli?.ciudad})</span>
                        </td>

                        {/* Entrada */}
                        <td className="py-3 text-center font-mono font-bold text-sky-400">
                          {f.entrada}
                        </td>

                        {/* Salida */}
                        <td className="py-3 text-center font-mono font-bold text-emerald-400">
                          {f.salida || '— En servicio'}
                        </td>

                        {/* Tipo de fichaje */}
                        <td className="py-3 text-center">
                          {f.tipo === 'Excepcional' ? (
                            <span className="bg-purple-500/10 border border-purple-400/20 text-purple-300 text-[9px] font-black px-1.5 py-0.5 rounded uppercase">
                              Excepcional: {f.excepcionalDetalle}
                            </span>
                          ) : (
                            <span className="bg-slate-800 text-slate-300 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase">
                              Rutinario Fijo
                            </span>
                          )}
                        </td>

                        {/* Estado */}
                        <td className="py-3 text-right">
                          <div className="space-y-1">
                            <span className={`text-[9px] font-black px-2 py-0.5 rounded ${
                              f.estado === 'Presente' ? 'bg-emerald-500/10 text-emerald-400' :
                              f.estado === 'Tardanza' ? 'bg-amber-500/10 text-amber-500' :
                              f.estado === 'Reemplazo' ? 'bg-purple-500/10 text-purple-400' : 'bg-rose-500/10 text-rose-400'
                            }`}>
                              {f.estado === 'Presente' ? 'Mismo Turno' : f.estado}
                            </span>
                            
                            {/* Alerta de reemplazo */}
                            {reemplazadorDeObj && (
                              <span className="block text-[8px] text-purple-300 font-semibold italic">
                                Suplente de {reemplazadorDeObj.nombre}
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  
                  {fichajesHoy.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-6 text-center text-slate-500 italic">
                        Ningún trabajador ha fichado hoy.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* FORMULARIO ADICIONAL EN CASO DE ESCANEO DE QR EXCEPCIONAL */}
      {simularQRObbraOpen && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-[#0f1c2e] border border-purple-500/35 rounded-xl p-5 w-full max-w-sm space-y-4 text-white">
            <div className="flex items-center gap-1.5 text-purple-400">
               <Scan size={18} className="animate-spin" />
               <h3 className="text-sm font-bold uppercase tracking-wider">Cargar Fichaje Excepcional</h3>
            </div>

            <form onSubmit={handleFicharQRExcepcional} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs text-sky-200 font-semibold block">Indicar Detalle de Obra u Operación Diferenciada:</label>
                <input
                  type="text"
                  required
                  value={excepcionalTextForm}
                  onChange={(e) => setExcepcionalTextForm(e.target.value)}
                  className="w-full bg-[#07111f] border border-purple-500/30 text-xs rounded p-2 text-white outline-none focus:border-purple-500 font-medium"
                  placeholder="Ej. Limpieza de obra gruesa de oficinas"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setSimularQRObbraOpen(false)}
                  className="p-1 px-3 bg-slate-800 text-slate-400 text-xs rounded"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="p-1 px-4 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded cursor-pointer transition-colors"
                >
                  Escanear QR Excepcional
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
