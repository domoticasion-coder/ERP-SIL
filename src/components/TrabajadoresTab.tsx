import React, { useState } from 'react';
import { Trabajador, Cliente, LugarTrabajoFijo, HorarioFijo, Sector, EstadoTrabajador } from '../types';
import { User, Phone, MapPin, Building, Clock, Star, Edit, Trash2, Calendar, FileText, CheckCircle, Search, UserPlus } from 'lucide-react';

interface TrabajadoresTabProps {
  trabajadores: Trabajador[];
  clientes: Cliente[];
  onAddTrabajador: (t: Trabajador) => void;
  onUpdateTrabajador: (t: Trabajador) => void;
  onDeleteTrabajador: (id: number) => void;
  readonly: boolean;
}

export function TrabajadoresTab({
  trabajadores,
  clientes,
  onAddTrabajador,
  onUpdateTrabajador,
  onDeleteTrabajador,
  readonly
}: TrabajadoresTabProps) {
  const [search, setSearch] = useState('');
  const [selectedSector, setSelectedSector] = useState<string>('');
  const [selectedCiudad, setSelectedCiudad] = useState<string>('');
  const [selectedEstado, setSelectedEstado] = useState<string>('');

  // Estados para el Modal Formulario
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWorker, setEditingWorker] = useState<Trabajador | null>(null);

  // Campos de formulario
  const [nombre, setNombre] = useState('');
  const [legajo, setLegajo] = useState('');
  const [sector, setSector] = useState<Sector>('Operativo');
  const [turno, setTurno] = useState('Mañana');
  const [telefono, setTelefono] = useState('');
  const [ciudad, setCiudad] = useState('Paraná');
  const [favorito, setFavorito] = useState(false);
  const [disponibleParaReemplazo, setDisponibleParaReemplazo] = useState(true);
  const [clienteAsignadoId, setClienteAsignadoId] = useState<number>(clientes[0]?.id || 1);
  const [rutinaFija, setRutinaFija] = useState('');
  const [horasMensualesProgramadas, setHorasMensualesProgramadas] = useState(80);
  const [estado, setEstado] = useState<EstadoTrabajador>('Activo');

  // Lugares de trabajo temporales en el form
  const [lugares, setLugares] = useState<LugarTrabajoFijo[]>([
    { id: 'loc-1', nombre: 'Sector A', direccion: 'Urquiza 100' }
  ]);
  const [nuevoLugarNombre, setNuevoLugarNombre] = useState('');
  const [nuevoLugarDireccion, setNuevoLugarDireccion] = useState('');

  // Horarios fijos semanales temporales en el form
  const [horarios, setHorarios] = useState<HorarioFijo[]>([
    { diaSemana: 'Lunes', entrada: '08:00', salida: '12:00' },
    { diaSemana: 'Miércoles', entrada: '08:00', salida: '12:00' },
    { diaSemana: 'Viernes', entrada: '08:00', salida: '12:00' }
  ]);
  const [nuevoDia, setNuevoDia] = useState('Lunes');
  const [nuevoEntrada, setNuevoEntrada] = useState('08:00');
  const [nuevoSalida, setNuevoSalida] = useState('12:00');

  // Inicializar para agregar o editar
  const openAddModal = () => {
    setEditingWorker(null);
    setNombre('');
    setLegajo(`L-0${trabajadores.length + 15}`);
    setSector('Operativo');
    setTurno('Mañana');
    setTelefono('+54 9 343 ');
    setCiudad('Paraná');
    setFavorito(false);
    setDisponibleParaReemplazo(true);
    setClienteAsignadoId(clientes[0]?.id || 1);
    setRutinaFija('Limpieza general de oficinas, desodorización, mopeado diario de pasillos y provisión de jabones.');
    setHorasMensualesProgramadas(80);
    setEstado('Activo');
    setLugares([{ id: 'loc-1', nombre: 'Planta Principal', direccion: '' }]);
    setHorarios([
      { diaSemana: 'Lunes', entrada: '08:00', salida: '12:00' },
      { diaSemana: 'Miércoles', entrada: '08:00', salida: '12:00' },
      { diaSemana: 'Viernes', entrada: '08:00', salida: '12:00' }
    ]);
    setIsModalOpen(true);
  };

  const openEditModal = (w: Trabajador) => {
    setEditingWorker(w);
    setNombre(w.nombre);
    setLegajo(w.legajo);
    setSector(w.sector);
    setTurno(w.turno);
    setTelefono(w.telefono);
    setCiudad(w.ciudad);
    setFavorito(w.favorito);
    setDisponibleParaReemplazo(w.disponibleParaReemplazo);
    setClienteAsignadoId(w.clienteAsignadoId);
    setRutinaFija(w.rutinaFija);
    setHorasMensualesProgramadas(w.horasMensualesProgramadas);
    setEstado(w.estado);
    setLugares(w.lugaresTrabajoFijos || []);
    setHorarios(w.horariosFijos || []);
    setIsModalOpen(true);
  };

  // Guardar formulario
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !legajo.trim()) {
      alert("Por favor ingrese nombre y legajo");
      return;
    }

    if (!clienteAsignadoId) {
      alert("Es obligatorio (SÍ O SÍ) asignar un cliente principal al trabajador.");
      return;
    }

    const compiledWorker: Trabajador = {
      id: editingWorker ? editingWorker.id : Date.now(),
      nombre,
      legajo,
      sector,
      turno,
      telefono,
      estado,
      ciudad,
      favorito,
      disponibleParaReemplazo,
      clienteAsignadoId,
      rutinaFija,
      horariosFijos: horarios,
      lugaresTrabajoFijos: lugares,
      horasMensualesProgramadas: Number(horasMensualesProgramadas)
    };

    if (editingWorker) {
      onUpdateWorker(compiledWorker);
    } else {
      onAddWorker(compiledWorker);
    }
    setIsModalOpen(false);
  };

  const onAddWorker = (w: Trabajador) => {
    onAddWorkerLocal(w);
  };

  const onAddWorkerLocal = (w: Trabajador) => {
    onAddTrabajador(w);
  };

  const onUpdateWorker = (w: Trabajador) => {
    onUpdateTrabajador(w);
  };

  const toggleFavorite = (w: Trabajador) => {
    if (readonly) return;
    onUpdateWorker({ ...w, favorito: !w.favorito });
  };

  // Manejar lugares de trabajo temporales
  const addLugar = () => {
    if (!nuevoLugarNombre.trim()) return;
    const item: LugarTrabajoFijo = {
      id: `loc-${Date.now()}`,
      nombre: nuevoLugarNombre,
      direccion: nuevoLugarDireccion
    };
    setLugares([...lugares, item]);
    setNuevoLugarNombre('');
    setNuevoLugarDireccion('');
  };

  const removeLugar = (id: string) => {
    setLugares(lugares.filter(l => l.id !== id));
  };

  // Manejar horarios temporales
  const addHorario = () => {
    // Evitar duplicar el mismo día para hacerlo simple o permitir múltiples
    const item: HorarioFijo = {
      diaSemana: nuevoDia,
      entrada: nuevoEntrada,
      salida: nuevoSalida
    };
    setHorarios([...horarios, item]);
  };

  const removeHorario = (index: number) => {
    setHorarios(horarios.filter((_, i) => i !== index));
  };

  // Extracción de filtros únicos
  const ciudadesDisponibles = Array.from(new Set(trabajadores.map(t => t.ciudad)));

  // Filtrado de trabajadores
  const filtered = trabajadores.filter(t => {
    const matchSearch = t.nombre.toLowerCase().includes(search.toLowerCase()) || t.legajo.toLowerCase().includes(search.toLowerCase());
    const matchSector = !selectedSector || t.sector === selectedSector;
    const matchCiudad = !selectedCiudad || t.ciudad === selectedCiudad;
    const matchEstado = !selectedEstado || t.estado === selectedEstado;
    return matchSearch && matchSector && matchCiudad && matchEstado;
  });

  return (
    <div className="section-container animate-fadeIn">
      {/* HEADER DE SECCIÓN */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-sky-400">Recursos Humanos</span>
          <h2 className="text-2xl font-bold text-white mt-1">Panel de Trabajadores</h2>
          <p className="text-sm text-slate-400">
            Cada trabajador cuenta obligatoriamente con un cliente asignado, rutina fija, locaciones múltiples y horarios estipulados.
          </p>
        </div>
        {!readonly && (
          <button
            onClick={openAddModal}
            className="btn bg-sky-600 hover:bg-sky-500 text-white flex items-center gap-2 self-start md:self-auto"
          >
            <UserPlus size={18} />
            Ingresar Nuevo Trabajador
          </button>
        )}
      </div>

      {/* BARRA DE FILTROS */}
      <div className="flex flex-wrap gap-3 bg-[#0c1a2b]/80 border border-white/5 p-4 rounded-xl mb-6">
        <div className="flex-1 min-w-[240px] relative">
          <span className="absolute left-3 top-3.5 text-slate-400">
            <Search size={16} />
          </span>
          <input
            type="text"
            placeholder="Buscar por nombre o legajo de empleado..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#07111f] border border-white/10 rounded-lg pl-9 pr-4 py-2.5 text-sm outline-none text-white focus:border-sky-500 transition-colors"
          />
        </div>

        <select
          value={selectedSector}
          onChange={(e) => setSelectedSector(e.target.value)}
          className="bg-[#07111f] border border-white/10 rounded-lg px-3 py-2.5 text-sm outline-none text-white focus:border-sky-500"
        >
          <option value="">Sectores (Todos)</option>
          <option value="Operativo">Operativos</option>
          <option value="Supervisión">Supervisores</option>
          <option value="Administración">Administrativos</option>
        </select>

        <select
          value={selectedCiudad}
          onChange={(e) => setSelectedCiudad(e.target.value)}
          className="bg-[#07111f] border border-white/10 rounded-lg px-3 py-2.5 text-sm outline-none text-white focus:border-sky-500"
        >
          <option value="">Ciudades (Todas)</option>
          {ciudadesDisponibles.map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <select
          value={selectedEstado}
          onChange={(e) => setSelectedEstado(e.target.value)}
          className="bg-[#07111f] border border-white/10 rounded-lg px-3 py-2.5 text-sm outline-none text-white focus:border-sky-500"
        >
          <option value="">Estados (Todos)</option>
          <option value="Activo">🟢 Activos</option>
          <option value="Licencia">🏖️ En Licencia</option>
          <option value="Suspensión">⛔ Suspendidos</option>
        </select>
      </div>

      {/* GRILLA DE TARJETAS DE TRABAJADORES */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map((t) => {
          const clientObj = clientes.find(c => c.id === t.clienteAsignadoId);
          return (
            <div
              key={t.id}
              className="bg-[#0f1c2e] border border-white/10 rounded-xl p-5 hover:border-sky-500/30 transition-all flex flex-col justify-between"
            >
              <div>
                {/* Header de la tarjeta */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                       <h3 className="text-base font-bold text-white">{t.nombre}</h3>
                       <button
                         onClick={() => toggleFavorite(t)}
                         className={`cursor-pointer transition-transform active:scale-95 ${t.favorito ? 'text-amber-400' : 'text-slate-500 hover:text-slate-400'}`}
                         title={t.favorito ? "Quitar de favoritos" : "Marcar como favorito"}
                       >
                         <Star size={16} fill={t.favorito ? "currentColor" : "none"} />
                       </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <span className="text-xs bg-slate-800 text-slate-300 font-semibold px-2 py-0.5 rounded">
                        Legajo: {t.legajo}
                      </span>
                      <span className="text-xs bg-sky-950 text-sky-300 px-2 py-0.5 rounded font-medium">
                        {t.sector}
                      </span>
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                        t.estado === 'Activo' ? 'bg-emerald-500/10 text-emerald-400' :
                        t.estado === 'Licencia' ? 'bg-amber-500/10 text-amber-400' : 'bg-rose-500/10 text-rose-400'
                      }`}>
                        {t.estado === 'Activo' ? '🟢 Activo' : t.estado === 'Licencia' ? '🏖️ En Licencia' : '⛔ Suspendido'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                     <span className="bg-[#07111f] border border-white/5 rounded text-[11px] text-slate-300 px-2 py-1 flex items-center gap-1">
                       <MapPin size={11} className="text-sky-400" /> {t.ciudad}
                     </span>
                  </div>
                </div>

                {/* Cliente asignado obligatorio */}
                <div className="bg-[#07111f] p-3 rounded-lg border border-white/5 mb-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-sky-400">
                    <Building size={13} />
                    <span>CLIENTE ASIGNADO (OBLIGATORIO):</span>
                  </div>
                  <div className="text-sm font-semibold text-white ml-5">
                    {clientObj ? clientObj.nombre : '⚠️ Sin cliente obligatorio'}
                    {clientObj && <span className="text-xs text-slate-400 font-normal ml-2">({clientObj.direccion})</span>}
                  </div>
                </div>

                {/* Rutina Fija */}
                <div className="space-y-1 mb-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                    <FileText size={13} className="text-slate-300" />
                    <span>RUTINA DIARIA FIJA:</span>
                  </div>
                  <p className="text-xs text-slate-300 pl-5 leading-relaxed bg-white/5 rounded p-2 italic border-l-2 border-slate-500">
                    {t.rutinaFija || "No hay una rutina fija configurada..."}
                  </p>
                </div>

                {/* Grilla técnica: Horas e Locales */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  {/* Lugares fijos */}
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-bold text-slate-400 tracking-wider block">LUGARES DE TRABAJO FIJOS:</span>
                    <div className="flex flex-col gap-1 pl-1">
                      {t.lugaresTrabajoFijos && t.lugaresTrabajoFijos.length > 0 ? (
                        t.lugaresTrabajoFijos.map((l, i) => (
                          <div key={l.id || i} className="text-[11px] text-slate-300 bg-[#07111f] px-2 py-1 rounded truncate border border-white/5" title={l.nombre}>
                            🏢 {l.nombre}
                          </div>
                        ))
                      ) : (
                        <span className="text-[11px] text-slate-500 italic">No hay locales asignados</span>
                      )}
                    </div>
                  </div>

                  {/* Horarios fijos y Horas totales */}
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-bold text-slate-400 tracking-wider block">HORAS MENSUALES PROGRAMADAS:</span>
                    <div className="text-lg font-black text-sky-400 flex items-center gap-1">
                      <Clock size={16} />
                      {t.horasMensualesProgramadas}hs/m
                    </div>
                    {/* Disponibilidad para reemplazo */}
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded inline-block ${
                      t.disponibleParaReemplazo ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                    }`}>
                      {t.disponibleParaReemplazo ? '✓ Disponible para reemplazos' : '✗ No disponible para suplencias'}
                    </span>
                  </div>
                </div>

                {/* Horarios fijos listados */}
                <div className="border-t border-white/5 pt-3 mb-4">
                  <span className="text-[11px] text-slate-400 font-bold block mb-1">HORARIO FIJO SEMANAL:</span>
                  <div className="flex flex-wrap gap-1">
                    {t.horariosFijos && t.horariosFijos.length > 0 ? (
                      t.horariosFijos.map((h, i) => (
                        <span key={i} className="text-[10px] bg-slate-900 text-slate-300 px-2 py-0.5 rounded border border-white/5">
                          {h.diaSemana}: {h.entrada} - {h.salida}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-500 italic">Sin horario asignado</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Botonera de Acciones si no es lectura y no es supervisor */}
              {!readonly && (
                <div className="flex items-center justify-end gap-2 border-t border-white/5 pt-3 select-none">
                  <button
                    onClick={() => openEditModal(t)}
                    className="p-1 px-3 py-1.5 bg-sky-950 text-sky-400 hover:text-sky-300 hover:bg-sky-900 border border-sky-400/20 rounded text-xs font-semibold flex items-center gap-1"
                  >
                    <Edit size={12} /> Editar Ficha
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`¿Está seguro de eliminar la ficha de ${t.nombre}?`)) {
                        onDeleteTrabajador(t.id);
                      }
                    }}
                    className="p-1 px-3 py-1.5 bg-rose-950/40 text-rose-400 hover:text-rose-300 hover:bg-rose-950 border border-rose-500/20 rounded text-xs font-semibold flex items-center gap-1"
                  >
                    <Trash2 size={12} /> Eliminar
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="col-span-2 bg-[#0f1c2e] p-10 rounded-xl text-center border border-dashed border-white/10 text-slate-400">
            Ningún empleado coincide con los filtros aplicados.
          </div>
        )}
      </div>

      {/* MODAL DE AGREGAR / EDITAR TRABAJADOR */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50 overflow-y-auto animate-fadeIn select-none">
          <div className="bg-[#0f1c2e] border border-white/15 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 text-white space-y-4">
            <h3 className="text-lg font-bold text-white border-b border-white/10 pb-2">
              {editingWorker ? `Editar Ficha: ${editingWorker.nombre}` : 'Añadir Nuevo Trabajador SIL'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Sección Datos Principales */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-sky-200 font-semibold block">Nombre Completo *</label>
                  <input
                    type="text"
                    required
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    className="w-full bg-[#07111f] border border-white/10 rounded px-3 py-2 text-sm focus:border-sky-500 outline-none"
                    placeholder="Ej. Juan Gómez"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-sky-200 font-semibold block">N° Legajo interno *</label>
                  <input
                    type="text"
                    required
                    value={legajo}
                    onChange={(e) => setLegajo(e.target.value)}
                    className="w-full bg-[#07111f] border border-white/10 rounded px-3 py-2 text-sm focus:border-sky-500 outline-none"
                    placeholder="Ej. L-045"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-sky-200 font-semibold block">Sector SIL</label>
                  <select
                    value={sector}
                    onChange={(e) => setSector(e.target.value as Sector)}
                    className="w-full bg-[#07111f] border border-white/10 rounded px-3 py-2 text-sm outline-none"
                  >
                    <option value="Operativo">Operativo (Limpieza física)</option>
                    <option value="Supervisión">Supervisión (Control de calidad)</option>
                    <option value="Administración">Administración</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-sky-200 font-semibold block">Ciudad de residencia / Operaciones</label>
                  <select
                    value={ciudad}
                    onChange={(e) => setCiudad(e.target.value)}
                    className="w-full bg-[#07111f] border border-white/10 rounded px-3 py-2 text-sm outline-none"
                  >
                    <option value="Paraná">Paraná</option>
                    <option value="Santa Fe">Santa Fe</option>
                    <option value="Crespo">Crespo</option>
                    <option value="Diamante">Diamante</option>
                    <option value="Oro Verde">Oro Verde</option>
                  </select>
                </div>

                <div className="space-y-1 col-span-1 md:col-span-2">
                  <label className="text-xs text-sky-400 font-bold block">CLIENTE ASIGNADO SÍ O SÍ *</label>
                  <p className="text-[11px] text-slate-400 mb-1">Por directiva, cada empleado debe pertenecer a un cliente contratado de manera fija.</p>
                  <select
                    value={clienteAsignadoId}
                    onChange={(e) => setClienteAsignadoId(Number(e.target.value))}
                    className="w-full bg-[#07111f] border border-sky-500/30 rounded px-3 py-2 text-sm font-semibold text-white focus:border-sky-500 outline-none"
                  >
                    {clientes.map(c => (
                      <option key={c.id} value={c.id}>{c.nombre} ({c.direccion})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-sky-200 font-semibold block">Teléfono de contacto (WhatsApp)</label>
                  <input
                    type="text"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                    className="w-full bg-[#07111f] border border-white/10 rounded px-3 py-2 text-sm outline-none"
                    placeholder="+54 9 343 500 0000"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-sky-200 font-semibold block">Horas Programadas en el Mes</label>
                  <input
                    type="number"
                    value={horasMensualesProgramadas}
                    onChange={(e) => setHorasMensualesProgramadas(Number(e.target.value))}
                    className="w-full bg-[#07111f] border border-white/10 rounded px-3 py-2 text-sm outline-none font-bold text-sky-400"
                    min="1"
                    max="300"
                  />
                </div>
              </div>

              {/* Rutina Fija */}
              <div className="space-y-1">
                <label className="text-xs text-sky-200 font-semibold block">Rutina Fija Detallada</label>
                <textarea
                  value={rutinaFija}
                  onChange={(e) => setRutinaFija(e.target.value)}
                  className="w-full bg-[#07111f] border border-white/10 rounded px-3 py-2 text-xs outline-none text-slate-100"
                  rows={2}
                  placeholder="Detalle de tareas permanentes exigidas por este cliente a este operario..."
                />
              </div>

              {/* Toggles */}
              <div className="flex gap-6 bg-[#07111f] p-3 rounded-lg border border-white/5 text-sm">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={favorito}
                    onChange={(e) => setFavorito(e.target.checked)}
                    className="rounded text-sky-500 scale-110 accent-sky-500"
                  />
                  <span>Prioridad Favorito ⭐</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={disponibleParaReemplazo}
                    onChange={(e) => setDisponibleParaReemplazo(e.target.checked)}
                    className="rounded text-sky-500 scale-110 accent-sky-500"
                  />
                  <span>Disponible para suplencias/reemplazos 🔄</span>
                </label>

                <div className="flex items-center gap-2 ml-auto">
                  <span className="text-xs text-slate-400">Estado militar:</span>
                  <select
                    value={estado}
                    onChange={(e) => setEstado(e.target.value as EstadoTrabajador)}
                    className="bg-[#07111f] border border-white/15 rounded text-xs p-1"
                  >
                    <option value="Activo">🟢 Activo</option>
                    <option value="Licencia">🏖️ Licencia</option>
                    <option value="Suspensión">⛔ Suspendido</option>
                  </select>
                </div>
              </div>

              {/* Gestor de Lugares de Trabajo Fijos */}
              <div className="border border-white/10 p-3.5 rounded-lg space-y-3 bg-[#07111f]/60">
                <h4 className="text-xs font-bold text-sky-300 uppercase tracking-wider flex items-center justify-between">
                  <span>Lugares específicos de trabajo fijos (Pueden ser más de uno)</span>
                  <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-300">Asignados: {lugares.length}</span>
                </h4>

                <div className="flex flex-wrap gap-1.5">
                  {lugares.map((l) => (
                    <span key={l.id} className="text-xs bg-[#0f1c2e] border border-white/10 rounded px-2.5 py-1.5 flex items-center gap-2">
                      <span><strong>{l.nombre}</strong> {l.direccion ? `(${l.direccion})` : ''}</span>
                      <button
                        type="button"
                        onClick={() => removeLugar(l.id)}
                        className="text-rose-400 hover:text-rose-300 font-bold ml-1 text-xs cursor-pointer"
                      >
                        ✕
                      </button>
                    </span>
                  ))}
                  {lugares.length === 0 && <span className="text-xs text-slate-500 italic">No hay locales asignados aún.</span>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-2 border-t border-white/5">
                  <input
                    type="text"
                    placeholder="Sector / Nombre local (Ej. Planta Baja)"
                    value={nuevoLugarNombre}
                    onChange={(e) => setNuevoLugarNombre(e.target.value)}
                    className="bg-[#07111f] border border-white/10 rounded px-2 py-1.5 text-xs text-white"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Dirección aproximada (Ej. España 500)"
                      value={nuevoLugarDireccion}
                      onChange={(e) => setNuevoLugarDireccion(e.target.value)}
                      className="bg-[#07111f] border border-white/10 rounded px-2 py-1.5 text-xs text-white flex-1"
                    />
                    <button
                      type="button"
                      onClick={addLugar}
                      className="bg-sky-600 hover:bg-sky-500 text-white rounded px-3 py-1.5 text-xs font-bold font-mono cursor-pointer"
                    >
                      + agregar
                    </button>
                  </div>
                </div>
              </div>

              {/* Gestor Horarios Fijos */}
              <div className="border border-white/10 p-3.5 rounded-lg space-y-3 bg-[#07111f]/60">
                <h4 className="text-xs font-bold text-sky-300 uppercase tracking-wider flex items-center justify-between">
                  <span>Horarios Fijos de Trabajo</span>
                  <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-300">Días: {horarios.length}</span>
                </h4>

                <div className="flex flex-wrap gap-1.5">
                  {horarios.map((h, i) => (
                    <span key={i} className="text-xs bg-[#0f1c2e] border border-white/10 rounded px-2.5 py-1.5 flex items-center gap-2">
                      <span><strong>{h.diaSemana}:</strong> {h.entrada} a {h.salida}</span>
                      <button
                        type="button"
                        onClick={() => removeHorario(i)}
                        className="text-rose-400 hover:text-rose-300 font-bold ml-1 text-xs cursor-pointer"
                      >
                        ✕
                      </button>
                    </span>
                  ))}
                  {horarios.length === 0 && <span className="text-xs text-slate-500 italic">No hay horarios fijos específicos.</span>}
                </div>

                <div className="flex flex-wrap gap-2 pt-2 border-t border-white/5 items-center">
                  <select
                    value={nuevoDia}
                    onChange={(e) => setNuevoDia(e.target.value)}
                    className="bg-[#07111f] border border-white/10 rounded px-2 py-1.5 text-xs"
                  >
                    {['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'].map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                  
                  <div className="flex items-center gap-1.5 text-xs text-slate-300">
                    <span>Entrada:</span>
                    <input
                      type="time"
                      value={nuevoEntrada}
                      onChange={(e) => setNuevoEntrada(e.target.value)}
                      className="bg-[#07111f] border border-white/10 rounded p-1 text-xs text-white"
                    />
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-slate-300">
                    <span>Salida:</span>
                    <input
                      type="time"
                      value={nuevoSalida}
                      onChange={(e) => setNuevoSalida(e.target.value)}
                      className="bg-[#07111f] border border-white/10 rounded p-1 text-xs text-white"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={addHorario}
                    className="bg-sky-600 hover:bg-sky-500 text-white rounded px-3 py-1.5 text-xs font-bold font-mono ml-auto"
                  >
                    + agregar día
                  </button>
                </div>
              </div>

              {/* Botón Guardar */}
              <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn bg-slate-800 text-slate-300 hover:bg-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn bg-emerald-600 text-white hover:bg-emerald-500"
                >
                  Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
