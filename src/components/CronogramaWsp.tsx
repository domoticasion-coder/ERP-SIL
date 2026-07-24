import React, { useState } from 'react';
import { Trabajador, Cliente } from '../types';
import { Calendar, Send, Copy, FileText, Check, Phone, UserCheck, MessageSquare } from 'lucide-react';

interface CronogramaWspProps {
  trabajadores: Trabajador[];
  clientes: Cliente[];
}

export function CronogramaWsp({ trabajadores, clientes }: CronogramaWspProps) {
  const [selectedTrabajadorId, setSelectedTrabajadorId] = useState<number>(trabajadores[0]?.id || 1);
  const [copiando, setCopiando] = useState(false);

  // Trabajador activo
  const trab = trabajadores.find(t => t.id === selectedTrabajadorId);
  const clienteAsig = trab ? clientes.find(c => c.id === trab.clienteAsignadoId) : null;

  // Generar bloque de texto para WhatsApp
  const generarTextoWhatsApp = (): string => {
    if (!trab) return '';

    const horarioDetalle = trab.horariosFijos && trab.horariosFijos.length > 0
      ? trab.horariosFijos.map(h => `• *${h.diaSemana}*: ${h.entrada} hs a ${h.salida} hs`).join('\n')
      : '• Horarios fijos semanales no estipulados / Pendiente';

    const localesDetalle = trab.lugaresTrabajoFijos && trab.lugaresTrabajoFijos.length > 0
      ? trab.lugaresTrabajoFijos.map(l => `📍 *${l.nombre}* (${l.direccion || 'Jurisdicción del Sede'})`).join('\n')
      : '📍 Sede General del Cliente';

    return `*SIL - SERVICIO INTEGRAL DE LIMPIEZA* 🧼
--------------------------------------------------
📌 *CRONOGRAMA SEMANAL DE TRABAJO*

Estimado/a *${trab.nombre}*, detallamos tu plan de servicios estipulados para esta semana:

🏢 *CLIENTE ASIGNADO (FIJO):*
👉 *${clienteAsig ? clienteAsig.nombre : 'Sin Cliente'}* (${clienteAsig ? clienteAsig.direccion : ''})

🕒 *HORARIOS SEMANALES FIJOS:*
${horarioDetalle}

⚙️ *TU RUTINA DIARIA FIJA:*
📝 _${trab.rutinaFija || 'Limpieza estructural general estipulada por el área operativa.'}_

🏢 *SECTORES / LOCALES DE TRABAJO ASIGNADOS:*
${localesDetalle}

⏱️ *CARGA ESTIMADA:*
⌛ *${trab.horasMensualesProgramadas}* horas programadas para el mes corriente.

--------------------------------------------------
⚠️ *RECORDATORIOS IMPORTANTES CLIENTE ID:*
- Fichar ingressos y egresos escaneando el *Código QR* fijado en los locales de trabajo en cada entrada/salida.
- En caso de demoras justificadas, comunicate inmediatamente con tu Supervisor para activar reemplazos.
- Vacaciones, certificados e imprevistos de ART deben cargarse en el panel para revisión operativa de Sebastián.

¡Que tengas una excelente jornada! 💪🔥`.trim();
  };

  const textoMensaje = generarTextoWhatsApp();

  const handleCopy = () => {
    navigator.clipboard.writeText(textoMensaje);
    setCopiando(true);
    setTimeout(() => setCopiando(false), 2000);
  };

  const handleSendWhatsApp = () => {
    if (!trab) return;
    // Sanitizar teléfono (quitar espacios, +, etc)
    const telefonoLimpio = trab.telefono.replace(/[^0-9]/g, '');
    const url = `https://api.whatsapp.com/send?phone=${telefonoLimpio}&text=${encodeURIComponent(textoMensaje)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="section-container animate-fadeIn select-none">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-sky-400">Comunicaciones SIL</span>
          <h2 className="text-2xl font-bold text-white mt-1">Generador de Cronograma Semanal (WSP)</h2>
          <p className="text-sm text-slate-400">
            Exportación automatizada. Redacte de forma inmediata el cronograma semanal del trabajador con sus horarios, locales y rutina detallada redactado en formato WhatsApp.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* PANEL SELECCION TRABAJADOR */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-[#0f1c2e] border border-white/5 rounded-xl p-5 space-y-4">
            <div className="space-y-1">
              <label className="text-xs text-sky-200 font-bold block uppercase tracking-wider">Seleccionar Empleado a Notificar:</label>
              <select
                value={selectedTrabajadorId}
                onChange={(e) => setSelectedTrabajadorId(Number(e.target.value))}
                className="w-full bg-[#07111f] text-sm text-white font-semibold border border-sky-400/30 rounded p-2.5 outline-none focus:border-sky-500 cursor-pointer"
              >
                {trabajadores.map(t => (
                  <option key={t.id} value={t.id}>{t.nombre} (Legajo {t.legajo})</option>
                ))}
              </select>
            </div>

            {trab && (
              <div className="bg-[#07111f] p-3.5 rounded-lg border border-white/5 space-y-2 text-xs">
                <span className="text-[10px] text-sky-400 block font-bold uppercase tracking-wider">Ficha de Notificaciones:</span>
                <div className="text-white">📞 Tel: <strong>{trab.telefono}</strong></div>
                <div className="text-slate-400">📍 Ciudad: {trab.ciudad}</div>
                <div className="text-slate-400">🏢 Destino fijo: {clienteAsig ? clienteAsig.nombre : 'Sin asignar'}</div>
                <div className="text-[#ffb84d] font-bold">⏱️ Carga Horas: {trab.horasMensualesProgramadas} hs programadas mensuales</div>
              </div>
            )}

            <div className="flex flex-col gap-2 pt-2">
              <button
                onClick={handleCopy}
                className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold py-2.5 rounded text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                {copiando ? (
                  <>
                    <Check size={14} className="text-emerald-400" /> ¡Copiado al Portapapeles!
                  </>
                ) : (
                  <>
                    <Copy size={14} /> Copiar Mensaje Formateado
                  </>
                )}
              </button>

              <button
                onClick={handleSendWhatsApp}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold py-2.5 rounded text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-lg shadow-emerald-950/40"
              >
                <MessageSquare size={14} /> Enviar Vía WhatsApp Web
              </button>
            </div>
          </div>
        </div>

        {/* VISUALIZADOR DE MENSAJE TIPO PRE-VISTA */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-[#07111f] border-2 border-white/5 rounded-xl p-5 space-y-3.5 relative">
            <span className="absolute right-4 top-4 text-[10px] bg-emerald-500/10 text-emerald-400 p-1 px-2 rounded-full font-bold">
              Vista previa WSP SIL
            </span>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-1 flex items-center gap-1.5">
               <FileText size={14} /> Mensaje a Despachar:
            </h3>

            {/* Cuadro de pre-visualización emulando chat */}
            <div className="bg-[#121c27] text-xs text-emerald-100 font-mono p-4 rounded-lg whitespace-pre-wrap leading-relaxed max-h-[500px] overflow-y-auto border border-white/5">
              {textoMensaje}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
