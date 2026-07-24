import React, { useState } from 'react';
import { StockItemPorCliente, Cliente, RolUsuario } from '../types';
import { GENERAL_PRODUCT_CATALOG } from '../data/mockData';
import { Library, Building, Plus, AlertTriangle, Sparkles, RefreshCw, Layers, Edit2, Lock, Trash2, ShieldCheck, CheckSquare } from 'lucide-react';

interface StockTabProps {
  stockItems: StockItemPorCliente[];
  clientes: Cliente[];
  usuarioRol: RolUsuario;
  onUpdateStock: (items: StockItemPorCliente[]) => void;
  onAddStockItem: (item: StockItemPorCliente) => void;
}

export function StockTab({
  stockItems,
  clientes,
  usuarioRol,
  onUpdateStock,
  onAddStockItem
}: StockTabProps) {
  // Cliente activo para filtrar la planilla
  const [selectedClienteId, setSelectedClienteId] = useState<number>(clientes[0]?.id || 1);

  // Estados de carga de producto adicional (por si las dudas)
  const [isAddingExtra, setIsAddingExtra] = useState(false);
  const [extraNombre, setExtraNombre] = useState(GENERAL_PRODUCT_CATALOG[0]);
  const [extraCategoria, setExtraCategoria] = useState('Químicos');
  const [extraStockEstipulado, setExtraStockEstipulado] = useState(6);
  const [extraUnidad, setExtraUnidad] = useState('Unidades');

  // Buscar cliente activo
  const clienteActivo = clientes.find(c => c.id === selectedClienteId);

  // Filtrar stock correspondiente solo a este cliente
  const planillaStock = stockItems.filter(item => item.clienteId === selectedClienteId);

  // Validar permisos de edición (Solo Sebastian y Administrador)
  const tienePermisosEdicion = usuarioRol === 'Sebastian' || usuarioRol === 'Administrador';

  // Incrementar/Decrementar stock
  const handleModifyQty = (item: StockItemPorCliente, delta: number) => {
    if (!tienePermisosEdicion) return;
    const val = Math.max(0, item.stockActual + delta);
    const updated = stockItems.map(s => {
      if (s.id === item.id) {
        return { ...s, stockActual: val };
      }
      return s;
    });
    onUpdateStock(updated);
  };

  const handleAdjustEstipulado = (item: StockItemPorCliente, val: number) => {
    if (!tienePermisosEdicion) return;
    const value = Math.max(1, val);
    const updated = stockItems.map(s => {
      if (s.id === item.id) {
        return { ...s, stockEstipuladoPromedio: value };
      }
      return s;
    });
    onUpdateStock(updated);
  };

  // Agregar insumo extraordinario
  const handleAddExtraItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tienePermisosEdicion) return;

    // Validar que no se repita
    const existe = planillaStock.find(p => p.nombre.toLowerCase() === extraNombre.toLowerCase());
    if (existe) {
      alert(`El producto "${extraNombre}" ya está incorporado en la planilla de este cliente.`);
      return;
    }

    const nuevoItem: StockItemPorCliente = {
      id: Date.now(),
      clienteId: selectedClienteId,
      nombre: extraNombre,
      categoria: extraCategoria,
      stockEstipuladoPromedio: extraStockEstipulado,
      stockActual: extraStockEstipulado, // empieza lleno
      unidad: extraUnidad,
      esExtra: true // Por si las dudas!
    };

    onAddStockItem(nuevoItem);
    setIsAddingExtra(false);
    alert(`Se incorporó exitosamente "${extraNombre}" como insumo excepcional (Por si las dudas) al control de ${clienteActivo?.nombre}.`);
  };

  // Quitar insumo extraordinario del cliente
  const handleRemoveItem = (id: number) => {
    if (!tienePermisosEdicion) return;
    if (confirm("¿Desea desvincular este insumo adicional de la planilla del cliente?")) {
      const updated = stockItems.filter(s => s.id !== id);
      onUpdateStock(updated);
    }
  };

  return (
    <div className="section-container animate-fadeIn select-none">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-sky-400">Control de Almacén</span>
          <h2 className="text-2xl font-bold text-white mt-1">Planilla de Stock por Cliente</h2>
          <p className="text-sm text-slate-400">
            Cada cliente comercial de SIL posee una planilla independiente donde se estipulan promedios de consumo estándar versus existencias reales.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* SECTOR SUPERIOR: SELECCIÓN DE CLIENTE PLANILLA */}
        <div className="lg:col-span-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-[#0c1a2b] p-4 rounded-xl border border-white/5">
          <div className="flex items-center gap-3">
            <Building size={20} className="text-sky-400" />
            <div>
              <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest block">PLANILLA DE CONTROL PARA:</span>
              <select
                value={selectedClienteId}
                onChange={(e) => setSelectedClienteId(Number(e.target.value))}
                className="bg-[#07111f] font-mono text-base font-bold text-white border border-sky-400/30 rounded px-3 py-1.5 focus:border-sky-500 outline-none cursor-pointer"
              >
                {clientes.map(c => (
                  <option key={c.id} value={c.id}>{c.nombre} (Planilla ID: {c.id})</option>
                ))}
              </select>
            </div>
          </div>

          {/* Estado de roles y autorizaciones */}
          <div className="flex items-center gap-2">
            {tienePermisosEdicion ? (
              <span className="text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1.5 rounded-lg font-bold flex items-center gap-2">
                <ShieldCheck size={14} /> Rol: {usuarioRol === 'Sebastian' ? 'Sebastián (Encargado Operativo)' : 'Administrador'} [AUTORIZACIÓN TOTAL]
              </span>
            ) : (
              <span className="text-xs bg-amber-500/10 text-amber-500 border border-amber-500/20 px-3 py-1.5 rounded-lg font-bold flex items-center gap-2">
                <Lock size={14} /> Rol actual: {usuarioRol} [RESTRICCION LECTURA PLANILLAS]
              </span>
            )}
          </div>
        </div>

        {/* COLUMNA IZQUIERDA: PLANILLA INTERACTIVA */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-[#0f1c2e] border border-white/5 rounded-xl p-5 overflow-x-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Layers size={16} className="text-sky-400" />
                Insumos Estipulados vs Disponibilidad Real
              </h3>
              {tienePermisosEdicion && (
                <button
                  onClick={() => setIsAddingExtra(true)}
                  className="p-1.5 px-3 bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold rounded flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Plus size={12} /> Incorporar Adicional (Por si las dudas)
                </button>
              )}
            </div>

            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-white/10 text-xs text-slate-400 font-extrabold uppercase">
                  <th className="pb-3 text-left">Producto/Insumo</th>
                  <th className="pb-3 text-center">Tipo planilla</th>
                  <th className="pb-3 text-center">Consumo Estipulado</th>
                  <th className="pb-3 text-center">Existencia Real</th>
                  <th className="pb-3 text-right">Estado de Alerta</th>
                  {tienePermisosEdicion && <th className="pb-3 text-right">Acción</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {planillaStock.map((item) => {
                  const estRatio = item.stockActual / item.stockEstipuladoPromedio;
                  let colorAlerta = 'text-slate-400';
                  let bgAlerta = 'bg-slate-500/10';
                  let txtAlerta = 'Óptimo ✓';
                  
                  if (estRatio <= 0.25) {
                    colorAlerta = 'text-rose-400';
                    bgAlerta = 'bg-rose-500/10 border border-rose-500/20';
                    txtAlerta = 'Crítico 🚨';
                  } else if (estRatio < 1.0) {
                    colorAlerta = 'text-amber-400';
                    bgAlerta = 'bg-amber-500/10 border border-amber-500/20';
                    txtAlerta = 'Reponer Stock ⚠️';
                  } else {
                    colorAlerta = 'text-emerald-400';
                    bgAlerta = 'bg-emerald-500/10 border border-emerald-500/20';
                    txtAlerta = 'Completo ✓';
                  }

                  return (
                    <tr key={item.id} className="hover:bg-white/[0.01] transition-colors">
                      {/* Producto */}
                      <td className="py-3.5">
                        <div className="font-semibold text-white text-xs">{item.nombre}</div>
                        <span className="text-[10px] text-slate-500 uppercase">{item.categoria}</span>
                      </td>

                      {/* Tipo planilla */}
                      <td className="py-3.5 text-center">
                        {item.esExtra ? (
                          <span className="bg-purple-500/10 border border-purple-500/20 text-purple-300 text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider" title="Incorporado por fuera de la base estándar">
                            Extra (Por si acaso) 🧴
                          </span>
                        ) : (
                          <span className="bg-slate-800 text-slate-300 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider">
                            Estribillo Fijo
                          </span>
                        )}
                      </td>

                      {/* Consumo estipulado */}
                      <td className="py-3.5 text-center font-mono">
                        {tienePermisosEdicion ? (
                          <input
                            type="number"
                            value={item.stockEstipuladoPromedio}
                            onChange={(e) => handleAdjustEstipulado(item, Number(e.target.value))}
                            className="bg-[#07111f] border border-white/10 rounded w-14 text-center py-1 text-white text-xs text-semibold focus:border-sky-500 outline-none"
                            min="1"
                          />
                        ) : (
                          <span className="text-white font-bold">{item.stockEstipuladoPromedio}</span>
                        )}
                        <span className="text-[10px] text-slate-500 block">{item.unidad}</span>
                      </td>

                      {/* Existencia Real */}
                      <td className="py-3.5 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {tienePermisosEdicion && (
                            <button
                              onClick={() => handleModifyQty(item, -1)}
                              className="w-6 h-6 bg-slate-800 hover:bg-slate-700 rounded text-sky-400 font-bold text-xs flex items-center justify-center cursor-pointer active:scale-90"
                            >
                              -
                            </button>
                          )}
                          <span className="text-sm font-bold text-sky-400 font-mono w-6">{item.stockActual}</span>
                          {tienePermisosEdicion && (
                            <button
                              onClick={() => handleModifyQty(item, 1)}
                              className="w-6 h-6 bg-slate-800 hover:bg-slate-700 rounded text-sky-400 font-bold text-xs flex items-center justify-center cursor-pointer active:scale-90"
                            >
                              +
                            </button>
                          )}
                        </div>
                      </td>

                      {/* Alerta de stock */}
                      <td className="py-3.5 text-right font-semibold">
                        <span className={`text-[10px] font-extrabold px-2 py-1 rounded inline-block ${bgAlerta} ${colorAlerta}`}>
                          {txtAlerta} ({Math.round(estRatio * 100)}%)
                        </span>
                      </td>

                      {/* Quitar Extra */}
                      {tienePermisosEdicion && (
                        <td className="py-3.5 text-right">
                          {item.esExtra ? (
                            <button
                              onClick={() => handleRemoveItem(item.id)}
                              className="text-rose-400 hover:text-rose-300 p-1 rounded hover:bg-white/5 cursor-pointer"
                              title="Retirar insumo adicional"
                            >
                              <Trash2 size={13} />
                            </button>
                          ) : (
                            <span className="text-[10px] text-slate-600 block pr-2.5">Fijo</span>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}

                {planillaStock.length === 0 && (
                  <tr>
                    <td colSpan={tienePermisosEdicion ? 6 : 5} className="py-8 text-center text-slate-500 italic text-xs">
                      No hay insumos planificados en el almacén de {clienteActivo?.nombre}.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* COLUMNA DERECHA: FORMULARIO INCORPORADOR Y CONSEJOS OPERATIVOS */}
        <div className="lg:col-span-4 space-y-4">
          {/* Form flotante para agregar productos excepcionales "por si las dudas" */}
          {isAddingExtra && tienePermisosEdicion && (
            <div className="bg-[#0c1a2b] border border-purple-500/25 rounded-xl p-5 space-y-3.5 animate-slideIn">
              <div className="flex items-center gap-1.5 text-purple-400">
                <Sparkles size={16} />
                <h3 className="text-sm font-bold uppercase tracking-wider">Planilla Adicional especial</h3>
              </div>
              <p className="text-xs text-slate-300">
                Incorpore insumos no ordinarios del stock mayorista de SIL para resolver contingencias temporales en {clienteActivo?.nombre}.
              </p>

              <form onSubmit={handleAddExtraItem} className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs text-sky-200 block">Sustancia / Producto</label>
                  <select
                    value={extraNombre}
                    onChange={(e) => setExtraNombre(e.target.value)}
                    className="w-full bg-[#07111f] border border-white/10 text-xs rounded p-2 text-white outline-none"
                  >
                    {GENERAL_PRODUCT_CATALOG.map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-xs text-sky-200 block">Categoría</label>
                    <select
                      value={extraCategoria}
                      onChange={(e) => setExtraCategoria(e.target.value)}
                      className="w-full bg-[#07111f] border border-white/10 text-xs rounded p-2 text-white outline-none"
                    >
                      <option value="Químicos">🧪 Químicos</option>
                      <option value="Herramientas">🧹 Herramientas</option>
                      <option value="Desechables">🧻 Desechables</option>
                      <option value="Protección personal">🥽 Protección</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-sky-200 block">Estipulado inicial</label>
                    <input
                      type="number"
                      value={extraStockEstipulado}
                      onChange={(e) => setExtraStockEstipulado(Number(e.target.value))}
                      className="w-full bg-[#07111f] border border-white/10 text-xs rounded p-2 text-white outline-none font-mono"
                      min="1"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-sky-200 block">Unidad de Medida</label>
                  <input
                    type="text"
                    value={extraUnidad}
                    onChange={(e) => setExtraUnidad(e.target.value)}
                    className="w-full bg-[#07111f] border border-white/10 text-xs rounded p-2 text-white outline-none"
                    placeholder="Ej / Bidones, Cajas, Paquetes"
                  />
                </div>

                <div className="flex gap-2 justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddingExtra(false)}
                    className="p-1 px-3 bg-slate-800 text-slate-400 text-xs rounded cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="p-1 px-4 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded cursor-pointer transition-colors"
                  >
                    + Incorporar Stock
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Tarjeta de Stock Crítico */}
          <div className="bg-[#0f1c2e] border border-white/5 p-4 rounded-xl space-y-3">
            <h4 className="text-xs text-slate-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
              <AlertTriangle size={15} className="text-[#ffb84d]" /> Alertas Generales de Reposición
            </h4>
            <p className="text-xs text-slate-400">
              Urgencias en almacén por debajo de las existencias permitidas.
            </p>

            <div className="space-y-2">
              {stockItems.filter(s => s.stockActual / s.stockEstipuladoPromedio <= 0.5).slice(0, 3).map(critical => {
                const criticalCli = clientes.find(c => c.id === critical.clienteId);
                return (
                  <div key={critical.id} className="bg-red-500/10 border border-red-500/20 p-2.5 rounded text-xs flex justify-between items-center">
                    <div>
                      <span className="font-extrabold text-[#ff6b7a] block">{critical.nombre}</span>
                      <span className="text-[10px] text-slate-400 uppercase">En: {criticalCli?.nombre || 'Cliente'}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-rose-400 block font-mono font-bold">{critical.stockActual}/{critical.stockEstipuladoPromedio} {critical.unidad}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
