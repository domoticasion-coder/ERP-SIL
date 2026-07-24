import React, { useState, useRef, useEffect } from 'react';
import { 
  Cliente, 
  Trabajador, 
  StockItemPorCliente, 
  Licencia, 
  Fichaje, 
  SolicitudReemplazo, 
  RolUsuario 
} from '../types';
import { 
  Sparkles, 
  Send, 
  Bot, 
  User, 
  Info, 
  AlertTriangle, 
  RefreshCw
} from 'lucide-react';

interface SilAiTabProps {
  clientes: Cliente[];
  trabajadores: Trabajador[];
  stockItems: StockItemPorCliente[];
  licencias: Licencia[];
  fichajes: Fichaje[];
  reemplazos: SolicitudReemplazo[];
  usuarioRol: RolUsuario;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export function SilAiTab({
  clientes,
  trabajadores,
  stockItems,
  licencias,
  fichajes,
  reemplazos,
  usuarioRol
}: SilAiTabProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    return [
      {
        id: 'welcome',
        role: 'assistant',
        content: `¡Hola! Soy **SIL AI**, tu asistente operacional inteligente. 

Tengo acceso seguro y en tiempo real a toda la información del sistema:
- **${clientes.length}** Establecimientos comerciales contratados
- **${trabajadores.length}** Operarios y supervisores activos
- **${fichajes.length}** Fichajes y registros de asistencia recientes
- **${stockItems.length}** Insumos y suministros controlados onsite
- **${licencias.length}** Solicitudes de licencia cargadas

¿Cómo puedo optimizar tu gestión hoy? Pregúntame sobre reemplazos sugeridos para hoy, alertas de stock mínimo o el cumplimiento de horas contratadas en cualquier sede.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ];
  });

  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  // Auto scroll logic
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  // Quick prompt triggers
  const presetPrompts = [
    {
      label: "🚨 Stock Crítico",
      text: "¿Cuáles son las prioridades críticas de insumos o stock en las sedes hoy?"
    },
    {
      label: "📅 Reemplazos y Licencias",
      text: "¿Quiénes están de licencia médica u ordinaria hoy y qué trabajadores de la misma ciudad recomiendas para reemplazo?"
    },
    {
      label: "📈 Rendimiento de Horas",
      text: "Haz un análisis de horas acumuladas reales registradas en fichajes vs las horas contratadas mensualmente por cada cliente."
    },
    {
      label: "📍 Distribución del Personal",
      text: "¿Cómo está distribuido el personal de limpieza por ciudades (Paraná, Crespo, Santa Fe) y hay alguna inconsistencia operacional?"
    }
  ];

  const handleSendMessage = async (rawMessage: string) => {
    if (!rawMessage.trim() || isLoading) return;

    setErrorText(null);
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: rawMessage.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setIsLoading(true);

    try {
      // Package clean context metadata
      const promptContext = {
        clientes: clientes.map(c => ({
          nombre: c.nombre,
          rubro: c.rubro,
          ciudad: c.ciudad,
          estado: c.estado,
          responsable: c.responsable,
          horasContratadasMensuales: c.horasContratadasMensuales
        })),
        trabajadores: trabajadores.map(t => ({
          nombre: t.nombre,
          legajo: t.legajo,
          estado: t.estado,
          ciudad: t.ciudad,
          disponibleParaReemplazo: t.disponibleParaReemplazo,
          horasMensualesProgramadas: t.horasMensualesProgramadas
        })),
        stockItems: stockItems.map(s => ({
          clienteId: s.clienteId,
          clienteNombre: clientes.find(c => c.id === s.clienteId)?.nombre || 'Desconocido',
          nombre: s.nombre,
          categoria: s.categoria,
          stockEstipuladoPromedio: s.stockEstipuladoPromedio,
          stockActual: s.stockActual,
          unidad: s.unidad
        })),
        fichajes: fichajes.map(f => {
          const tName = trabajadores.find(t => t.id === f.trabajadorId)?.nombre || 'Indefinido';
          const cName = clientes.find(c => c.id === f.clienteId)?.nombre || 'Indefinido';
          return {
            trabajador: tName,
            cliente: cName,
            fecha: f.fecha,
            entrada: f.entrada,
            salida: f.salida || 'Sin salida registrada',
            estado: f.estado,
            tipo: f.tipo
          };
        }),
        licencias: licencias.map(l => {
          const tName = trabajadores.find(t => t.id === l.trabajadorId)?.nombre || 'Indefinido';
          return {
            trabajador: tName,
            tipo: l.tipo,
            fechaInicio: l.fechaInicio,
            fechaFin: l.fechaFin,
            estado: l.estado,
            comentarios: l.comentarios
          };
        }),
        reemplazos: reemplazos.map(r => {
          const ausenteName = trabajadores.find(t => t.id === r.trabajadorAusenteId)?.nombre || 'Indefinido';
          const repName = r.reemplazoTrabajadorId ? (trabajadores.find(t => t.id === r.reemplazoTrabajadorId)?.nombre || 'Pendiente') : 'Pendiente';
          const cName = clientes.find(c => c.id === r.clienteId)?.nombre || 'Indefinido';
          return {
            trabajadorAusente: ausenteName,
            trabajadorReemplazo: repName,
            fecha: r.fecha,
            cliente: cName,
            estado: r.estado
          };
        })
      };

      // Construct history
      const historyPayload = messages.slice(1).map(m => ({
        role: m.role,
        content: m.content
      }));

      // Server Request to proxy
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: userMsg.content,
          context: promptContext,
          history: historyPayload
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Error HTTP status ${response.status}`);
      }

      const data = await response.json();

      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.text || 'Sin respuesta válida de AI.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, assistantMsg]);
    } catch (error: any) {
      console.error(error);
      setErrorText(error.message || 'Error de conexión con el canal de inteligencia artificial.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    if (confirm('¿Desea limpiar el historial de la conversación con SIL AI?')) {
      setMessages([
        {
          id: 'welcome',
          role: 'assistant',
          content: `¡Listo! Conversación reiniciada. ¿Qué análisis de nómina, stock o planificación deseas hacer?`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      setErrorText(null);
    }
  };

  // Safe and super fast markdown parser
  const parseMarkdownToReact = (text: string) => {
    if (!text) return null;
    
    const lines = text.split('\n');
    let inList = false;
    let listItems: string[] = [];
    let inTable = false;
    let tableRows: string[][] = [];
    const parsedElements: React.ReactNode[] = [];

    const flushList = (key: string | number) => {
      if (listItems.length > 0) {
        parsedElements.push(
          <ul key={`list-${key}`} className="list-disc pl-5 my-2 space-y-1 my-1.5 text-slate-300 text-xs">
            {listItems.map((item, idx) => (
              <li key={idx} className="leading-relaxed">{parseInlineMarkdown(item)}</li>
            ))}
          </ul>
        );
        listItems = [];
      }
      inList = false;
    };

    const flushTable = (key: string | number) => {
      if (tableRows.length > 0) {
        const hasDivider = tableRows[1] && tableRows[1].every(cell => cell.trim().startsWith('-') || cell.trim() === '');
        const headers = tableRows[0];
        const dataRows = hasDivider ? tableRows.slice(2) : tableRows.slice(1);

        parsedElements.push(
          <div key={`table-wrapper-${key}`} className="my-3 overflow-x-auto rounded-xl border border-white/10 shadow-md">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#071324] border-b border-white/10 text-slate-300">
                  {headers.map((h, hIdx) => (
                    <th key={hIdx} className="p-2 font-black uppercase tracking-wider text-[10px]">{h.trim()}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {dataRows.map((row, rIdx) => (
                  <tr key={rIdx} className="border-b border-white/5 bg-[#0f1c30]/25 hover:bg-[#0f1c30]/50 transition-colors">
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="p-2 text-slate-300 font-medium">{parseInlineMarkdown(cell.trim())}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        tableRows = [];
      }
      inTable = false;
    };

    lines.forEach((line, lineIdx) => {
      const trimmed = line.trim();

      // Check Table
      if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
        flushList(lineIdx);
        inTable = true;
        const cells = line.split('|').slice(1, -1);
        tableRows.push(cells);
        return;
      } else if (inTable) {
        flushTable(lineIdx);
      }

      // Check bullet items
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        inList = true;
        listItems.push(trimmed.slice(2));
        return;
      } else if (trimmed.match(/^\d+\.\s/)) {
        inList = true;
        listItems.push(trimmed.replace(/^\d+\.\s/, ''));
        return;
      } else if (inList) {
        flushList(lineIdx);
      }

      // Check headers
      if (trimmed.startsWith('#')) {
        const match = trimmed.match(/^(#{1,6})\s+(.*)$/);
        if (match) {
          const level = match[1].length;
          const hText = match[2];
          const fontClass = level === 1 
            ? "text-sm font-black text-white mt-4 mb-2 border-b border-white/10 pb-1 uppercase tracking-wider flex items-center gap-1.5"
            : level === 2
            ? "text-xs font-black text-sky-400 mt-3 mb-1 bg-sky-950/20 px-2.5 py-1 rounded-lg w-fit"
            : "text-[11px] font-bold text-slate-200 mt-2.5 mb-1";
          parsedElements.push(<div key={lineIdx} className={fontClass}>{parseInlineMarkdown(hText)}</div>);
          return;
        }
      }

      // Blockquotes
      if (trimmed.startsWith('>')) {
        const blockText = trimmed.replace(/^>\s*/, '');
        parsedElements.push(
          <div key={lineIdx} className="border-l-4 border-sky-500/80 pl-3.5 py-1 my-2 bg-sky-950/10 rounded-r text-slate-300 italic text-xs leading-relaxed">
            {parseInlineMarkdown(blockText)}
          </div>
        );
        return;
      }

      if (!trimmed) {
        return;
      }

      // Fallback regular paragraph
      parsedElements.push(<p key={lineIdx} className="my-2 leading-relaxed text-slate-300 text-xs">{parseInlineMarkdown(line)}</p>);
    });

    // Final flushes
    flushList('final-list');
    flushTable('final-table');

    return parsedElements;
  };

  const parseInlineMarkdown = (text: string): React.ReactNode => {
    // Bold tag replacement
    const boldSplit = text.split(/\*\*/g);
    if (boldSplit.length > 1) {
      return boldSplit.map((chunk, index) => {
        if (index % 2 === 1) {
          return <strong key={index} className="text-white font-extrabold">{chunk}</strong>;
        }
        return chunk;
      });
    }

    // Code inline replacement
    const codeSplit = text.split(/`/g);
    if (codeSplit.length > 1) {
      return codeSplit.map((chunk, index) => {
        if (index % 2 === 1) {
          return <code key={index} className="bg-slate-950 border border-white/5 px-1.5 py-0.5 rounded text-sky-300 font-mono text-[10px]">{chunk}</code>;
        }
        return chunk;
      });
    }

    return text;
  };

  return (
    <div className="flex flex-col h-[calc(100vh-170px)] min-h-[480px] w-full max-w-6xl mx-auto bg-[#0c1a2b] border border-white/10 rounded-2xl overflow-hidden shadow-2xl relative animate-fadeIn text-slate-200">
      
      {/* HEADER CHAT */}
      <div className="bg-[#020914] p-4 border-b border-white/10 shrink-0 flex items-center justify-between select-none">
        <div className="flex items-center gap-3">
          <div className="bg-sky-500/10 p-2 rounded-lg border border-sky-500/20">
            <Bot className="w-5 h-5 text-sky-400" />
          </div>
          <div>
            <h4 className="text-sm font-black text-white uppercase tracking-wider leading-none">SIL AI Copilot</h4>
            <span className="text-[10px] text-slate-400 flex items-center gap-1 mt-1 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
              Modelo: Gemini 3.5 Flash · Análisis en tiempo real activado
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block text-[10px] text-sky-300 bg-sky-950/60 p-1.5 px-3 rounded-full border border-sky-500/10 font-bold">
            Rol: {usuarioRol}
          </div>
          <button
            type="button"
            onClick={handleClearChat}
            className="bg-[#07111f] hover:bg-slate-900 text-sky-400 hover:text-sky-300 border border-sky-500/20 hover:border-sky-500/40 p-2 px-3 rounded-xl text-xs font-black cursor-pointer transition-all flex items-center gap-1.5 shadow-inner"
            title="Reiniciar chat"
          >
            <RefreshCw size={12} />
            <span className="hidden sm:inline">Reiniciar chat</span>
          </button>
        </div>
      </div>

      {/* CONTAINER MENSAJES (SCROLLABLE) */}
      <div 
        ref={containerRef}
        className="flex-1 p-5 overflow-y-auto space-y-4 custom-scrollbar bg-[#020813]/25 scroll-smooth"
      >
        {messages.map((m) => {
          const isAI = m.role === 'assistant';

          return (
            <div 
              key={m.id}
              className={`flex gap-3 max-w-[85%] ${isAI ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}
            >
              {/* Avatar */}
              <div className={`p-2.5 rounded-xl border shrink-0 h-fit select-none ${
                isAI 
                  ? 'bg-sky-600/10 text-sky-400 border-sky-400/25' 
                  : 'bg-indigo-500/15 text-indigo-400 border-indigo-500/25'
              }`}>
                {isAI ? <Bot size={16} /> : <User size={16} />}
              </div>

              {/* Msg Body */}
              <div className="space-y-1 max-w-full">
                <div className={`p-4 rounded-2xl ${
                  isAI 
                    ? 'bg-[#0f1c30] border border-white/5 text-slate-100 rounded-tl-none' 
                    : 'bg-sky-600 text-white font-semibold rounded-tr-none shadow-md shadow-sky-950/20 text-xs'
                }`}>
                  {isAI ? (
                    <div className="space-y-0.5">
                      {parseMarkdownToReact(m.content)}
                    </div>
                  ) : (
                    <p className="text-xs leading-relaxed break-words">{m.content}</p>
                  )}
                </div>
                <span className="text-[9px] text-slate-500 block px-1 select-none">
                  {m.timestamp}
                </span>
              </div>

            </div>
          );
        })}

        {/* Cargador */}
        {isLoading && (
          <div className="flex gap-3 max-w-[80%] mr-auto items-center">
            <div className="p-2.5 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-400/25 animate-spin">
              <RefreshCw size={16} />
            </div>
            <div className="bg-[#0f1c30] p-3 px-4 rounded-2xl rounded-tl-none border border-white/5 text-xs text-slate-400 italic flex items-center gap-2 select-none">
              <span className="flex gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-bounce"></span>
                <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-bounce delay-75"></span>
                <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-bounce delay-150"></span>
              </span>
              SIL AI está procesando y cruzando los datos para recomendar optimizaciones...
            </div>
          </div>
        )}

        {/* Errores */}
        {errorText && (
          <div className="bg-red-950/20 p-4 border border-red-500/25 rounded-xl flex gap-3 text-red-100 text-xs my-2.5 max-w-[85%] mx-auto">
            <AlertTriangle size={18} className="shrink-0 mt-0.5 text-red-400" />
            <div className="space-y-1">
              <strong className="block font-black text-red-350">Error en el Canal de Asistencia</strong>
              <p>{errorText}</p>
            </div>
          </div>
        )}
      </div>

      {/* FEEDBACK Y BOTONES DE SUGERENCIA DE PROMPTS (STICKY ON BOTTOM) */}
      <div className="p-4 border-t border-white/10 bg-[#020914] space-y-4 shrink-0">
        
        {/* Prompts rápidos */}
        <div className="space-y-2 select-none">
          <span className="text-[9px] uppercase font-black tracking-widest text-[#a8b8c8] block flex items-center gap-1.5">
            <Sparkles size={11} className="text-yellow-400 animate-pulse" /> Consultas Operacionales Sugeridas:
          </span>
          <div className="flex flex-wrap gap-2">
            {presetPrompts.map((p, idx) => (
              <button
                key={idx}
                type="button"
                disabled={isLoading}
                onClick={() => handleSendMessage(p.text)}
                className="bg-[#0c1a2b] hover:bg-[#12243d] border border-white/10 hover:border-sky-500/30 text-slate-300 hover:text-white px-3.5 py-1.5 rounded-xl text-[10px] font-bold cursor-pointer transition-all leading-normal"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Formulado Input */}
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputMessage);
          }}
          className="flex gap-2 relative bg-[#07111f] rounded-xl border border-white/10 focus-within:border-sky-500/50 p-1.5 shadow-inner"
        >
          <input
            type="text"
            required
            value={inputMessage}
            disabled={isLoading}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Escribe tu consulta sobre personal, licencias o stock... (Ej: ¿Hay insumos críticos de stock en alguna sede hoy?)"
            className="flex-1 bg-transparent px-3 text-xs outline-none text-white placeholder-slate-500 py-2.5 font-semibold"
          />
          
          <button
            type="submit"
            disabled={!inputMessage.trim() || isLoading}
            className={`px-5 rounded-lg font-black text-xs transition-colors cursor-pointer flex items-center justify-center ${
              inputMessage.trim() && !isLoading
                ? 'bg-sky-600 hover:bg-sky-500 text-white shadow-lg'
                : 'bg-[#0f1c30] border border-white/5 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Send size={13} />
          </button>
        </form>

      </div>

    </div>
  );
}
