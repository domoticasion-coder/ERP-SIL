import React, { useState } from 'react';
import { Cliente, StockItemPorCliente, RolUsuario } from '../types';
import { 
  Building, 
  Search, 
  Plus, 
  Trash2, 
  Edit, 
  Package, 
  Clock, 
  User, 
  MapPin, 
  AlertTriangle, 
  CheckCircle, 
  QrCode, 
  Info, 
  FileText, 
  SlidersHorizontal, 
  Briefcase, 
  ShieldCheck, 
  FolderPlus,
  Coins,
  ArrowRight,
  TrendingUp,
  Boxes,
  Lock
} from 'lucide-react';

interface ClientesTabProps {
  clientes: Cliente[];
  stockItems: StockItemPorCliente[];
  onAddCliente: (c: Cliente) => void;
  onUpdateCliente: (c: Cliente) => void;
  onDeleteCliente: (id: number) => void;
  onUpdateStockItems: (items: StockItemPorCliente[]) => void;
  usuarioRol: RolUsuario;
}

export function ClientesTab({
  clientes,
  stockItems,
  onAddCliente,
  onUpdateCliente,
  onDeleteCliente,
  onUpdateStockItems,
  usuarioRol
}: ClientesTabProps) {
  const [search, setSearch] = useState('');
  const [selectedRubro, setSelectedRubro] = useState<string>('');
  const [selectedCiudad, setSelectedCiudad] = useState<string>('');
  const [selectedEstado, setSelectedEstado] = useState<string>('');

  // Control de Modal de Clientes
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCliente, setEditingCliente] = useState<Cliente | null>(null);

  // Campos del Formulario de Clientes
  const [nombre, setNombre] = useState('');
  const [rubro, setRubro] = useState('Comercial');
  const [frecuencia, setFrecuencia] = useState('Diaria');
  const [responsable, setResponsable] = useState('');
  const [estado, setEstado] = useState<'Activo' | 'Revisión' | 'Inactivo'>('Activo');
  const [direccion, setDireccion] = useState('');
  const [ciudad, setCiudad] = useState('Paraná');
  const [horasContratadasMensuales, setHorasContratadasMensuales] = useState(160);
  const [observaciones, setObservaciones] = useState('');

  // Cliente seleccionado para administrar su stock in-situ
  const [activeStockClienteId, setActiveStockClienteId] = useState<number | null>(null);

  // Formulario rápido para añadir insumo directo al Cliente activo en stock
  const [isAddingStockItem, setIsAddingStockItem] = useState(false);
  const [nuevoInsumoNombre, setNuevoInsumoNombre] = useState('');
  const [nuevoInsumoCategoria, setNuevoInsumoCategoria] = useState('Químicos');
  const [nuevoInsumoEstipulado, setNuevoInsumoEstipulado] = useState(5);
  const [nuevoInsumoActual, setNuevoInsumoActual] = useState(5);
  const [nuevoInsumoUnidad, setNuevoInsumoUnidad] = useState('Bidones');

  // Lectura de permisos
  const esSoloLectura = usuarioRol === 'Supervisor';

  // Categorías de rubros y ciudades disponibles para filtrar
  const rubrosUnicos = Array.from(new Set(clientes.map(c => c.rubro)));
  const ciudadesUnicas = Array.from(new Set(clientes.map(c => c.ciudad)));

  // Abrir modal de alta
  const handleOpenAddModal = () => {
    setEditingCliente(null);
    setNombre('');
    setRubro('Comercial');
    setFrecuencia('Diaria');
    setResponsable('');
    setEstado('Activo');
    setDireccion('');
    setCiudad('Paraná');
    setHorasContratadasMensuales(160);
    setObservaciones('Establecimiento comercial regular. Se requiere coordinación de rutinas matutinas.');
    setIsModalOpen(true);
  };

  // Abrir modal de edición
  const handleOpenEditModal = (c: Cliente, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingCliente(c);
    setNombre(c.nombre);
    setRubro(c.rubro);
    setFrecuencia(c.frecuencia);
    setResponsable(c.responsable);
    setEstado(c.estado);
    setDireccion(c.direccion);
    setCiudad(c.ciudad);
    setHorasContratadasMensuales(c.horasContratadasMensuales);
    setObservaciones(c.observaciones);
    setIsModalOpen(true);
  };

  // Enviar el formulario del cliente (alta o actualización)
  const handleSubmitCliente = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !responsable.trim() || !direccion.trim()) {
      alert("⚠️ Busque completar los campos obligatorios: Nombre, Sede/Dirección y Encargado responsable.");
      return;
    }

    const compiledQR = `QR_CLIENTE_${nombre.toUpperCase().replace(/\s+/g, '_')}_${Date.now().toString().slice(-4)}`;

    const cData: Cliente = {
      id: editingCliente ? editingCliente.id : Date.now(),
      nombre: nombre.trim(),
      rubro: rubro,
      frecuencia: frecuencia,
      responsable: responsable.trim(),
      estado: estado,
      direccion: direccion.trim(),
      horasContratadasMensuales: Number(horasContratadasMensuales),
      observaciones: observaciones.trim(),
      codigoQR: editingCliente ? editingCliente.codigoQR : compiledQR,
      ciudad: ciudad
    };

    if (editingCliente) {
      onUpdateCliente(cData);
      alert(`✅ Establecimiento "${cData.nombre}" modificado correctamente.`);
    } else {
      // Alta de cliente: Iniciar automáticamente stock promedio estándar
      onAddCliente(cData);
      
      const defaultStockForNewClient: StockItemPorCliente[] = [
        { id: Date.now(), clienteId: cData.id, nombre: "Lavandina Concentrada 5L", categoria: "Químicos", stockEstipuladoPromedio: 10, stockActual: 10, unidad: "Bidones", esExtra: false },
        { id: Date.now() + 1, clienteId: cData.id, nombre: "Detergente pH Neutro 5L", categoria: "Químicos", stockEstipuladoPromedio: 5, stockActual: 5, unidad: "Bidones", esExtra: false },
        { id: Date.now() + 2, clienteId: cData.id, nombre: "Bolsas de Consorcio Rojas/Negras 80x120", categoria: "Desechables", stockEstipuladoPromedio: 12, stockActual: 12, unidad: "Packs", esExtra: false },
        { id: Date.now() + 3, clienteId: cData.id, nombre: "Paños Microfibra Multiuso", categoria: "Herramientas", stockEstipuladoPromedio: 15, stockActual: 15, unidad: "Unidades", esExtra: false }
      ];

      onUpdateStockItems([...stockItems, ...defaultStockForNewClient]);
      alert(`✅ Nuevo establecimiento comercial "${cData.nombre}" cargado. Se pre-inicializó su planilla de stock sugerido (4 insumos críticos).`);
    }

    setIsModalOpen(false);
  };

  // Archivar/Baja de cliente
  const handleDeactivateCliente = (c: Cliente, e: React.MouseEvent) => {
    e.stopPropagation();
    const confirmed = window.confirm(`❓ ¿Está seguro que desea dar de BAJA al cliente "${c.nombre}"? Esto cambiará su estado a inactivo en todo el sistema.`);
    if (confirmed) {
      onUpdateCliente({ ...c, estado: 'Inactivo' });
      alert(`📉 Inactivado. El local "${c.nombre}" ahora figura de Baja.`);
    }
  };

  // Eliminar definitivamente
  const handleFullDeleteCliente = (c: Cliente, e: React.MouseEvent) => {
    e.stopPropagation();
    const confirmed = window.confirm(`🚨 ADVERTENCIA CRÍTICA: ¿Eliminar definitivamente al cliente "${c.nombre}"?\nEsta acción es irreversible y removerá también su historial vinculado.`);
    if (confirmed) {
      // Eliminar el cliente
      onDeleteCliente(c.id);
      // Limpiar stock_items vinculados
      const cleanStock = stockItems.filter(s => s.clienteId !== c.id);
      onUpdateStockItems(cleanStock);
      // Limpiar vista de stock activo si era este
      if (activeStockClienteId === c.id) {
        setActiveStockClienteId(null);
      }
      alert(`🗑️ El cliente del establecimiento ha sido depurado por completo del CRM.`);
    }
  };

  // CONTROL DE STOCK INCORPORADO PARA EL CLIENTE SELECCIONADO
  const activeStockItems = stockItems.filter(s => s.clienteId === activeStockClienteId);
  const selectedStockCliente = clientes.find(c => c.id === activeStockClienteId);

  // Añadir un material específico al stock del cliente
  const handleAddInsumoCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStockClienteId) return;
    if (!nuevoInsumoNombre.trim()) {
      alert("Ingrese nombre de insumo o maquinaria");
      return;
    }

    const nuevo: StockItemPorCliente = {
      id: Date.now(),
      clienteId: activeStockClienteId,
      nombre: nuevoInsumoNombre.trim(),
      categoria: nuevoInsumoCategoria,
      stockEstipuladoPromedio: Number(nuevoInsumoEstipulado),
      stockActual: Number(nuevoInsumoActual),
      unidad: nuevoInsumoUnidad,
      esExtra: true
    };

    onUpdateStockItems([...stockItems, nuevo]);
    setIsAddingStockItem(false);
    setNuevoInsumoNombre('');
    alert(`⚡ Insumo "${nuevo.nombre}" incorporado a la planilla de este establecimiento.`);
  };

  // Remover stock del cliente
  const handleRemoveStockItem = (id: number) => {
    if (confirm("¿Desvincular y dar de baja este insumo/maquinaria de este cliente?")) {
      const filtered = stockItems.filter(s => s.id !== id);
      onUpdateStockItems(filtered);
    }
  };

  // Modificar cantidad física actual del stock del cliente
  const handleAlterQuantity = (id: number, delta: number) => {
    const updated = stockItems.map(s => {
      if (s.id === id) {
        return { ...s, stockActual: Math.max(0, s.stockActual + delta) };
      }
      return s;
    });
    onUpdateStockItems(updated);
  };

  // Filtrar base de clientes
  const filteredClientes = clientes.filter(c => {
    const matchSearch = c.nombre.toLowerCase().includes(search.toLowerCase()) || 
                        c.responsable.toLowerCase().includes(search.toLowerCase()) ||
                        c.rubro.toLowerCase().includes(search.toLowerCase());
    const matchRubro = selectedRubro === '' || c.rubro === selectedRubro;
    const matchCiudad = selectedCiudad === '' || c.ciudad === selectedCiudad;
    const matchEstado = selectedEstado === '' || c.estado === selectedEstado;
    return matchSearch && matchRubro && matchCiudad && matchEstado;
  });

  // Métricas rápidas calculadas
  const totalActivos = clientes.filter(c => c.estado === 'Activo').length;
  const totalRevision = clientes.filter(c => c.estado === 'Revisión').length;
  const totalBajas = clientes.filter(c => c.estado === 'Inactivo').length;
  const totalHorasMensuales = clientes.reduce((acc, curr) => acc + (curr.estado === 'Activo' ? curr.horasContratadasMensuales : 0), 0);

  // Contar cuántos de este cliente específico tienen stock crítico
  const getStockCriticoBadgeCount = (clienteId: number) => {
    const items = stockItems.filter(s => s.clienteId === clienteId);
    return items.filter(s => s.stockActual <= s.stockEstipuladoPromedio * 0.5).length;
  };

  return (
    <div className="space-y-6 animate-fadeIn select-none text-slate-100">
      
      {/* HEADER DE SECCIÓN */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-sky-400">Control de Sedes & Establecimientos</span>
          <h2 className="text-2xl font-bold text-white mt-1">Nómina Integral de Clientes SIL</h2>
          <p className="text-sm text-slate-400">
            Administración centralizada de locales, cierres, altas y bajas comerciales (onboarding), contratos de horas y control de stock asignado in-situ.
          </p>
        </div>

        {!esSoloLectura ? (
          <button
            type="button"
            onClick={handleOpenAddModal}
            className="bg-sky-600 hover:bg-sky-500 font-extrabold text-xs px-4 py-2.5 rounded-xl cursor-pointer transition-colors flex items-center gap-1.5 shadow-lg shadow-sky-950/40"
          >
            <FolderPlus size={16} /> Dar de Alta Establecimiento
          </button>
        ) : (
          <div className="bg-slate-900 border border-white/5 p-2 px-3 rounded-xl flex items-center gap-2 text-slate-400 text-xs">
            <Lock size={12} className="text-amber-500" /> Vista restringida de supervisor
          </div>
        )}
      </div>

      {/* METRICAS EXPANDIDAS DE CLIENTES */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-[#0f1c2e] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase tracking-wider font-bold text-slate-400 block">Total Clientes Activos</span>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="text-xl font-black text-white">{totalActivos}</span>
            <span className="text-[10px] text-emerald-400 bg-emerald-900/10 px-1.5 rounded font-bold">Vigentes</span>
          </div>
        </div>

        <div className="bg-[#0f1c2e] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase tracking-wider font-bold text-slate-400 block">Horas Contratadas (Activos)</span>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="text-xl font-black text-sky-400">{totalHorasMensuales} hs</span>
            <span className="text-[10px] text-slate-500 uppercase font-bold">Mensual</span>
          </div>
        </div>

        <div className="bg-[#0f1c2e] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase tracking-wider font-bold text-slate-400 block">Locales en Revisión</span>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="text-xl font-black text-amber-400">{totalRevision}</span>
            <span className="text-[10px] text-slate-500 font-medium">Reevaluar</span>
          </div>
        </div>

        <div className="bg-[#0f1c2e] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase tracking-wider font-bold text-slate-400 block text-slate-400">Total Pasados a Baja</span>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="text-xl font-black text-slate-500">{totalBajas}</span>
            <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 rounded font-bold">Inactivos</span>
          </div>
        </div>

        <div className="bg-[#0f1c2e] p-4 rounded-xl border border-white/5 col-span-2 lg:col-span-1">
          <span className="text-[9px] uppercase tracking-wider font-bold text-slate-400 block">Depósitos SIL en Clientes</span>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="text-xl font-black text-emerald-400">{stockItems.length}</span>
            <span className="text-[10px] text-slate-400 uppercase font-mono">Insumos Totales</span>
          </div>
        </div>
      </div>

      {/* FILTROS Y CONTROL INTEGRADO */}
      <div className="bg-[#0c1a2b] p-4 rounded-2xl border border-white/5 flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
            <Search size={14} />
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#07111f] border border-white/10 rounded-xl py-2 pl-9 pr-4 text-xs text-white placeholder-slate-400 outline-none focus:border-sky-500 transition-all font-semibold"
            placeholder="Buscar establecimiento, rubro o responsable..."
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Selector Rubro */}
          <select
            value={selectedRubro}
            onChange={(e) => setSelectedRubro(e.target.value)}
            className="bg-[#07111f] border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-300 font-semibold cursor-pointer py-2 focus:border-sky-500 outline-none"
          >
            <option value="">Rubros: Todos</option>
            {rubrosUnicos.map(r => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>

          {/* Selector Ciudad */}
          <select
            value={selectedCiudad}
            onChange={(e) => setSelectedCiudad(e.target.value)}
            className="bg-[#07111f] border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-300 font-semibold cursor-pointer py-2 focus:border-sky-500 outline-none"
          >
            <option value="">Ciudades: Todas</option>
            {ciudadesUnicas.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          {/* Selector Estado */}
          <select
            value={selectedEstado}
            onChange={(e) => setSelectedEstado(e.target.value)}
            className="bg-[#07111f] border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-300 font-semibold cursor-pointer py-2 focus:border-sky-500 outline-none"
          >
            <option value="">Estados: Todos</option>
            <option value="Activo">Activos Vigentes</option>
            <option value="Revisión">Bajo Revisión</option>
            <option value="Inactivo">Inactivos / Bajas</option>
          </select>

          {(search || selectedRubro || selectedCiudad || selectedEstado) && (
            <button
              onClick={() => { setSearch(''); setSelectedRubro(''); setSelectedCiudad(''); setSelectedEstado(''); }}
              className="text-[10px] bg-sky-950 hover:bg-sky-900 border border-sky-500/20 px-2.5 py-1.5 rounded-lg text-sky-400 font-extrabold transition-colors cursor-pointer"
            >
              Limpiar✕
            </button>
          )}
        </div>
      </div>

      {/* COMPONENTES LATERALES: LISTADO DE CLIENTES VS DETALLE STOCK ON-SITE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* COLUMNA EXCLUSIVA: NOMINA DE ARCHIVO CLIENTES */}
        <div className={`space-y-4 transition-all duration-300 ${activeStockClienteId ? 'lg:col-span-6' : 'lg:col-span-12'}`}>
          <div className="flex items-center justify-between pb-1">
            <h3 className="text-xs font-extrabold tracking-widest text-[#a8b8c8] uppercase flex items-center gap-1.5">
              <Building size={14} className="text-sky-400" /> Establecimientos Coincidentes ({filteredClientes.length})
            </h3>
            {activeStockClienteId && (
              <span className="text-[11px] text-slate-400">
                Seleccione un cliente para ver o editar sus suministros a la derecha.
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredClientes.map((c) => {
              const itemsCriticosCliente = getStockCriticoBadgeCount(c.id);
              const itemsTotalesCliente = stockItems.filter(s => s.clienteId === c.id).length;
              const isSelectedForStock = activeStockClienteId === c.id;

              return (
                <div 
                  key={c.id} 
                  onClick={() => setActiveStockClienteId(isSelectedForStock ? null : c.id)}
                  className={`bg-[#0f1c2e] border-2 rounded-2xl p-5 hover:border-sky-500/30 transition-all cursor-pointer select-none space-y-4 group relative overflow-hidden ${
                    isSelectedForStock 
                      ? 'border-sky-500/90 shadow-2xl shadow-sky-950/30 scale-[1.01]' 
                      : 'border-white/5'
                  }`}
                  id={`cliente-card-${c.id}`}
                >
                  {/* Banner superior con Rubro */}
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] uppercase tracking-widest font-black text-sky-400 bg-sky-950/60 px-2.5 py-1 rounded border border-sky-450/10">
                      {c.rubro}
                    </span>
                    
                    <span className={`text-[10px] uppercase font-bold py-0.5 px-2.5 rounded-full ${
                      c.estado === 'Activo' 
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                        : c.estado === 'Revisión' 
                        ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' 
                        : 'bg-red-500/10 text-red-500 border border-red-500/10'
                    }`}>
                      ● {c.estado}
                    </span>
                  </div>

                  {/* Nombre y dirección */}
                  <div className="space-y-1">
                    <h4 className="text-base font-black text-white group-hover:text-sky-350 transition-colors uppercase leading-tight">
                      {c.nombre}
                    </h4>
                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                      <MapPin size={13} className="text-slate-500 shrink-0" />
                      <span className="truncate">{c.direccion} ({c.ciudad})</span>
                    </div>
                  </div>

                  {/* Info comercial e insumos */}
                  <div className="bg-[#07111f] p-3 rounded-xl border border-white/5 grid grid-cols-2 gap-2 text-xs leading-tight">
                    <div>
                      <span className="text-[9px] text-slate-550 block uppercase font-bold">Responsable</span>
                      <strong className="text-slate-200 block truncate">{c.responsable}</strong>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-550 block uppercase font-bold">Acuerdo Horas</span>
                      <strong className="text-slate-200 block text-sky-400">{c.horasContratadasMensuales} hs/mes</strong>
                    </div>
                    <div className="border-t border-white/5 pt-1.5 mt-0.5">
                      <span className="text-[9px] text-slate-550 block uppercase font-bold">Insumos Registrados</span>
                      <strong className="text-slate-200 block">{itemsTotalesCliente} categorías</strong>
                    </div>
                    <div className="border-t border-white/5 pt-1.5 mt-0.5">
                      <span className="text-[9px] text-slate-550 block uppercase font-bold">Alertas Stock Crítico</span>
                      <span className={`block font-extrabold ${itemsCriticosCliente > 0 ? 'text-red-400 animate-pulse' : 'text-emerald-400'}`}>
                        {itemsCriticosCliente > 0 ? `⚠️ ${itemsCriticosCliente} críticas` : '✓ Depósito OK'}
                      </span>
                    </div>
                  </div>

                  {/* Observaciones técnicas simples */}
                  {c.observaciones && (
                    <p className="text-[11px] text-slate-400 italic line-clamp-2 leading-relaxed bg-slate-900/10 p-1.5 px-2.5 rounded border border-white/[0.02]">
                      📝 {c.observaciones}
                    </p>
                  )}

                  {/* BOTONES DE ACCION EXCLUSIVAS */}
                  <div className="flex items-center justify-between border-t border-white/5 pt-3.5" onClick={(e) => e.stopPropagation()}>
                    {/* Botón Ver/Editar Stock integrados */}
                    <button
                      type="button"
                      onClick={() => setActiveStockClienteId(isSelectedForStock ? null : c.id)}
                      className={`text-[10px] uppercase font-bold py-1.5 px-3 rounded-lg flex items-center gap-1 cursor-pointer transition-all ${
                        isSelectedForStock 
                          ? 'bg-sky-600 text-white shadow-md font-extrabold' 
                          : 'bg-sky-950/40 text-sky-400 hover:bg-sky-900'
                      }`}
                      title="Ver planilla de stock actual, sumar insumos extraordinarios o cambiar cantidades actuales del establecimiento."
                    >
                      <Boxes size={12} />
                      {isSelectedForStock ? 'Cerrar Stock ✕' : 'Planilla Stock 📦'}
                    </button>

                    <div className="flex items-center gap-1.5">
                      {!esSoloLectura && (
                        <>
                          <button
                            type="button"
                            onClick={(e) => handleOpenEditModal(c, e)}
                            className="bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white p-2 rounded-lg transition-colors cursor-pointer"
                            title="Editar Datos del Local Comercial"
                          >
                            <Edit size={12} />
                          </button>
                          
                          {c.estado !== 'Inactivo' ? (
                            <button
                              type="button"
                              onClick={(e) => handleDeactivateCliente(c, e)}
                              className="bg-amber-600/10 hover:bg-amber-600/25 text-amber-500 p-2 rounded-lg transition-all cursor-pointer"
                              title="Dar de Baja (Archivar/Inactivar)"
                            >
                              <Trash2 size={12} />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => handleFullDeleteCliente(c, e)}
                              className="bg-red-650 hover:bg-red-650/80 bg-red-600/20 text-red-500 hover:text-red-300 p-2 rounded-lg transition-all cursor-pointer"
                              title="Depurar Definitivamente del CRM"
                            >
                              Depurar Definitivo
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredClientes.length === 0 && (
              <div className="col-span-2 py-12 text-center text-slate-500 italic text-xs bg-[#0f1c2e] border border-white/5 rounded-2xl">
                ☕ No se encontraron establecimientos comerciales vigentes que coincidan con los filtros aplicados.
              </div>
            )}
          </div>
        </div>

        {/* DETALLE LATERAL: STOCK EXCLUSIVO DEL CLIENTE ACTIVO */}
        {activeStockClienteId && selectedStockCliente && (
          <div className="lg:col-span-6 bg-[#0f1c2e] border border-sky-400/20 rounded-2xl p-5 space-y-5 animate-slideInRight h-fit shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="space-y-0.5">
                <span className="text-[9px] text-[#ffdd57] uppercase font-bold tracking-widest bg-yellow-950/60 border border-yellow-500/20 px-2 py-0.5 rounded">
                  Stock On-Site
                </span>
                <h4 className="text-sm font-black text-white uppercase mt-1 leading-tight">
                  {selectedStockCliente.nombre}
                </h4>
                <p className="text-[11px] text-slate-400">
                  Establecimiento Sede: {selectedStockCliente.direccion} ({selectedStockCliente.ciudad})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveStockClienteId(null)}
                className="bg-slate-900 border border-white/10 px-2 py-1 rounded text-[10px] text-slate-400 hover:text-white cursor-pointer transition-colors font-bold"
              >
                Cerrar Panel ✖
              </button>
            </div>

            {/* BARRA SUPERIOR DE ACCIÓN DIRECTA DE MATERIALES */}
            <div className="bg-slate-950/40 p-4 rounded-xl border border-white/5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-sky-400 uppercase tracking-wider block">
                  🛠️ Gestionar Suministros y Máquinas
                </span>
                {!esSoloLectura && (
                  <button
                    type="button"
                    onClick={() => setIsAddingStockItem(!isAddingStockItem)}
                    className="bg-sky-600 hover:bg-sky-500 text-white font-extrabold text-[10px] px-2.5 py-1 rounded cursor-pointer transition-colors"
                  >
                    {isAddingStockItem ? 'Cerrar Incorporación ✕' : '+ Sumar Insumo a este Local'}
                  </button>
                )}
              </div>

              {/* Formulario rápido para añadir stock */}
              {isAddingStockItem && !esSoloLectura && (
                <form onSubmit={handleAddInsumoCustom} className="space-y-3 p-3 bg-[#07111f] rounded-lg border border-white/5 text-xs animate-fadeIn">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase font-bold text-slate-400 block">Nombre del Insumo</label>
                      <input
                        type="text"
                        required
                        value={nuevoInsumoNombre}
                        onChange={(e) => setNuevoInsumoNombre(e.target.value)}
                        className="w-full bg-[#0c1a2b] border border-white/10 rounded p-1.5 focus:border-sky-500 text-xs text-white"
                        placeholder="Ej: Mopa Húmeda de Repuesto"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase font-bold text-slate-400 block">Categoría</label>
                      <select
                        value={nuevoInsumoCategoria}
                        onChange={(e) => setNuevoInsumoCategoria(e.target.value)}
                        className="w-full bg-[#0c1a2b] border border-white/10 rounded p-1.5 cursor-pointer text-xs text-white"
                      >
                        <option value="Químicos">🧪 Químicos / Desinfectantes</option>
                        <option value="Desechables">🧻 Desechables (Papel/Bolsas)</option>
                        <option value="Herramientas">🧹 Herramientas y Útiles</option>
                        <option value="Servicio Especial">👷 Protección personal</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase font-bold text-slate-400 block">Stock Actual</label>
                      <input
                        type="number"
                        min="0"
                        required
                        value={nuevoInsumoActual}
                        onChange={(e) => setNuevoInsumoActual(Number(e.target.value))}
                        className="w-full bg-[#0c1a2b] border border-white/10 rounded p-1.5 text-xs text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase font-bold text-slate-400 block">Mínimo Estipulado</label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={nuevoInsumoEstipulado}
                        onChange={(e) => setNuevoInsumoEstipulado(Number(e.target.value))}
                        className="w-full bg-[#0c1a2b] border border-white/10 rounded p-1.5 text-xs text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase font-bold text-slate-400 block">Medida / Unidad</label>
                      <input
                        type="text"
                        required
                        value={nuevoInsumoUnidad}
                        onChange={(e) => setNuevoInsumoUnidad(e.target.value)}
                        className="w-full bg-[#0c1a2b] border border-white/10 rounded p-1.5 text-xs text-white"
                        placeholder="Bidones, Cajas..."
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-emerald-600 hover:bg-emerald-500 font-extrabold text-[10px] py-1.5 rounded text-white text-center cursor-pointer"
                  >
                    Confirmar e Incorporar Stock Local
                  </button>
                </form>
              )}
            </div>

            {/* PLANILLA INTERACTIVA DE ARTÍCULOS PARA ESTE CLIENTE */}
            <div className="divide-y divide-white/5">
              {activeStockItems.map((item) => {
                const esCritico = item.stockActual <= item.stockEstipuladoPromedio * 0.5;

                return (
                  <div key={item.id} className="py-3 flex items-center justify-between text-xs transition-colors hover:bg-white/[0.01]">
                    
                    {/* Detalle del insumo */}
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <strong className="text-white text-xs">{item.nombre}</strong>
                        {item.esExtra && (
                          <span className="text-[8px] bg-sky-950 text-sky-400 py-0.5 px-1 rounded font-bold uppercase tracking-wider" title="Incorporado del stock excepcional">
                            Extra
                          </span>
                        )}
                        {esCritico && (
                          <span className="text-[8px] bg-red-950 text-red-400 py-0.5 px-1 rounded font-bold uppercase tracking-wider border border-red-500/10 animate-pulse">
                            Bajo Mínimo
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 block uppercase font-medium">
                        {item.categoria} · Mínimo sugerido: {item.stockEstipuladoPromedio} {item.unidad}
                      </span>
                    </div>

                    {/* Controles de cantidad actual in-situ */}
                    <div className="flex items-center gap-4">
                      <div className="flex items-center bg-[#07111f] rounded-lg border border-white/5 p-1 px-2.5">
                        <span className="text-xs text-slate-400 mr-2.5">{item.unidad}:</span>
                        <span className={`font-mono font-black text-xs ${esCritico ? 'text-red-400' : 'text-slate-100'}`}>
                          {item.stockActual}
                        </span>
                        
                        {!esSoloLectura && (
                          <div className="flex gap-1 ml-4 border-l border-white/10 pl-2">
                            <button
                              type="button"
                              onClick={() => handleAlterQuantity(item.id, -1)}
                              className="text-slate-400 hover:text-white font-black hover:bg-slate-800 rounded px-1.5 py-0.5 text-[10px]"
                              title="Restar 1 unidad"
                            >
                              -
                            </button>
                            <button
                              type="button"
                              onClick={() => handleAlterQuantity(item.id, 1)}
                              className="text-slate-400 hover:text-white font-black hover:bg-slate-800 rounded px-1.5 py-0.5 text-[10px]"
                              title="Sumar 1 unidad"
                            >
                              +
                            </button>
                          </div>
                        )}
                      </div>

                      {!esSoloLectura && (
                        <button
                          type="button"
                          onClick={() => handleRemoveStockItem(item.id)}
                          className="text-slate-500 hover:text-red-400 p-1 rounded transition-colors cursor-pointer"
                          title="Remover este ítem del local"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>

                  </div>
                );
              })}

              {activeStockItems.length === 0 && (
                <div className="py-8 text-center text-slate-500 italic text-xs leading-relaxed">
                  🛒 No hay insumos registrados para este local comercial.<br />
                  Utilice el botón superior para incorporar químicos, desinfectantes, o herramientas específicas.
                </div>
              )}
            </div>

            <div className="bg-[#07111f] p-3 rounded-xl border border-white/5 flex gap-2.5">
              <Info size={16} className="text-slate-400 shrink-0 mt-0.5" />
              <p className="text-[10px] text-slate-450 leading-relaxed text-slate-400">
                💡 <strong>Información</strong>: El personal operativo de SIL puede ver estos insumos desde su propia terminal para advertir desvíos o solicitar reabastecimiento al Supervisor desde la pestaña "Planilla del Cliente".
              </p>
            </div>
          </div>
        )}

      </div>

      {/* FORM OVERLAY MODAL: ALTA / EDICIÓN DE CLIENTE */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-[#020813d0] backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#0f1c30] border border-white/15 rounded-2xl w-full max-w-xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden text-xs text-slate-100 animate-slideUp">
            
            {/* Header Pinned */}
            <div className="flex items-center justify-between border-b border-white/10 p-5 bg-[#0a1424] shrink-0">
              <div className="flex items-center gap-2 text-sky-400">
                <Building size={18} className="text-sky-400" />
                <h3 className="text-sm font-black uppercase tracking-wider text-white">
                  {editingCliente ? 'Modificar Establecimiento' : 'Alta de Nuevo Establecimiento'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white hover:bg-white/5 text-xs font-bold p-1 px-2.5 rounded-lg border border-white/10 bg-[#07111f] cursor-pointer transition-all"
              >
                ✕
              </button>
            </div>

            {/* Form wrapping body and footer for native submission */}
            <form onSubmit={handleSubmitCliente} className="flex-1 flex flex-col min-h-0">
              
              {/* Scrollable Form Body */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4 text-slate-200 custom-scrollbar">
                
                <div className="space-y-1">
                  <label className="text-[10px] text-sky-300 font-extrabold uppercase tracking-wider block">
                    Nombre del Establecimiento / Cliente *
                  </label>
                  <input
                    type="text"
                    required
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    className="w-full bg-[#07111f] border border-white/10 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/10 rounded-xl py-2.5 px-3 text-xs text-white outline-none font-semibold transition-all shadow-inner"
                    placeholder="Ej. AFIP Paraná, Sanatorio San Martín, Sancor CABA Sede Crespo..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-sky-300 font-extrabold uppercase tracking-wider block">
                      Rubro / Tipo Comercial
                    </label>
                    <select
                      value={rubro}
                      onChange={(e) => setRubro(e.target.value)}
                      className="w-full bg-[#07111f] border border-white/10 focus:border-sky-500 rounded-xl py-2.5 px-3 text-xs text-white outline-none font-semibold transition-all cursor-pointer"
                    >
                      <option value="Comercial">🏢 Comercial (Locales/Salones)</option>
                      <option value="Salud">🏥 Salud / Sanatorio</option>
                      <option value="Gubernamental">🏛️ Gubernamental / Oficinas</option>
                      <option value="Energía">⚡ Energía / Plantas</option>
                      <option value="Gastronomía">🍔 Gastronomía / Restaurantes</option>
                      <option value="Industrial">🏭 Industrial / Depósitos</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-sky-300 font-extrabold uppercase tracking-wider block">
                      Frecuencia del Servicio
                    </label>
                    <select
                      value={frecuencia}
                      onChange={(e) => setFrecuencia(e.target.value)}
                      className="w-full bg-[#07111f] border border-white/10 focus:border-sky-500 rounded-xl py-2.5 px-3 text-xs text-white outline-none font-semibold transition-all cursor-pointer"
                    >
                      <option value="Diaria">📆 Diaria (Lunes a Sábado)</option>
                      <option value="Semanal">🗓️ Semanal (Días intercalados)</option>
                      <option value="Mensual">🌙 Mensual (Rutinario excepcional)</option>
                      <option value="Quincenal">🔄 Quincenal</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-sky-300 font-extrabold uppercase tracking-wider block">
                    Sede / Dirección Física Comercial *
                  </label>
                  <input
                    type="text"
                    required
                    value={direccion}
                    onChange={(e) => setDireccion(e.target.value)}
                    className="w-full bg-[#07111f] border border-white/10 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/10 rounded-xl py-2.5 px-3 text-xs text-white outline-none font-semibold transition-all shadow-inner"
                    placeholder="Calle, Número, Planta o depto."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-sky-300 font-extrabold uppercase tracking-wider block">
                      Ciudad
                    </label>
                    <select
                      value={ciudad}
                      onChange={(e) => setCiudad(e.target.value)}
                      className="w-full bg-[#07111f] border border-white/10 focus:border-sky-500 rounded-xl py-2.5 px-3 text-xs text-white outline-none font-semibold transition-all cursor-pointer"
                    >
                      <option value="Paraná">Paraná (Entre Ríos)</option>
                      <option value="Crespo">Crespo (Entre Ríos)</option>
                      <option value="Diamante">Diamante (Entre Ríos)</option>
                      <option value="Santa Fe">Santa Fe (Santa Fe)</option>
                      <option value="Oro Verde">Oro Verde (Entre Ríos)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-sky-300 font-extrabold uppercase tracking-wider block">
                      Horas Contratadas Mensuales
                    </label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={horasContratadasMensuales}
                      onChange={(e) => setHorasContratadasMensuales(Number(e.target.value))}
                      className="w-full bg-[#07111f] border border-white/10 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/10 rounded-xl py-2.5 px-3 text-xs text-white outline-none font-semibold transition-all shadow-inner"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-sky-300 font-extrabold uppercase tracking-wider block">
                      Encargado Responsable *
                    </label>
                    <input
                      type="text"
                      required
                      value={responsable}
                      onChange={(e) => setResponsable(e.target.value)}
                      className="w-full bg-[#07111f] border border-white/10 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/10 rounded-xl py-2.5 px-3 text-xs text-white outline-none font-semibold transition-all shadow-inner"
                      placeholder="Ej. Ing. Juan Manuel de Rosas"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-sky-300 font-extrabold uppercase tracking-wider block">
                      Estado Actual de Operación
                    </label>
                    <select
                      value={estado}
                      onChange={(e) => setEstado(e.target.value as any)}
                      className="w-full bg-[#07111f] border border-white/10 focus:border-sky-500 rounded-xl py-2.5 px-3 text-xs text-white outline-none font-semibold transition-all cursor-pointer"
                    >
                      <option value="Activo">🟢 Activo en Operación</option>
                      <option value="Revisión">🟡 Reevaluación / Renovación</option>
                      <option value="Inactivo">🔴 Inactivo / Baja Comercial</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-sky-300 font-extrabold uppercase tracking-wider block">
                    Observaciones y Protocolos
                  </label>
                  <textarea
                    value={observaciones}
                    onChange={(e) => setObservaciones(e.target.value)}
                    className="w-full bg-[#07111f] border border-white/10 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/10 rounded-xl py-2.5 px-3 text-xs text-white outline-none h-16 leading-relaxed resize-none custom-scrollbar"
                    placeholder="Detalles de sanitización, ingreso de operario con DNI, alarmas, etc."
                  />
                </div>

                {!editingCliente && (
                  <div className="bg-emerald-950/20 p-3 rounded-xl border border-emerald-500/20 text-[10px] text-emerald-400 flex gap-2 items-start">
                    <Info size={14} className="shrink-0 mt-0.5" />
                    <span>
                      📌 <strong>Planilla Autogenerada</strong>: Se creará automáticamente un inventario inicial de <strong>4 insumos crícticos de aseo estándar</strong> (Lavandina, Detergente, Bolsas, Paños) para que el personal operativo pueda fichar stock.
                    </span>
                  </div>
                )}

              </div>

              {/* Pinned Footer */}
              <div className="flex gap-2 justify-end p-5 border-t border-white/10 bg-[#0a1424] shrink-0">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="bg-slate-900 border border-white/10 hover:bg-slate-800 text-slate-300 hover:text-white font-bold py-2.5 space-x-2 px-5 rounded-xl cursor-pointer transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-sky-600 hover:bg-sky-550 hover:bg-sky-500 text-white font-black py-2.5 px-6 rounded-xl cursor-pointer transition-all flex items-center gap-1.5 shadow-lg shadow-sky-950/30"
                >
                  <CheckCircle size={14} />
                  {editingCliente ? 'Guardar Cambios' : 'Registrar Establecimiento'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
