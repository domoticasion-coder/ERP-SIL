import React, { useState } from 'react';
import { Cliente } from '../types';
import { QrCode, Printer, Check, Copy, Sparkles, Building, AlertCircle, FileText, Info } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

interface QRGeneratorTabProps {
  clientes: Cliente[];
}

export function QRGeneratorTab({ clientes }: QRGeneratorTabProps) {
  const [selectedClienteId, setSelectedClienteId] = useState<number>(clientes[0]?.id || 1);
  const [qrTipo, setQrTipo] = useState<'Rutinario' | 'Excepcional'>('Rutinario');
  const [tareaExcepcionalDetalle, setTareaExcepcionalDetalle] = useState('Limpieza Post-Obra de Locales');
  const [sectorPlano, setSectorPlano] = useState('Entrada Principal / Recepción');

  const cli = clientes.find(c => c.id === selectedClienteId);

  const handlePrint = () => {
    window.print();
  };

  // Código de control generado simulado
  const codigoGenerado = qrTipo === 'Rutinario' 
    ? `SIL_ID_${cli?.codigoQR || 'GENERIC'}_SEC_${sectorPlano.toUpperCase().replace(/\s/g, '_')}`
    : `SIL_EXC_${cli?.codigoQR || 'GENERIC'}_TASK_${tareaExcepcionalDetalle.toUpperCase().replace(/\s/g, '_')}`;

  return (
    <div className="section-container animate-fadeIn select-none">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-sky-400">Herramientas Operativas</span>
          <h2 className="text-2xl font-bold text-white mt-1">Generación de QR de Control Local</h2>
          <p className="text-sm text-slate-400">
            Cree, descargue e imprima los carteles de control de acceso QR para colocar en cada sucursal de cliente.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* PARÁMETROS OPERATIVOS */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#0f1c2e] border border-white/5 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white border-b border-white/10 pb-2 uppercase tracking-wide">
              Parámetros de Generación de QR SIL
            </h3>

            {/* Selector de Cliente */}
            <div className="space-y-1">
              <label className="text-xs text-sky-200 font-semibold block">Seleccionar Cliente / Establecimiento:</label>
              <select
                value={selectedClienteId}
                onChange={(e) => setSelectedClienteId(Number(e.target.value))}
                className="w-full bg-[#07111f] text-xs text-white border border-white/10 rounded p-2 focus:border-sky-500 outline-none"
              >
                {clientes.map(c => (
                  <option key={c.id} value={c.id}>{c.nombre} ({c.direccion})</option>
                ))}
              </select>
            </div>

            {/* Tipo de QR: Rutinario vs Excepcional */}
            <div className="space-y-1">
              <label className="text-xs text-sky-200 font-semibold block">Tipo de Fichaje QR requerido:</label>
              <div className="grid grid-cols-2 gap-2 mt-1">
                <button
                  type="button"
                  onClick={() => setQrTipo('Rutinario')}
                  className={`py-2 px-3 rounded text-xs font-bold border transition-all cursor-pointer ${
                    qrTipo === 'Rutinario'
                      ? 'bg-sky-500/15 text-sky-300 border-sky-500'
                      : 'bg-[#07111f] text-slate-400 border-white/5 hover:text-white'
                  }`}
                >
                  Rutinario Control ID (Fijo)
                </button>
                <button
                  type="button"
                  onClick={() => setQrTipo('Excepcional')}
                  className={`py-2 px-3 rounded text-xs font-bold border transition-all cursor-pointer ${
                    qrTipo === 'Excepcional'
                      ? 'bg-purple-500/15 text-purple-300 border-purple-500'
                      : 'bg-[#07111f] text-slate-400 border-white/5 hover:text-white'
                  }`}
                >
                  Servicio Excepcional (Obra)
                </button>
              </div>
            </div>

            {/* Campos condicionales */}
            {qrTipo === 'Rutinario' ? (
              <div className="space-y-1 animate-fadeIn">
                <label className="text-xs text-sky-200 font-semibold block">Sector del Local asignado:</label>
                <input
                  type="text"
                  value={sectorPlano}
                  onChange={(e) => setSectorPlano(e.target.value)}
                  className="w-full bg-[#07111f] text-xs text-white border border-white/10 rounded p-2 focus:border-sky-500 outline-none"
                  placeholder="Ej. Entrada Principal, Cocina PB, Boxes administrativos"
                />
              </div>
            ) : (
              <div className="space-y-1 animate-fadeIn">
                <label className="text-xs text-purple-300 font-semibold block">Describir Tarea Excepcional (obra):</label>
                <input
                  type="text"
                  value={tareaExcepcionalDetalle}
                  onChange={(e) => setTareaExcepcionalDetalle(e.target.value)}
                  className="w-full bg-[#07111f] text-xs text-white border border-white/10 rounded p-2 focus:border-purple-500 outline-none"
                  placeholder="Ej. Limpieza de obra gruesa - Nuevos despachos"
                />
              </div>
            )}

            <div className="bg-[#07111f] p-3 rounded-lg border border-white/5 text-xs text-slate-400 space-y-1.5 leading-relaxed">
              <div className="flex items-center gap-1 text-sky-400 font-bold">
                <Info size={13} />
                <span>Ubicación y Colocación:</span>
              </div>
              <p>Recomendamos imprimir este placard en formato A4 y adherirlo en un área visible cercana al ingreso del personal.</p>
              <p className="font-mono text-[10px] text-sky-200">Hash generado: {codigoGenerado}</p>
            </div>

            <button
              onClick={handlePrint}
              className="w-full bg-sky-655 hover:bg-sky-600 text-white font-bold py-2.5 rounded text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-lg shadow-sky-950/40 bg-sky-600"
            >
              <Printer size={14} /> Imprimir Cartelera QR A4
            </button>
            <p className="text-[10px] text-slate-500 text-center leading-relaxed font-semibold italic">
              💡 Si el diálogo de impresión de su navegador no se abre dentro de la vista de AI Studio, abra la app en una pestaña nueva con el botón de la barra de herramientas.
            </p>

            {/* Quick Testing Link & Simulation */}
            <div className="bg-emerald-950/10 border-2 border-emerald-500/30 p-4 rounded-xl text-xs leading-relaxed space-y-2 mt-4 animate-fadeIn">
              <div className="flex items-center gap-1.5 text-emerald-400 font-extrabold uppercase tracking-wide text-[9px]">
                <Sparkles size={12} className="animate-pulse text-emerald-400" /> Enlace de Fichaje del QR Generado
              </div>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                Este es el link oficial único que el operario abrirá al escanear el QR colocado en este local:
              </p>
              <div className="bg-[#07111f] border border-white/5 p-2 rounded text-[10px] font-mono break-all text-sky-400 select-all flex items-center justify-between gap-2">
                <span className="truncate">{`${window.location.origin}${window.location.pathname}?localId=${cli?.id}`}</span>
                <button
                  type="button"
                  onClick={() => {
                    const url = `${window.location.origin}${window.location.pathname}?localId=${cli?.id}`;
                    navigator.clipboard.writeText(url);
                    alert("¡Enlace copiado al portapapeles con éxito!");
                  }}
                  className="text-slate-400 hover:text-white shrink-0 p-1 bg-slate-900 rounded border border-white/10 cursor-pointer"
                  title="Copiar link"
                >
                  <Copy size={11} />
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  window.location.href = `${window.location.origin}${window.location.pathname}?localId=${cli?.id}`;
                }}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold py-2 px-3 rounded-lg text-[11px] flex items-center justify-center gap-1.5 cursor-pointer transition-colors shadow-md text-center"
              >
                📸 Simular Escaneo Móvil (Probar Fichaje)
              </button>
            </div>
          </div>
        </div>

        {/* CARTEL DE QR CONTROL PLACARD (VISTA PREVIA IMPRIMIBLE) */}
        <div className="lg:col-span-7 bg-white text-slate-900 rounded-2xl p-8 border-2 border-slate-200 flex flex-col items-center text-center space-y-6 shadow-xl max-w-xl mx-auto print:border-none print:shadow-none animate-fadeIn" id="imprimible-qr">
          {/* Header del cartel */}
          <div className="border-b-4 border-slate-900 pb-4 w-full">
            <h1 className="text-2xl font-black tracking-tighter text-slate-900 leading-none uppercase">
              SIL - SERVICIO INTEGRAL DE LIMPIEZA
            </h1>
            <span className="text-[10px] font-black tracking-widest text-[#1f8ed8] block mt-1 uppercase">
              SISTEMA DE ASISTENCIA Y CONTROL ID COMERCIAL
            </span>
          </div>

          {/* Nombre Establecimiento prioritario */}
          <div>
            <span className="text-[10px] font-black uppercase text-slate-500 tracking-wider">Establecimiento Oficial:</span>
            <h2 className="text-2xl font-bold text-slate-800 leading-tight mt-0.5">{cli?.nombre}</h2>
            <p className="text-xs text-slate-500 mt-1">📍 {cli?.direccion} ({cli?.frecuencia})</p>
          </div>

          {/* Gráfico QR Vectorizado Real (Altamente Escaneable & Impecable) */}
          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 relative shadow-inner">
            <QRCodeSVG
              value={cli ? `${window.location.origin}${window.location.pathname}?localId=${cli.id}` : ''}
              size={180}
              bgColor={"#f8fafc"} // slate-50
              fgColor={"#0f172a"} // slate-900
              level={"H"} // Alta tolerancia a fallos/suciedad o reflejos de impresión
              includeMargin={true}
            />
          </div>

          {/* Link Oficial para Fichaje impreso */}
          <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl w-full max-w-sm">
            <span className="text-[8px] uppercase font-bold block tracking-widest text-slate-500">DIRECCIÓN WEB PORTAL DE ACCESO SIL</span>
            <span className="font-mono text-[10px] font-bold text-sky-700 block mt-1 break-all select-all">
              {`${window.location.origin}${window.location.pathname}?localId=${cli?.id}`}
            </span>
            <p className="text-[9px] text-slate-400 mt-1 font-medium">Escanee el código QR de arriba o ingrese a este enlace desde su smartphone</p>
          </div>

          {/* Información y especificaciones técnicas */}
          <div className="space-y-2 max-w-sm">
            {qrTipo === 'Rutinario' ? (
              <div className="animate-fadeIn">
                <span className="text-[10px] bg-sky-100 text-sky-800 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider inline-block">
                  FICHADA RUTINARIA - SECTOR: {sectorPlano}
                </span>
                <p className="text-xs text-slate-600 mt-2 font-medium">
                  El trabajador asignado debe registrar el ingreso escaneando este código al inicio y al final de la jornada.
                </p>
              </div>
            ) : (
              <div className="animate-fadeIn">
                <span className="text-[10px] bg-purple-100 text-purple-800 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider inline-block">
                  CÓDIGO EXCEPCIONAL: {tareaExcepcionalDetalle}
                </span>
                <p className="text-xs text-slate-600 mt-2 font-medium">
                  Uso exclusivo para asistencia excepcional de operarios en tareas fuera de rutina.
                </p>
              </div>
            )}
          </div>

          {/* Pie de cartel */}
          <div className="border-t border-slate-200 pt-3 text-[10px] font-bold text-slate-400 uppercase w-full">
            Placard generador id: {codigoGenerado} (SIL - 2026)
          </div>
        </div>
      </div>
    </div>
  );
}
