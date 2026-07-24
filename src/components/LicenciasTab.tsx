import React, { useState } from 'react';
import { Licencia, Trabajador, TipoLicencia } from '../types';
import { Calendar, User, FileText, Upload, Check, X, ShieldAlert, BadgeInfo, CheckSquare, Clock } from 'lucide-react';

interface LicenciasTabProps {
  licencias: Licencia[];
  trabajadores: Trabajador[];
  onAddLicencia: (l: Licencia) => void;
  onUpdateLicencia: (l: Licencia) => void;
  readonly: boolean;
}

export function LicenciasTab({
  licencias,
  trabajadores,
  onAddLicencia,
  onUpdateLicencia,
  readonly
}: LicenciasTabProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [trabajadorId, setTrabajadorId] = useState<number>(trabajadores[0]?.id || 1);
  const [tipo, setTipo] = useState<TipoLicencia>('Certificado Médico');
  const [fechaInicio, setFechaInicio] = useState(new Date().toISOString().split('T')[0]);
  const [fechaFin, setFechaFin] = useState(new Date().toISOString().split('T')[0]);
  const [comentarios, setComentarios] = useState('');
  
  // Simulación de archivo adjunto
  const [certificadoFile, setCertificadoFile] = useState<string>('');
  const [isUploadingSim, setIsUploadingSim] = useState(false);

  const handleSimulateUpload = () => {
    setIsUploadingSim(true);
    setTimeout(() => {
      setIsUploadingSim(false);
      const fakeNames = [
        'certificado_medico_validez_oficial.pdf',
        'alta_medica_art_provincia_seguros.pdf',
        'comprobante_tramite_constancia.jpg',
        'notificacion_vacaciones_firmada.pdf'
      ];
      const randomName = fakeNames[Math.floor(Math.random() * fakeNames.length)];
      setCertificadoFile(randomName);
    }, 1200);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fechaInicio || !fechaFin) {
      alert("Seleccione rango de fechas");
      return;
    }

    const nuevaLic: Licencia = {
      id: Date.now(),
      trabajadorId,
      tipo,
      fechaInicio,
      fechaFin,
      comentarios: comentarios.trim() || 'Trámite presentado formalmente.',
      estado: 'Pendiente',
      comprobanteNombre: certificadoFile || undefined
    };

    onAddLicencia(nuevaLic);
    setIsFormOpen(false);
    // Limpieza
    setComentarios('');
    setCertificadoFile('');
    alert("Solicitud de licencia guardada en estado PENDIENTE.");
  };

  const handleSetStatus = (lic: Licencia, newStatus: 'Aprobado' | 'Rechazado') => {
    onUpdateLicencia({
      ...lic,
      estado: newStatus
    });
  };

  return (
    <div className="section-container animate-fadeIn select-none">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-sky-400">Licencias y Ausentismo</span>
          <h2 className="text-2xl font-bold text-white mt-1">Control de Licencias Justificadas</h2>
          <p className="text-sm text-slate-400">
            Administre certificados médicos, licencias por ART, periodo de vacaciones y justificaciones personales de empleados de SIL.
          </p>
        </div>
        <button
          onClick={() => setIsFormOpen(true)}
          className="btn bg-[#ffb84d]/20 hover:bg-[#ffb84d]/30 text-[#ffb84d] border border-[#ffb84d]/35 flex items-center gap-2 font-semibold"
        >
          Filtrar / Ingresar Licencia Justificada
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* PANEL DE FORMULARIO SI ESTÁ ABIERTO */}
        {isFormOpen && (
          <div className="lg:col-span-1 bg-[#0c1a2b] border border-white/10 rounded-xl p-5 space-y-4 animate-slideIn">
            <h3 className="text-sm font-bold text-white border-b border-white/5 pb-2 uppercase tracking-widest text-[#ffb84d]">
              Cargar Solicitud de Licencia
            </h3>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs text-sky-200 font-semibold block">Trabajador</label>
                <select
                  value={trabajadorId}
                  onChange={(e) => setTrabajadorId(Number(e.target.value))}
                  className="w-full bg-[#07111f] border border-white/10 text-xs rounded p-2 text-white outline-none"
                >
                  {trabajadores.map(t => (
                    <option key={t.id} value={t.id}>{t.nombre} (Legajo {t.legajo})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-sky-200 font-semibold block">Tipo de Licencia</label>
                <select
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value as TipoLicencia)}
                  className="w-full bg-[#07111f] border border-white/10 text-xs rounded p-2 text-white outline-none"
                >
                  <option value="Certificado Médico">🩺 Certificado Médico</option>
                  <option value="Vacaciones">🏖️ Vacaciones anuales</option>
                  <option value="ART">🩹 Accidente de Trabajo (ART)</option>
                  <option value="Personal">👤 Motivo Personal Justificado</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-xs text-sky-200 font-semibold block">Fecha Inicio</label>
                  <input
                    type="date"
                    required
                    value={fechaInicio}
                    onChange={(e) => setFechaInicio(e.target.value)}
                    className="w-full bg-[#07111f] border border-white/10 text-xs rounded p-2 text-white outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-sky-200 font-semibold block">Fecha Fin</label>
                  <input
                    type="date"
                    required
                    value={fechaFin}
                    onChange={(e) => setFechaFin(e.target.value)}
                    className="w-full bg-[#07111f] border border-white/10 text-xs rounded p-2 text-white outline-none"
                  />
                </div>
              </div>

              {/* Botón Simular comprobante adjunto */}
              {(tipo === 'Certificado Médico' || tipo === 'ART' || tipo === 'Vacaciones') && (
                <div className="space-y-1 bg-[#07111f] p-3 rounded border border-white/5 space-y-2">
                  <div className="text-[11px] text-slate-300 font-bold block">
                    {tipo === 'Certificado Médico' ? '🩺 CARGAR CERTIFICADO EN PDF / FOTO' : 'Adjuntar Comprobante Firmado'}
                  </div>
                  
                  {certificadoFile ? (
                    <div className="text-[10px] text-emerald-400 font-semibold truncate bg-emerald-950/20 p-2 rounded flex items-center gap-1">
                      <Check size={12} /> {certificadoFile}
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={isUploadingSim}
                      onClick={handleSimulateUpload}
                      className="w-full bg-sky-950/40 hover:bg-sky-950 border border-sky-400/30 text-xs text-sky-200 p-2 rounded cursor-pointer transition-all flex items-center justify-center gap-1.5"
                    >
                      <Upload size={12} />
                      {isUploadingSim ? 'Procesando archivo...' : 'Seleccionar PDF o Escanear Foto'}
                    </button>
                  )}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs text-sky-200 font-semibold block">Notas adicionales / Diagnóstico</label>
                <textarea
                  value={comentarios}
                  onChange={(e) => setComentarios(e.target.value)}
                  className="w-full bg-[#07111f] border border-white/10 text-xs rounded p-2 text-white outline-none"
                  rows={2}
                  placeholder="Ej. Diagnóstico gripe simple, aislamiento preventivo por 48 hs..."
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="p-1 px-3 bg-slate-800 text-slate-400 text-xs rounded cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="p-1 px-4 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded cursor-pointer"
                >
                  Guardar Licencia
                </button>
              </div>
            </form>
          </div>
        )}

        {/* LISTADO DE LICENCIAS CARGADAS EN EL SISTEMA */}
        <div className={isFormOpen ? "lg:col-span-2 space-y-4" : "lg:col-span-3 space-y-4"}>
          <div className="bg-[#0f1c2e] border border-white/5 rounded-xl p-5">
            <h3 className="text-sm font-bold text-white border-b border-white/10 pb-3 flex items-center justify-between">
              <span>Historial General de Justificaciones Médicas y Vacaciones</span>
              <span className="text-xs text-slate-400 text-[11px] font-normal">Presentadas: {licencias.length}</span>
            </h3>

            <div className="divide-y divide-white/5 mt-2">
              {licencias.map((l) => {
                const trab = trabajadores.find(t => t.id === l.trabajadorId);
                return (
                  <div key={l.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <span className="text-sm font-bold text-white">{trab ? trab.nombre : 'Empleado'}</span>
                        <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded ${
                          l.tipo === 'Certificado Médico' ? 'bg-[#ff6b7a]/15 text-[#ff6b7a]' :
                          l.tipo === 'ART' ? 'bg-amber-500/15 text-orange-400' :
                          l.tipo === 'Vacaciones' ? 'bg-sky-400/15 text-sky-400' : 'bg-slate-400/10 text-slate-300'
                        }`}>
                          {l.tipo}
                        </span>
                        
                        {/* Estado badge */}
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                          l.estado === 'Aprobado' ? 'bg-emerald-500/10 text-emerald-400' :
                          l.estado === 'Pendiente' ? 'bg-[#ffb84d]/10 text-[#ffb84d] animate-pulse' : 'bg-rose-500/10 text-rose-400'
                        }`}>
                          {l.estado === 'Aprobado' ? 'Aprobado ✓' : l.estado === 'Pendiente' ? 'Pendiente ⏳' : 'Rechazado ✕'}
                        </span>
                      </div>

                      <div className="text-xs text-[#bfd0e3] flex items-center gap-1">
                        <Calendar size={12} className="text-sky-400" />
                        <span>Intervalo: <strong>{l.fechaInicio}</strong> al <strong>{l.fechaFin}</strong></span>
                      </div>

                      <p className="text-xs text-slate-400 italic">
                        &quot;{l.comentarios}&quot;
                      </p>

                      {l.comprobanteNombre && (
                        <div className="text-[10px] text-sky-300 hover:underline flex items-center gap-1 cursor-pointer">
                          <FileText size={10} /> Copia certificada adjunta: {l.comprobanteNombre}
                        </div>
                      )}
                    </div>

                    {/* Acciones de Autorización para Supervisor/Admin si está pendiente y no es lectura */}
                    {!readonly && l.estado === 'Pendiente' && (
                      <div className="flex items-center gap-1 select-none">
                        <button
                          onClick={() => handleSetStatus(l, 'Aprobado')}
                          className="p-1 px-2.5 bg-emerald-900/40 hover:bg-emerald-800 border border-emerald-500/30 text-emerald-400 rounded text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Check size={12} /> Aprobar
                        </button>
                        <button
                          onClick={() => handleSetStatus(l, 'Rechazado')}
                          className="p-1 px-2.5 bg-rose-950/40 hover:bg-rose-900 border border-rose-500/20 text-rose-400 rounded text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <X size={12} /> Rechazar
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}

              {licencias.length === 0 && (
                <div className="py-8 text-center text-slate-500 text-xs italic">
                  Ningún empleado ha presentado licencias o justificaciones médicas aún.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
