import React, { useState } from 'react';
import { Trabajador, Cliente, SolicitudReemplazo } from '../types';
import { User, RefreshCw, Star, MapPin, Building, Calendar, ShieldAlert, Heart, Filter, UserCheck, CheckCircle } from 'lucide-react';

interface ReemplazosTabProps {
  reemplazos: SolicitudReemplazo[];
  trabajadores: Trabajador[];
  clientes: Cliente[];
  onAddReemplazo: (r: SolicitudReemplazo) => void;
  onUpdateReemplazo: (r: SolicitudReemplazo) => void;
  readonly: boolean;
}

export function ReemplazosTab({
  reemplazos,
  trabajadores,
  clientes,
  onAddReemplazo,
  onUpdateReemplazo,
  readonly
}: ReemplazosTabProps) {
  // Estado para la planificación activa
  const [activeSolicitudId, setActiveSolicitudId] = useState<number | null>(null);
  
  // Modos de alta nueva
  const [isNewFormOpen, setIsNewFormOpen] = useState(false);
  const [ausenteId, setAusenteId] = useState<number>(trabajadores[0]?.id || 1);
  const [targetClienteId, setTargetClienteId] = useState<number>(clientes[0]?.id || 1);
  const [fechaReemplazo, setFechaReemplazo] = useState(new Date().toISOString().split('T')[0]);
  const [horarioOriginal, setHorarioOriginal] = useState('08:00 a 12:00');

  // Filtros de candidatos a reemplazo
  const [ciudadFiltro, setCiudadFiltro] = useState<string>('');
  const [soloFavoritos, setSoloFavoritos] = useState<boolean>(false);
  const [buscadorCandidato, setBuscadorCandidato] = useState<string>('');

  // Encontrar la solicitud activa para buscar candidatos
  const activeSolicitud = reemplazos.find(r => r.id === activeSolicitudId);
  const activeCliente = activeSolicitud ? clientes.find(c => c.id === activeSolicitud.clienteId) : null;
  const activeAusente = activeSolicitud ? trabajadores.find(t => t.id === activeSolicitud.trabajadorAusenteId) : null;

  // Auto-configurar el filtro de ciudad al seleccionar una solicitud
  const handleSelectSolicitud = (sol: SolicitudReemplazo) => {
    setActiveSolicitudId(sol.id);
    const cli = clientes.find(c => c.id === sol.clienteId);
    if (cli) {
      // Intentamos adivinar la ciudad por la dirección o nombre del cliente
      const detectCity = cli.nombre.toLowerCase().includes('diamante') ? 'Diamante' :
                         cli.nombre.toLowerCase().includes('crespo') ? 'Crespo' :
                         cli.nombre.toLowerCase().includes('santa fe') ? 'Santa Fe' : 'Paraná';
      setCiudadFiltro(detectCity);
    }
  };

  // Filtrar y ordenar candidatos disponibles
  // 1. disponibleParaReemplazo: true
  // 2. No es el ausente
  // 3. Coincidencia de ciudad si está cargado
  // 4. Buscar nombres
  // 5. Ordenado por favorito desc (favorito arriba de todo)
  const getCandidatos = () => {
    if (!activeSolicitud) return [];
    
    return trabajadores
      .filter(t => {
        // Solo operarios marcados como disponibles para suplencias
        if (!t.disponibleParaReemplazo) return false;
        // No auto-reemplazarse
        if (t.id === activeSolicitud.trabajadorAusenteId) return false;
        
        // Filtro Ciudad
        if (ciudadFiltro && t.ciudad.toLowerCase() !== ciudadFiltro.toLowerCase()) return false;
        
        // Filtro Favorito
        if (soloFavoritos && !t.favorito) return false;

        // Buscador texto
        if (buscadorCandidato && !t.nombre.toLowerCase().includes(buscadorCandidato.toLowerCase())) return false;

        return true;
      })
      .sort((a, b) => {
        // Favoritos arriba (true - false)
        if (a.favorito && !b.favorito) return -1;
        if (!a.favorito && b.favorito) return 1;
        return a.nombre.localeCompare(b.nombre);
      });
  };

  const candidatos = getCandidatos();

  // Guardar reemplazo asignado
  const asignarReemplazo = (candidatoId: number) => {
    if (!activeSolicitud) return;
    
    const updated: SolicitudReemplazo = {
      ...activeSolicitud,
      reemplazoTrabajadorId: candidatoId,
      estado: 'Asignado'
    };
    
    onUpdateReemplazo(updated);
    setActiveSolicitudId(null);
    alert("Reemplazo asignado con éxito. Se actualizó el control de horarios.");
  };

  // Crear una nueva solicitud de reemplazo
  const handleCrearSolicitud = (e: React.FormEvent) => {
    e.preventDefault();
    if (ausenteId === null) return;

    const chosenClient = clientes.find(c => c.id === targetClienteId);
    
    const nuevaSol: SolicitudReemplazo = {
      id: Date.now(),
      trabajadorAusenteId: ausenteId,
      fecha: fechaReemplazo,
      horarioOriginal: horarioOriginal,
      clienteId: targetClienteId,
      lugarTrabajoId: 'un-lugar',
      estado: 'Pendiente'
    };

    onAddReemplazo(nuevaSol);
    setIsNewFormOpen(false);
    setActiveSolicitudId(nuevaSol.id); // abre inmediatamente el buscador de suplentes!
    
    // Auto-preestablecer filtro ciudad del cliente nuevo
    if (chosenClient) {
      const detectCity = chosenClient.nombre.toLowerCase().includes('diamante') ? 'Diamante' :
                         chosenClient.nombre.toLowerCase().includes('crespo') ? 'Crespo' :
                         chosenClient.nombre.toLowerCase().includes('santa fe') ? 'Santa Fe' : 'Paraná';
      setCiudadFiltro(detectCity);
    }
  };

  return (
    <div className="section-container animate-fadeIn select-none">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-sky-400">Logística de Reemplazos</span>
          <h2 className="text-2xl font-bold text-white mt-1">Gestión de Suplencias</h2>
          <p className="text-sm text-slate-400">
            Busque inmediatamente cobertura para ausencias de personal. El sistema prioriza empleados favoritos y filtra por compatibilidad de ciudad.
          </p>
        </div>
        {!readonly && (
          <button
            onClick={() => setIsNewFormOpen(true)}
            className="btn bg-sky-600 hover:bg-sky-500 text-white flex items-center gap-2"
          >
            <RefreshCw size={18} /> Planificar Reemplazo Operativo
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* COLUMNA IZQUIERDA: SOLICITUDES DE COBERTURA PENDIENTES */}
        <div className="lg:col-span-5 space-y-4">
          <h3 className="text-base font-bold text-white border-b border-white/10 pb-2 flex items-center gap-2">
            <ShieldAlert size={18} className="text-amber-400" />
            Necesidades de Reemplazo
          </h3>

          <div className="space-y-3">
            {reemplazos.map((r) => {
              const ausente = trabajadores.find(t => t.id === r.trabajadorAusenteId);
              const reemplazo = trabajadores.find(t => t.id === r.reemplazoTrabajadorId);
              const cli = clientes.find(c => c.id === r.clienteId);
              const esActivo = activeSolicitudId === r.id;

              return (
                <div
                  key={r.id}
                  onClick={() => handleSelectSolicitud(r)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    esActivo 
                      ? 'bg-sky-500/10 border-sky-500' 
                      : 'bg-[#0f1c2e] border-white/5 hover:border-white/15'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] text-slate-400 flex items-center gap-1">
                      <Calendar size={11} /> {r.fecha} · {r.horarioOriginal}
                    </span>
                    <span className={`text-[9px] uppercase font-black px-2 py-0.5 rounded ${
                      r.estado === 'Pendiente' ? 'bg-amber-500/10 text-amber-400 animate-pulse' : 'bg-emerald-500/10 text-emerald-400'
                    }`}>
                      {r.estado === 'Pendiente' ? 'Sin Cobertura ⚠️' : 'Cubierto ✓'}
                    </span>
                  </div>

                  <div className="text-sm font-bold text-white mb-1">
                    {ausente ? ausente.nombre : 'Empleado Desconocido'} <span className="text-xs text-rose-400 font-normal">(Ausente)</span>
                  </div>

                  <div className="text-xs text-slate-300 flex items-center gap-1 mb-3">
                    <Building size={12} className="text-slate-400" />
                    <span>Lugar: <strong>{cli ? cli.nombre : 'Cliente'}</strong> ({cli?.ciudad})</span>
                  </div>

                  {reemplazo ? (
                    <div className="bg-emerald-950/40 p-2.5 rounded border border-emerald-500/20 text-xs text-emerald-300 flex items-center gap-2">
                      <UserCheck size={14} />
                      <div>
                        <span>Reemplazo asignado: <strong>{reemplazo.nombre}</strong></span>
                        <span className="block text-[10px] text-emerald-400/80">({reemplazo.ciudad} · Tel: {reemplazo.telefono})</span>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-amber-950/20 p-2 rounded border border-amber-500/25 text-xs text-amber-300 text-center font-bold">
                       Haga clic para buscar reemplazos disponibles en la ciudad
                    </div>
                  )}
                </div>
              );
            })}

            {reemplazos.length === 0 && (
              <div className="bg-[#0f1c2e] p-6 rounded-xl border border-white/5 text-slate-500 text-center italic">
                No hay alertas de asistencias pendientes de reemplazo. Todo cubierto.
              </div>
            )}
          </div>
        </div>

        {/* COLUMNA DERECHA: INTEGRACIÓN INTELIGENTE DE BUSCADOR CON RECURRENTES Y FAVORITOS */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="text-base font-bold text-white border-b border-white/10 pb-2 flex items-center justify-between">
            <span>🔍 Buscador Inteligente de Reemplazos SIL</span>
            {activeSolicitudId ? (
              <span className="text-xs text-sky-400 p-1 px-2.5 bg-sky-950/50 border border-sky-400/20 rounded-full font-semibold animate-pulse">
                Filtrando para {activeAusente?.nombre}
              </span>
            ) : null}
          </h3>

          {activeSolicitud ? (
            <div className="bg-[#0c1a2b] border border-sky-500/20 rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap gap-4 items-center justify-between bg-[#07111f] p-3 rounded-lg border border-white/5">
                <div>
                  <h4 className="text-xs text-slate-400 font-bold uppercase tracking-wider">Cliente de Destino:</h4>
                  <div className="text-sm font-black text-white">{activeCliente?.nombre}</div>
                  <div className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                    <MapPin size={10} /> {activeCliente?.direccion} ({activeCliente?.ciudad})
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {/* Filtro por Ciudad incorporado recomendando el exacto */}
                  <div className="space-y-1">
                    <span className="text-[10px] text-sky-300 font-bold uppercase tracking-wider block">Filtro por Ciudad</span>
                    <select
                      value={ciudadFiltro}
                      onChange={(e) => setCiudadFiltro(e.target.value)}
                      className="bg-[#0f1c2e] text-xs text-white border border-white/10 rounded p-1 px-2.5 focus:border-sky-500 outline-none cursor-pointer"
                    >
                      <option value="">Todas de Entre Ríos</option>
                      <option value="Paraná">Paraná</option>
                      <option value="Santa Fe">Santa Fe</option>
                      <option value="Crespo">Crespo</option>
                      <option value="Diamante">Diamante</option>
                    </select>
                  </div>

                  {/* Interruptor solo favoritos */}
                  <button
                    onClick={() => setSoloFavoritos(!soloFavoritos)}
                    className={`flex items-center gap-1.5 p-1 px-2.5 rounded text-xs transition-colors cursor-pointer ${
                      soloFavoritos ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30 font-bold' : 'bg-[#0f1c2e] text-slate-400'
                    }`}
                  >
                    <Heart size={12} fill={soloFavoritos ? "currentColor" : "none"} /> Solo Favoritos
                  </button>
                </div>
              </div>

              {/* Buscador de candidatos de texto libre */}
              <input
                type="text"
                placeholder="Buscar candidato por nombre o legajo..."
                value={buscadorCandidato}
                onChange={(e) => setBuscadorCandidato(e.target.value)}
                className="w-full bg-[#07111f] border border-white/5 text-xs text-white rounded p-2.5 outline-none focus:border-sky-500"
              />

              {/* Lista de candidatos prioritarios */}
              <div className="space-y-2.5 max-h-[400px] overflow-y-auto pr-1">
                <span className="text-[11px] font-bold text-sky-400 uppercase tracking-wider block">
                  Candidatos Recomendados (Disponibles para reemplazos):
                </span>

                {candidatos.map((cand) => {
                  const deMismaCiudad = cand.ciudad.toLowerCase() === activeCliente?.ciudad.toLowerCase();

                  return (
                    <div
                      key={cand.id}
                      className="bg-[#0f1c2e] border border-white/5 hover:border-white/15 p-3 rounded-lg flex items-center justify-between gap-4 transition-colors"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white">{cand.nombre}</span>
                          {cand.favorito && (
                            <span className="bg-amber-400/10 text-amber-400 text-[9px] font-extrabold px-1.5 py-0.5 rounded flex items-center gap-0.5">
                              <Star size={8} fill="currentColor" /> FAVORITO
                            </span>
                          )}
                          {deMismaCiudad && (
                            <span className="bg-emerald-500/10 text-emerald-400 text-[9px] font-black px-1.5 py-0.5 rounded">
                              Misma Ciudad 👍
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-2 text-[10px] text-slate-400">
                          <span>Ciudad: <strong>{cand.ciudad}</strong></span>
                          <span>·</span>
                          <span>Sector: {cand.sector}</span>
                          <span>·</span>
                          <span>Tel: {cand.telefono}</span>
                        </div>
                      </div>

                      {!readonly ? (
                        <button
                          onClick={() => asignarReemplazo(cand.id)}
                          className="btn py-1 px-3 bg-sky-600/20 hover:bg-sky-600 border border-sky-400/40 text-sky-200 hover:text-white rounded text-xs font-bold tracking-wide cursor-pointer transition-colors"
                        >
                          Asignar Turno Reemplazo
                        </button>
                      ) : (
                        <span className="text-xs text-slate-500 italic">Lectura</span>
                      )}
                    </div>
                  );
                })}

                {candidatos.length === 0 && (
                  <div className="bg-[#07111f] p-8 rounded border border-dashed border-white/5 text-slate-500 text-center text-xs">
                    Ningún operario con disponibilidad coincide con los filtros de ciudad o favoritos en {ciudadFiltro || "Paraná"}.
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-[#0f1c2e] p-12 rounded-xl text-center border border-white/5 text-slate-400 flex flex-col items-center justify-center space-y-3">
              <RefreshCw size={36} className="text-sky-500 animate-spin" />
              <p className="font-medium text-sm">Seleccione una necesidad de reemplazo de la lista a la izquierda</p>
              <p className="text-xs text-slate-500">Un algoritmo sugerirá los empleados idóneos que compartan localidad y destaquen en favoritos.</p>
            </div>
          )}
        </div>
      </div>

      {/* FORMULARIO FLOTANTE NUEVO REGISTRO */}
      {isNewFormOpen && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-[#0f1c2e] border border-white/10 rounded-xl p-6 w-full max-w-md space-y-4 text-white">
            <h3 className="text-base font-bold text-white border-b border-white/10 pb-2">
              Registrar Ausencia Requiriente de Reemplazo
            </h3>

            <form onSubmit={handleCrearSolicitud} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs text-sky-200 block font-semibold">1. Trabajador Ausente / De Licencia</label>
                <select
                  value={ausenteId}
                  onChange={(e) => setAusenteId(Number(e.target.value))}
                  className="w-full bg-[#07111f] border border-white/10 block rounded p-2 text-sm text-white"
                >
                  {trabajadores.map(t => (
                    <option key={t.id} value={t.id}>{t.nombre} (Legajo {t.legajo} · {t.ciudad})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-sky-200 block font-semibold">2. Local / Cliente correspondiente SÍ o SÍ</label>
                <select
                  value={targetClienteId}
                  onChange={(e) => setTargetClienteId(Number(e.target.value))}
                  className="w-full bg-[#07111f] border border-white/10 block rounded p-2 text-sm text-white"
                >
                  {clientes.map(c => (
                    <option key={c.id} value={c.id}>{c.nombre} ({c.direccion})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs text-sky-200 block font-semibold">3. Fecha de Ausencia</label>
                  <input
                    type="date"
                    required
                    value={fechaReemplazo}
                    onChange={(e) => setFechaReemplazo(e.target.value)}
                    className="w-full bg-[#07111f] border border-white/10 block rounded p-2 text-xs text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-sky-200 block font-semibold">4. Rango de Horas</label>
                  <input
                    type="text"
                    required
                    value={horarioOriginal}
                    onChange={(e) => setHorarioOriginal(e.target.value)}
                    className="w-full bg-[#07111f] border border-[#ffb84d]/30 block rounded p-2 text-xs text-white font-mono"
                    placeholder="08:00 - 12:00"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsNewFormOpen(false)}
                  className="btn bg-slate-800 text-slate-300 hover:bg-slate-700 py-1.5 px-3 rounded text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn bg-sky-600 hover:bg-sky-500 text-white py-1.5 px-4 rounded text-xs font-bold"
                >
                  Crear y Continuar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
