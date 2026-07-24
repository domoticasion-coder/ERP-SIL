import React, { useState, useEffect } from 'react';
import { 
  Trabajador, 
  Cliente, 
  StockItemPorCliente, 
  Licencia, 
  Fichaje, 
  TareaOperativa, 
  SolicitudReemplazo, 
  RolUsuario 
} from './types';
import { 
  INITIAL_CLIENTES, 
  INITIAL_TRABAJADORES, 
  INITIAL_STOCK, 
  INITIAL_LICENCIAS, 
  INITIAL_FICHAJES, 
  INITIAL_REEMPLAZOS, 
  INITIAL_TAREAS 
} from './data/mockData';
import { collection, onSnapshot } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db } from './lib/firebase';
import { 
  seedDatabaseIfEmpty,
  saveClienteInFirebase,
  deleteClienteInFirebase,
  saveTrabajadorInFirebase,
  deleteTrabajadorInFirebase,
  saveStockInFirebase,
  deleteStockInFirebase,
  saveLicenciaInFirebase,
  deleteLicenciaInFirebase,
  saveFichajeInFirebase,
  deleteFichajeInFirebase,
  saveReemplazoInFirebase,
  deleteReemplazoInFirebase,
  saveTareaInFirebase,
  deleteTareaInFirebase
} from './lib/dbPersistence';

// Componentes modulares
import { Login } from './components/Login';
import { MiCronogramaTrabajador } from './components/MiCronogramaTrabajador';
import { TrabajadoresTab } from './components/TrabajadoresTab';
import { ReemplazosTab } from './components/ReemplazosTab';
import { LicenciasTab } from './components/LicenciasTab';
import { StockTab } from './components/StockTab';
import { FichajesTab } from './components/FichajesTab';
import { CronogramaWsp } from './components/CronogramaWsp';
import { ReportesTab } from './components/ReportesTab';
import { QRGeneratorTab } from './components/QRGeneratorTab';
import { ClientesTab } from './components/ClientesTab';
import { SilAiTab } from './components/SilAiTab';
import { RegistroUsuariosTab } from './components/RegistroUsuariosTab';

// Lucide Icons
import { 
  Shield, 
  Users, 
  Building, 
  FileText, 
  Clock, 
  Package, 
  BarChart4, 
  QrCode, 
  MessageSquareCode, 
  Layers3, 
  CalendarMinus, 
  ListChecks, 
  UserSquare, 
  ArrowRight,
  TrendingDown,
  CheckCircle,
  AlertTriangle,
  Info,
  ClipboardList,
  Sparkles,
  UserPlus
} from 'lucide-react';

const STORAGE_PREFIX = "sil_crm_store_";

export default function App() {
  const HOY = new Date().toISOString().split('T')[0];

  // 1. Estado de Base de Datos sincronizado con Firebase
  const [trabajadores, setTrabajadores] = useState<Trabajador[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [stockItems, setStockItems] = useState<StockItemPorCliente[]>([]);
  const [licencias, setLicencias] = useState<Licencia[]>([]);
  const [fichajes, setFichajes] = useState<Fichaje[]>([]);
  const [reemplazos, setReemplazos] = useState<SolicitudReemplazo[]>([]);
  const [tareas, setTareas] = useState<TareaOperativa[]>([]);

  // 2. Control de Sesión y Roles Reales de Acceso
  const [session, setSession] = useState<{ rol: RolUsuario; worker: Trabajador | null } | null>(() => {
    const saved = localStorage.getItem(`${STORAGE_PREFIX}session`);
    return saved ? JSON.parse(saved) : null;
  });

  const usuarioRol = session ? session.rol : 'Trabajador';
  const selectedTrabajadorId = session && session.worker ? session.worker.id : null;

  // 3b. Control de Fichaje escaneado por URL per-local
  const [localEscaneadoId, setLocalEscaneadoId] = useState<number | null>(() => {
    const params = new URLSearchParams(window.location.search);
    const localIdParam = params.get('localId');
    return localIdParam ? Number(localIdParam) : null;
  });

  const handleClearLocalEscaneado = () => {
    setLocalEscaneadoId(null);
    const currentUrl = new URL(window.location.href);
    currentUrl.searchParams.delete('localId');
    window.history.pushState({}, '', currentUrl.pathname);
  };

  // 3. Control de Navegación Local de Pestañas
  const [activeTab, setActiveTab] = useState<string>(() => {
    const saved = localStorage.getItem(`${STORAGE_PREFIX}session`);
    if (saved) {
      const parsed = JSON.parse(saved);
      return parsed.rol === 'Trabajador' ? 'mi-perfil' : 'dashboard';
    }
    return 'dashboard';
  });

  // Guardado Automático de Sesión Administrativa
  useEffect(() => {
    if (session) {
      localStorage.setItem(`${STORAGE_PREFIX}session`, JSON.stringify(session));
    } else {
      localStorage.removeItem(`${STORAGE_PREFIX}session`);
    }
  }, [session]);

  // Sincronización en tiempo real desde Firebase Firestore (Gated by Auth state)
  useEffect(() => {
    let active = true;
    let unsubscribes: (() => void)[] = [];

    const unsubscribeAll = () => {
      unsubscribes.forEach(unsub => unsub());
      unsubscribes = [];
    };

    // Listen to Firebase Auth state
    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (!active) return;

      if (user) {
        console.log("Sesión activa en Firebase Auth:", user.email);
        try {
          // Solamente procedemos al seed si estamos autenticados y autorizados
          await seedDatabaseIfEmpty();
        } catch (e) {
          console.error("Error al sembrar la base de datos:", e);
        }

        if (!active) return;

        // Limpiar suscripciones previas si las hubiera para evitar duplicados
        unsubscribeAll();

        // Listen to 'clientes'
        const unsubClientes = onSnapshot(collection(db, 'clientes'), (snap) => {
          const loaded: Cliente[] = [];
          snap.forEach(doc => {
            loaded.push(doc.data() as Cliente);
          });
          setClientes(loaded.sort((a, b) => a.id - b.id));
        }, (err) => {
          console.error("Error sync clientes", err);
        });
        unsubscribes.push(unsubClientes);

        // Listen to 'trabajadores'
        const unsubTrabajadores = onSnapshot(collection(db, 'trabajadores'), (snap) => {
          const loaded: Trabajador[] = [];
          snap.forEach(doc => {
            loaded.push(doc.data() as Trabajador);
          });
          setTrabajadores(loaded.sort((a, b) => a.id - b.id));
        }, (err) => {
          console.error("Error sync trabajadores", err);
        });
        unsubscribes.push(unsubTrabajadores);

        // Listen to 'stock'
        const unsubStock = onSnapshot(collection(db, 'stock'), (snap) => {
          const loaded: StockItemPorCliente[] = [];
          snap.forEach(doc => {
            loaded.push(doc.data() as StockItemPorCliente);
          });
          setStockItems(loaded.sort((a, b) => a.id - b.id));
        }, (err) => {
          console.error("Error sync stock", err);
        });
        unsubscribes.push(unsubStock);

        // Listen to 'licencias'
        const unsubLicencias = onSnapshot(collection(db, 'licencias'), (snap) => {
          const loaded: Licencia[] = [];
          snap.forEach(doc => {
            loaded.push(doc.data() as Licencia);
          });
          setLicencias(loaded.sort((a, b) => a.id - b.id));
        }, (err) => {
          console.error("Error sync licencias", err);
        });
        unsubscribes.push(unsubLicencias);

        // Listen to 'fichajes'
        const unsubFichajes = onSnapshot(collection(db, 'fichajes'), (snap) => {
          const loaded: Fichaje[] = [];
          snap.forEach(doc => {
            loaded.push(doc.data() as Fichaje);
          });
          setFichajes(loaded.sort((a, b) => a.id - b.id));
        }, (err) => {
          console.error("Error sync fichajes", err);
        });
        unsubscribes.push(unsubFichajes);

        // Listen to 'reemplazos'
        const unsubReemplazos = onSnapshot(collection(db, 'reemplazos'), (snap) => {
          const loaded: SolicitudReemplazo[] = [];
          snap.forEach(doc => {
            loaded.push(doc.data() as SolicitudReemplazo);
          });
          setReemplazos(loaded.sort((a, b) => a.id - b.id));
        }, (err) => {
          console.error("Error sync reemplazos", err);
        });
        unsubscribes.push(unsubReemplazos);

        // Listen to 'tareas'
        const unsubTareas = onSnapshot(collection(db, 'tareas'), (snap) => {
          const loaded: TareaOperativa[] = [];
          snap.forEach(doc => {
            loaded.push(doc.data() as TareaOperativa);
          });
          setTareas(loaded.sort((a, b) => a.id - b.id));
        }, (err) => {
          console.error("Error sync tareas", err);
        });
        unsubscribes.push(unsubTareas);

      } else {
        console.log("Sin sesión de Firebase Auth activa. Limpiando suscripciones...");
        unsubscribeAll();
      }
    });

    return () => {
      active = false;
      unsubAuth();
      unsubscribeAll();
    };
  }, []);

  // Sincronizar control de pestañas según rol de sesión activa
  useEffect(() => {
    if (usuarioRol === 'Trabajador') {
      if (activeTab !== 'mi-perfil' && activeTab !== 'fichaje-qr' && activeTab !== 'licencias') {
        setActiveTab('mi-perfil');
      }
    } else if (usuarioRol === 'Sebastian') {
      const allowed = ['dashboard', 'reemplazos', 'licencias', 'stock-planilla', 'fichaje-qr'];
      if (!allowed.includes(activeTab)) {
        setActiveTab('dashboard');
      }
    }
  }, [usuarioRol, activeTab]);

  // Sincronizar el estado de trabajadores con licencias aprobadas que abarquen hoy
  useEffect(() => {
    const dTodayStr = new Date().toISOString().split('T')[0];
    
    // Encontrar licencias aprobadas que incluyan hoy
    const licenciasHoyIds = licencias
      .filter(l => l.estado === 'Aprobado' && dTodayStr >= l.fechaInicio && dTodayStr <= l.fechaFin)
      .map(l => l.trabajadorId);

    // Actualizar estado 'Licencia' de esos trabajadores si están marcados Activos
    let modificado = false;
    const updated = trabajadores.map(t => {
      const debeEstarDeLicencia = licenciasHoyIds.includes(t.id);
      if (debeEstarDeLicencia && t.estado !== 'Licencia') {
        modificado = true;
        return { ...t, estado: 'Licencia' as const };
      } else if (!debeEstarDeLicencia && t.estado === 'Licencia') {
        modificado = true;
        // Restaurar a activo por simplificación
        return { ...t, estado: 'Activo' as const };
      }
      return t;
    });

    if (modificado) {
      setTrabajadores(updated);
    }
  }, [licencias]);

  // Métodos de Modificación del State con persistencia real en Firebase
  const handleAddTrabajador = async (t: Trabajador) => {
    await saveTrabajadorInFirebase(t);
  };
  const handleUpdateTrabajador = async (t: Trabajador) => {
    await saveTrabajadorInFirebase(t);
  };
  const handleDeleteTrabajador = async (id: number) => {
    await deleteTrabajadorInFirebase(id);
  };

  const handleAddReemplazo = async (r: SolicitudReemplazo) => {
    await saveReemplazoInFirebase(r);
  };
  const handleUpdateReemplazo = async (r: SolicitudReemplazo) => {
    await saveReemplazoInFirebase(r);
    
    // Si el reemplazo está cubierto y es de hoy, inyectarlo automáticamente en Asistencia Fichajes 
    // como reemplazo si ya existe un trabajador asignado
    if (r.estado === 'Asignado' && r.reemplazoTrabajadorId && r.fecha === HOY) {
      const existeFichaje = fichajes.find(f => f.trabajadorId === r.reemplazoTrabajadorId && f.fecha === HOY && f.clienteId === r.clienteId);
      
      if (!existeFichaje) {
        const nuevoFichajeReemplazo: Fichaje = {
          id: Date.now() + 1,
          trabajadorId: r.reemplazoTrabajadorId,
          clienteId: r.clienteId,
          fecha: HOY,
          tipo: 'Rutinario',
          entrada: r.horarioOriginal.split(' ')[0] || "08:00", // hora de entrada original
          estado: 'Reemplazo',
          reemplazoDeTrabajadorId: r.trabajadorAusenteId,
          observaciones: `Reemplazo activo para el operario de licencia.`
        };
        await saveFichajeInFirebase(nuevoFichajeReemplazo);
      }
    }
  };

  const handleAddLicencia = async (l: Licencia) => {
    await saveLicenciaInFirebase(l);
  };
  const handleUpdateLicencia = async (l: Licencia) => {
    await saveLicenciaInFirebase(l);
  };

  const handleUpdateStock = async (items: StockItemPorCliente[]) => {
    for (const item of items) {
      await saveStockInFirebase(item);
    }
  };
  const handleAddStockItem = async (item: StockItemPorCliente) => {
    await saveStockInFirebase(item);
  };

  const handleAddFichaje = async (f: Fichaje) => {
    await saveFichajeInFirebase(f);
  };
  const handleUpdateFichaje = async (f: Fichaje) => {
    await saveFichajeInFirebase(f);
  };

  // Métodos de clientes (Altas / Bajas / Modificación)
  const handleAddCliente = async (c: Cliente) => {
    await saveClienteInFirebase(c);
  };
  const handleUpdateCliente = async (c: Cliente) => {
    await saveClienteInFirebase(c);
  };
  const handleDeleteCliente = async (id: number) => {
    await deleteClienteInFirebase(id);
  };

  // Agregar Tareas del Dashboard Operativas
  const [nuevaTareaTitulo, setNuevaTareaTitulo] = useState('');
  const [nuevaTareaCliente, setNuevaTareaCliente] = useState(INITIAL_CLIENTES[0]?.nombre || '');
  const [nuevaTareaResp, setNuevaTareaResp] = useState(INITIAL_TRABAJADORES[0]?.nombre || '');

  const handleCrearTareaMin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevaTareaTitulo.trim()) return;
    const item: TareaOperativa = {
      id: Date.now(),
      titulo: nuevaTareaTitulo.trim(),
      descripcion: 'Alta rápida en panel administrativo general.',
      cliente: nuevaTareaCliente,
      responsable: nuevaTareaResp,
      estado: 'Pendiente',
      prioridad: 'media'
    };
    await saveTareaInFirebase(item);
    setNuevaTareaTitulo('');
    alert("Nueva directiva operativa registrada con éxito.");
  };

  // Reset del Sistema
  const resetFábrica = () => {
    if (confirm("🚨 ATENCIÓN: Se restablecerá la configuración original de SIL eliminando cambios previos de depósitos. ¿Confirma?")) {
      localStorage.clear();
      location.reload();
    }
  };

  // Cálculos de estadísticas para la dashboard
  const totalTrabajadoresActivos = trabajadores.filter(t => t.estado === 'Activo').length;
  // Trabajadores presentes hoy
  const fichadosHoyIds = fichajes.filter(f => f.fecha === HOY).map(f => f.trabajadorId);
  const totalPresentesHoy = Array.from(new Set(fichadosHoyIds)).length;
  // Productos críticos
  const stockCriticoCount = stockItems.filter(s => s.stockActual / s.stockEstipuladoPromedio <= 0.5).length;
  const totalClientesValores = clientes.filter(c => c.estado === 'Activo').length;

  if (!session) {
    return (
      <Login 
        trabajadores={trabajadores} 
        clientes={clientes}
        localEscaneadoId={localEscaneadoId}
        onLoginSuccess={(rol, worker) => {
          setSession({ rol, worker });
        }} 
        onClearLocalEscaneado={handleClearLocalEscaneado}
      />
    );
  }

  const handleLogout = async () => {
    try {
      await auth.signOut();
    } catch (e) {
      console.error("Error signing out from Firebase Auth:", e);
    }
    setSession(null);
  };

  return (
    <div className="min-h-screen bg-[#07111f] flex flex-col font-sans antialiased text-[#eef6ff]">
      
      {/* HEADER PRINCIPAL */}
      <header className="bg-[#0c1a2b] border-b border-white/5 py-3.5 px-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg select-none">
        <div className="flex items-center gap-3">
          <div className="bg-sky-600 p-2 rounded-xl text-white shadow-md shadow-sky-950/20">
            <Layers3 size={24} className="stroke-[2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-black tracking-tight text-white leading-tight">CRM Administrativo SIL</h1>
              <span className="text-[10px] uppercase font-extrabold text-sky-400 bg-sky-900/40 px-2.5 py-0.5 rounded tracking-widest border border-sky-450/20">
                {usuarioRol === 'Sebastian' ? 'Sebastián (Insumos/Suplencias)' : usuarioRol}
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">Servicio Integral de Limpieza · Entre Ríos / Santa Fe</p>
          </div>
        </div>

        {/* Info del Perfil Conectado y Botón Salir */}
        <div className="flex items-center flex-wrap gap-3 w-full sm:w-auto justify-end">
          <div className="flex items-center gap-2 bg-[#07111f] p-2 px-3 border border-white/5 rounded-xl text-xs font-semibold">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0"></div>
            <span className="text-slate-400">Usuario:</span>
            <span className="text-white font-extrabold uppercase">
              {session.worker ? session.worker.nombre : session.rol}
            </span>
            {session.worker && (
              <span className="text-[10px] bg-slate-800 text-sky-400 px-1.5 py-0.5 rounded font-mono font-bold">
                {session.worker.legajo}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="py-2 px-3 bg-red-650 hover:bg-red-600 text-white rounded-lg text-xs font-extrabold cursor-pointer transition-colors flex items-center gap-1.5 bg-red-600"
          >
            Cerrar Sesión 🚪
          </button>
        </div>
      </header>

      {/* CUERPO CENTRAL DE LA APLICACIÓN */}
      <div className="flex flex-1 flex-col md:flex-row">
        
        {/* NAVEGACIÓN DE PESTAÑAS ADAPTATIVAS (MENÚ LATERAL) */}
        <nav className="w-full md:w-64 bg-[#091524] border-b md:border-b-0 md:border-r border-white/5 p-4 space-y-1.5 flex flex-wrap md:flex-col justify-start content-start">
          <span className="text-[10px] font-extrabold tracking-widest text-slate-500 block px-3 py-1 uppercase hidden md:block select-none">
            {usuarioRol === 'Trabajador' ? 'Mi Terminal Laboral' : 'Módulos de Sistema'}
          </span>

          {/* TRABAJADORES TABS */}
          {usuarioRol === 'Trabajador' && (
            <>
              <button
                type="button"
                onClick={() => setActiveTab('mi-perfil')}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-bold flex items-center gap-3 cursor-pointer transition-all ${
                  activeTab === 'mi-perfil' ? 'bg-sky-600 text-white shadow-md font-extrabold' : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <ClipboardList size={15} /> Mi Ficha y Rutina 🕒
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('fichaje-qr')}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-bold flex items-center gap-3 cursor-pointer transition-all ${
                  activeTab === 'fichaje-qr' ? 'bg-emerald-600 text-white shadow-md font-extrabold' : 'text-emerald-450 text-emerald-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <QrCode size={15} /> Fichar Jornada (QR) 📸
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('licencias')}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-bold flex items-center gap-3 cursor-pointer transition-all ${
                  activeTab === 'licencias' ? 'bg-sky-605 text-white shadow-md font-extrabold bg-sky-600' : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <CalendarMinus size={15} /> Declarar Licencias 📝
              </button>
            </>
          )}

          {/* ADMIN, SUPERVISOR, SEBASTIAN TABS */}
          {usuarioRol !== 'Trabajador' && (
            <>
              {/* SIL AI COPILOT TAB */}
              <button
                type="button"
                onClick={() => setActiveTab('sil-ai')}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-bold flex items-center gap-3 cursor-pointer transition-all duration-200 border border-sky-500/20 mb-1 ${
                  activeTab === 'sil-ai'
                    ? 'bg-gradient-to-r from-sky-600 to-sky-700 text-white shadow-lg shadow-sky-950/40 font-black'
                    : 'text-sky-300 bg-sky-950/30 hover:text-white hover:bg-sky-900/40'
                }`}
              >
                <Sparkles size={15} className="text-sky-400" /> SIL AI - Asistente IA 🧠✨
              </button>

              <button
                onClick={() => setActiveTab('dashboard')}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-3 cursor-pointer transition-colors ${
                  activeTab === 'dashboard' ? 'bg-sky-500 text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <BarChart4 size={15} /> Dashboard General
              </button>

              {/* CLIENTES: Todos los administrativos y encargados de stock lo ven */}
              <button
                onClick={() => setActiveTab('clientes')}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-3 cursor-pointer transition-colors ${
                  activeTab === 'clientes' ? 'bg-sky-500 text-white shadow-md font-bold' : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Building size={15} className="text-sky-400" /> Control de Clientes 🏢
              </button>

              {/* TRABAJADORES: Solo Admin o Supervisor */}
              {(usuarioRol === 'Administrador' || usuarioRol === 'Supervisor') && (
                <button
                  onClick={() => setActiveTab('trabajadores')}
                  className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-3 cursor-pointer transition-colors ${
                    activeTab === 'trabajadores' ? 'bg-sky-500 text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Users size={15} /> Personal de SIL
                </button>
              )}

              {/* REGISTRO DE CUENTAS: Solo Administrador */}
              {usuarioRol === 'Administrador' && (
                <button
                  onClick={() => setActiveTab('registro-usuarios')}
                  className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-3 cursor-pointer transition-colors ${
                    activeTab === 'registro-usuarios' ? 'bg-indigo-600 text-white shadow-md font-extrabold' : 'text-indigo-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <UserPlus size={15} className="text-indigo-400" /> Registro de Cuentas 🔑
                </button>
              )}

              {/* REEMPLAZOS: Admin, Supervisor o Sebastian */}
              <button
                onClick={() => setActiveTab('reemplazos')}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-3 cursor-pointer transition-colors ${
                  activeTab === 'reemplazos' ? 'bg-sky-500 text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Users size={15} className="text-amber-400" /> Logística de Reemplazos
              </button>

              {/* LICENCIAS: Todos tienen acceso (Trabajadores solicitan) */}
              <button
                onClick={() => setActiveTab('licencias')}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-3 cursor-pointer transition-colors ${
                  activeTab === 'licencias' ? 'bg-sky-500 text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <CalendarMinus size={15} /> Gestión de Licencias
              </button>

              {/* PLANILLA STOCK CLIENTES: Supervisor, Sebastian o Admin. */}
              <button
                onClick={() => setActiveTab('stock-planilla')}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-3 cursor-pointer transition-colors ${
                  activeTab === 'stock-planilla' ? 'bg-sky-500 text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Package size={15} className="text-emerald-400" /> Stock por Planilla Cliente
              </button>

              {/* FICHAJES CON QR: Auditoría */}
              <button
                onClick={() => setActiveTab('fichaje-qr')}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-3 cursor-pointer transition-colors text-slate-400 hover:text-white hover:bg-white/5 ${
                  activeTab === 'fichaje-qr' ? 'bg-sky-500 text-white shadow-md font-extrabold text-white bg-sky-505' : ''
                }`}
              >
                <QrCode size={15} /> Auditoría de Asistencia
              </button>

              {/* Solo Admin/Supervisor ven cronograma y reportes h/C */}
              {(usuarioRol === 'Administrador' || usuarioRol === 'Supervisor') && (
                <>
                  <span className="text-[10px] font-extrabold tracking-widest text-slate-500 block px-3 py-1 uppercase pt-4 hidden md:block select-none">
                    Notificación & Informes
                  </span>

                  <button
                    onClick={() => setActiveTab('notificar-cronograma')}
                    className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-3 cursor-pointer transition-colors ${
                      activeTab === 'notificar-cronograma' ? 'bg-sky-500 text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <MessageSquareCode size={15} /> Notificar Cronograma
                  </button>

                  <button
                    onClick={() => setActiveTab('reportes-cruce')}
                    className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-3 cursor-pointer transition-colors ${
                      activeTab === 'reportes-cruce' ? 'bg-sky-500 text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <ListChecks size={15} /> Cruce Contrato / Horas
                  </button>

                  <button
                    onClick={() => setActiveTab('placard-qr')}
                    className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-3 cursor-pointer transition-colors ${
                      activeTab === 'placard-qr' ? 'bg-sky-500 text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Building size={15} /> Generar QR de Local
                  </button>
                </>
              )}
            </>
          )}
        </nav>

        {/* CUERPO DE CONTENIDO ACTIVO */}
        <main className="flex-1 bg-[#07111f] p-6 overflow-hidden">
          
          {/* CONTROL DE FICHAJE RAPIDO QR POR LOCAL */}
          {localEscaneadoId && session && (
            <div className="mb-6 bg-slate-900 border-2 border-emerald-500/40 rounded-2xl p-5 shadow-2xl relative overflow-hidden animate-fadeIn select-none text-slate-100">
              <div className="absolute right-4 top-4">
                <button
                  type="button"
                  onClick={handleClearLocalEscaneado}
                  className="bg-slate-950 border border-white/10 hover:bg-slate-800 text-slate-400 hover:text-white text-xs font-bold py-1.5 px-3 rounded-lg transition-all cursor-pointer"
                >
                  Cerrar / Salir Fichaje QR ✕
                </button>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="bg-emerald-500/10 p-3 rounded-full text-emerald-400">
                  <QrCode size={24} className="animate-pulse" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-500/10">
                    Fichaje en Local por QR Detectado
                  </span>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">Link verificado · Local ID: {localEscaneadoId}</p>
                </div>
              </div>

              <div className="mt-4 bg-[#0a1421] border border-white/5 rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="space-y-1 w-full md:w-auto">
                  <span className="text-xs text-emerald-400 font-bold block text-emerald-400">📍 ESTABLECIMIENTO DE ASISTENCIA:</span>
                  <h3 className="text-lg font-bold text-white">
                    {clientes.find(c => c.id === localEscaneadoId)?.nombre || 'Establecimiento SIL'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Sede: {clientes.find(c => c.id === localEscaneadoId)?.direccion} ({clientes.find(c => c.id === localEscaneadoId)?.ciudad})
                  </p>
                  <p className="text-[11px] text-slate-500 font-medium">
                    Operador Conectado: <span className="text-white font-bold">{session.worker ? session.worker.nombre : `${session.rol} (Personal)`}</span>
                    {session.worker && ` · Legajo: ${session.worker.legajo}`}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5 w-full md:w-auto justify-end">
                  {(() => {
                    const operId = session.worker ? session.worker.id : 1;
                    
                    // Buscar si hay fichajes de hoy para este local e ID de operador
                    const fichajeHoy = fichajes.find(
                      f => f.fecha === HOY && 
                      f.clienteId === localEscaneadoId && 
                      f.trabajadorId === operId
                    );

                      const handleConfirmarIngreso = () => {
                        const hora = new Date().toTimeString().slice(0, 5);
                        let estado: 'Presente' | 'Tardanza' = 'Presente';
                        
                        if (session.worker) {
                          const hoyDiaSemana = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][new Date().getDay()];
                          const horarioEstandar = session.worker.horariosFijos?.find(h => h.diaSemana === hoyDiaSemana);
                          if (horarioEstandar) {
                            const [hEst, mEst] = horarioEstandar.entrada.split(':').map(Number);
                            const limitMinutos = hEst * 60 + mEst + 15;
                            const [hReal, mReal] = hora.split(':').map(Number);
                            const realMinutos = hReal * 60 + mReal;
                            if (realMinutos > limitMinutos) {
                              estado = 'Tardanza';
                            }
                          }
                        }

                        const nuevo: Fichaje = {
                          id: Date.now(),
                          trabajadorId: operId,
                          clienteId: localEscaneadoId,
                          fecha: HOY,
                          tipo: 'Rutinario',
                          entrada: hora,
                          estado: estado,
                          observaciones: `Ingreso validado mediante Portal de Enlace por código QR local comercial.`
                        };

                        setFichajes([nuevo, ...fichajes]);
                        handleAddFichaje(nuevo);
                        alert(`✅ INGRESO CORRECTO\nHora de Entrada: ${hora} hs\n¡Jornada de limpieza iniciada con éxito!`);
                      };

                      const handleConfirmarSalida = () => {
                        if (!fichajeHoy) return;
                        const hora = new Date().toTimeString().slice(0, 5);
                        
                        const nuevoFichaje = {
                          ...fichajeHoy,
                          salida: hora,
                          observaciones: (fichajeHoy.observaciones || '') + ` | Egreso certificado mediante escaneo de código QR local a las ${hora} hs.`
                        };

                        const updated = fichajes.map(f => {
                          if (f.id === fichajeHoy.id) {
                            return nuevoFichaje;
                          }
                          return f;
                        });

                        setFichajes(updated);
                        handleUpdateFichaje(nuevoFichaje);
                        alert(`✅ EGRESO CORRECTO\nHora de Salida: ${hora} hs\n¡Hasta pronto!`);
                      };

                    if (fichajeHoy && fichajeHoy.salida) {
                      return (
                        <div className="bg-emerald-950/40 text-emerald-400 font-bold text-xs p-3 px-4 rounded-xl border border-emerald-500/20 text-center md:text-right">
                          <span className="block">✓ FICHADA COMPLETA DE HOY REGISTRADA</span>
                          <span className="text-[10px] font-mono font-bold block text-slate-400 mt-1">Ingreso: {fichajeHoy.entrada} hs · Egreso: {fichajeHoy.salida} hs</span>
                        </div>
                      );
                    }

                    if (fichajeHoy && !fichajeHoy.salida) {
                      return (
                        <div className="flex items-center flex-wrap gap-2.5">
                          <div className="bg-emerald-950/25 border border-emerald-500/20 text-emerald-450 text-emerald-400 text-xs px-3.5 py-2.5 rounded-xl font-bold">
                            ⏱️ Ingreso previo hoy: {fichajeHoy.entrada} hs
                          </div>
                          <button
                            type="button"
                            onClick={handleConfirmarSalida}
                            className="bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs px-5 py-3 rounded-xl cursor-pointer transition-colors flex items-center gap-1 shadow-lg shadow-rose-950/20"
                          >
                            🚪 Marcar hora de RETIRO (Salida)
                          </button>
                        </div>
                      );
                    }

                    return (
                      <button
                        type="button"
                        onClick={handleConfirmarIngreso}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs px-5 py-3 rounded-xl cursor-pointer transition-colors flex items-center gap-1 shadow-lg shadow-emerald-950/20"
                      >
                        ⏱️ Marcar hora de INGRESO (Entrada)
                      </button>
                    );
                  })()}
                </div>
              </div>
            </div>
          )}

          {/* TRABAJADOR DETAIL ROUTE PERFIL */}
          {activeTab === 'mi-perfil' && session.worker && (
            <MiCronogramaTrabajador 
              worker={session.worker}
              clientes={clientes}
              onNavigate={(tab) => setActiveTab(tab)}
            />
          )}

          {/* TAB ACTIVA: SIL AI CHATGPT-LIKE COPILOT */}
          {activeTab === 'sil-ai' && usuarioRol !== 'Trabajador' && (
            <SilAiTab 
              clientes={clientes}
              trabajadores={trabajadores}
              stockItems={stockItems}
              licencias={licencias}
              fichajes={fichajes}
              reemplazos={reemplazos}
              usuarioRol={usuarioRol}
            />
          )}

          {/* TAB ACTIVA 1: DASHBOARD GENERAL */}
          {activeTab === 'dashboard' && usuarioRol !== 'Trabajador' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-sky-400">Resumen y Tablero General</span>
                  <h2 className="text-2xl font-bold text-white mt-1">Panel de Control: SIL Operaciones</h2>
                  <p className="text-sm text-slate-400">Sección analítica rápida del estado unificado de personal, suplencias y advertencias de depósitos.</p>
                </div>
              </div>

              {/* GRILLA DE METRICAS PRINCIPALES */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-[#0f1c2e] p-5 rounded-2xl border border-white/5 transition-all hover:border-white/10 flex items-center gap-4">
                  <div className="bg-sky-500/10 p-3 rounded-xl text-sky-400">
                    <Users size={22} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-white leading-tight">{totalTrabajadoresActivos}</h3>
                    <p className="text-[11px] text-slate-400 uppercase font-semibold">Operativos Activos</p>
                  </div>
                </div>

                <div className="bg-[#0f1c2e] p-5 rounded-2xl border border-white/5 transition-all hover:border-white/10 flex items-center gap-4">
                  <div className="bg-emerald-500/10 p-3 rounded-xl text-emerald-400">
                    <Clock size={22} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-white leading-tight">{totalPresentesHoy}</h3>
                    <p className="text-[11px] text-slate-400 uppercase font-semibold">Fichados Hoy</p>
                  </div>
                </div>

                <div className={`p-5 rounded-2xl border transition-all hover:border-white/10 flex items-center gap-4 ${
                  stockCriticoCount > 0 ? 'bg-red-500/5 border-red-500/20' : 'bg-[#0f1c2e] border-white/5'
                }`}>
                  <div className={`p-3 rounded-xl ${stockCriticoCount > 0 ? 'bg-red-500/15 text-red-400' : 'bg-emerald-550/15 text-emerald-400 bg-white/5'}`}>
                    <Package size={22} />
                  </div>
                  <div>
                    <h3 className={`text-2xl font-black leading-tight ${stockCriticoCount > 0 ? 'text-red-400' : 'text-slate-350'}`}>{stockCriticoCount}</h3>
                    <p className="text-[11px] text-slate-400 uppercase font-semibold">Stocks de Clientes Bajos</p>
                  </div>
                </div>

                <div className="bg-[#0f1c2e] p-5 rounded-2xl border border-white/5 transition-all hover:border-white/10 flex items-center gap-4">
                  <div className="bg-purple-500/10 p-3 rounded-xl text-purple-400">
                    <Building size={22} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-white leading-tight">{totalClientesValores}</h3>
                    <p className="text-[11px] text-slate-400 uppercase font-semibold">Locales Clientes SIL</p>
                  </div>
                </div>
              </div>

              {/* GRILLA SECUNDARIA: TABLA HOY VS ALERTA STOCK */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Tabla de Asistencias del Día (Cruce QR) */}
                <div className="lg:col-span-8 bg-[#0f1c2e] border border-white/5 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                      <Clock size={16} className="text-sky-400" /> Fichadas de Control ID de Hoy
                    </h4>
                    <span className="text-[10px] bg-sky-950 text-sky-400 px-2 py-0.5 rounded font-bold font-mono">{HOY}</span>
                  </div>

                  <div className="divide-y divide-white/5 max-h-[300px] overflow-y-auto pr-1">
                    {fichajes.filter(f => f.fecha === HOY).map((f) => {
                      const worker = trabajadores.find(t => t.id === f.trabajadorId);
                      const client = clientes.find(c => c.id === f.clienteId);
                      return (
                        <div key={f.id} className="py-3 flex items-center justify-between text-xs transition-colors hover:bg-white/[0.01]">
                          <div className="space-y-1">
                            <strong className="text-white text-xs block">{worker ? worker.nombre : 'Operador'}</strong>
                            <span className="text-[10px] text-slate-400 uppercase tracking-wide">
                              En {client ? client.nombre : 'Local'} • Sector: {worker?.lugaresTrabajoFijos[0]?.nombre || 'Sede principal'}
                            </span>
                          </div>

                          <div className="text-right flex items-center gap-6">
                            <div>
                              <span className="text-[10px] text-slate-505 block">Horario Entrada / Salida</span>
                              <span className="font-mono text-xs font-bold text-sky-305">
                                {f.entrada} hs {f.salida ? ` - ${f.salida} hs` : '(En curso)'}
                              </span>
                            </div>

                            <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded ${
                              f.estado === 'Presente' || f.estado === 'Reemplazo' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-500'
                            }`}>
                              {f.estado}
                            </span>
                          </div>
                        </div>
                      );
                    })}

                    {fichajes.filter(f => f.fecha === HOY).length === 0 && (
                      <div className="py-8 text-center text-slate-500 italic text-xs">
                        No hay ingresos registrados para el día de hoy por QR comercial.
                      </div>
                    )}
                  </div>
                </div>

                {/* Alertas de Stock Crítico */}
                <div className="lg:col-span-4 bg-[#0f1c2e] border border-white/5 rounded-2xl p-5 space-y-4">
                  <div className="border-b border-white/10 pb-3">
                    <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                      <Package size={16} className="text-[#ff6b7a]" /> Stock Crítico por Cliente
                    </h4>
                  </div>

                  <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                    {stockItems.filter(s => s.stockActual <= s.stockEstipuladoPromedio * 0.5).map((critical) => {
                      const clientObj = clientes.find(c => c.id === critical.clienteId);
                      return (
                        <div key={critical.id} className="bg-rose-500/5 p-3 rounded-lg border border-rose-500/10 space-y-1">
                          <div className="flex justify-between items-center text-xs">
                            <strong className="text-rose-400 leading-normal">{critical.nombre}</strong>
                            <span className="font-mono font-bold text-rose-400">{critical.stockActual}/{critical.stockEstipuladoPromedio}</span>
                          </div>
                          <div className="text-[10px] text-slate-400 uppercase font-medium flex items-center justify-between">
                            <span>Sede: {clientObj ? clientObj.nombre : 'AFIP'}</span>
                            <span className="bg-red-400/10 px-1.5 rounded">{critical.unidad}</span>
                          </div>
                        </div>
                      );
                    })}

                    {stockItems.filter(s => s.stockActual <= s.stockEstipuladoPromedio * 0.5).length === 0 && (
                      <div className="py-8 text-[#57d68d] text-center text-xs italic font-bold">
                        ✓ Todos los stock por planilla de clientes en orden.
                      </div>
                    )}
                  </div>
                </div>

                {/* Alta rápida de tareas directivas */}
                <div className="lg:col-span-12 bg-[#0c1a2b] border border-white/5 p-5 rounded-2xl">
                  <div className="border-b border-white/5 pb-2.5 mb-4">
                    <h3 className="text-xs font-extrabold text-sky-400 uppercase tracking-widest block">Alta Rápida de Directivas Operativas</h3>
                  </div>

                  <form onSubmit={handleCrearTareaMin} className="grid grid-cols-1 md:grid-cols-4 gap-3.5 items-end">
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-300 font-semibold uppercase">Instrucción / Tarea rápida</label>
                      <input
                        type="text"
                        required
                        value={nuevaTareaTitulo}
                        onChange={(e) => setNuevaTareaTitulo(e.target.value)}
                        className="w-full bg-[#07111f] border border-white/10 rounded px-2.5 py-1.5 text-xs text-white"
                        placeholder="Ej: Desinfectar área de quirófanos"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-300 font-semibold uppercase">Establecimiento comercial</label>
                      <select
                        value={nuevaTareaCliente}
                        onChange={(e) => setNuevaTareaCliente(e.target.value)}
                        className="w-full bg-[#07111f] border border-white/10 rounded px-2.5 py-1.5 text-xs text-white"
                      >
                        {clientes.map(c => (
                          <option key={c.id} value={c.nombre}>{c.nombre}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-300 font-semibold uppercase">Operador Responsable</label>
                      <select
                        value={nuevaTareaResp}
                        onChange={(e) => setNuevaTareaResp(e.target.value)}
                        className="w-full bg-[#07111f] border border-white/10 rounded px-2.5 py-1.5 text-xs text-white"
                      >
                        {trabajadores.map(t => (
                          <option key={t.id} value={t.nombre}>{t.nombre}</option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-sky-600 hover:bg-sky-500 text-white font-bold py-1.5 text-xs rounded cursor-pointer transition-colors"
                    >
                      + Despachar Directiva
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* TAB ACTIVA 2: PERSONAL TRABAJADORES */}
          {activeTab === 'trabajadores' && (usuarioRol === 'Administrador' || usuarioRol === 'Supervisor') && (
            <TrabajadoresTab 
              trabajadores={trabajadores}
              clientes={clientes}
              onAddTrabajador={handleAddTrabajador}
              onUpdateTrabajador={handleUpdateTrabajador}
              onDeleteTrabajador={handleDeleteTrabajador}
              readonly={usuarioRol === 'Supervisor'} // Solo supervisor es de lectura
            />
          )}

          {/* TAB ACTIVA 2.2: REGISTRO DE CUENTAS / USUARIOS */}
          {activeTab === 'registro-usuarios' && usuarioRol === 'Administrador' && (
            <RegistroUsuariosTab trabajadores={trabajadores} />
          )}

          {/* TAB ACTIVA 2.5: CONTROL DE CLIENTES VINCULADO AL STOCK */}
          {activeTab === 'clientes' && usuarioRol !== 'Trabajador' && (
            <ClientesTab 
              clientes={clientes}
              stockItems={stockItems}
              onAddCliente={handleAddCliente}
              onUpdateCliente={handleUpdateCliente}
              onDeleteCliente={handleDeleteCliente}
              onUpdateStockItems={handleUpdateStock}
              usuarioRol={usuarioRol}
            />
          )}

          {/* TAB ACTIVA 3: REEMPLAZOS */}
          {activeTab === 'reemplazos' && usuarioRol !== 'Trabajador' && (
            <ReemplazosTab 
              reemplazos={reemplazos}
              trabajadores={trabajadores}
              clientes={clientes}
              onAddReemplazo={handleAddReemplazo}
              onUpdateReemplazo={handleUpdateReemplazo}
              readonly={usuarioRol === 'Supervisor'}
            />
          )}

          {/* TAB ACTIVA 4: LICENCIAS */}
          {activeTab === 'licencias' && (
            <LicenciasTab 
              licencias={licencias}
              trabajadores={trabajadores}
              onAddLicencia={handleAddLicencia}
              onUpdateLicencia={handleUpdateLicencia}
              readonly={usuarioRol === 'Trabajador'} // El trabajador no puede aprobar autolicencias
            />
          )}

          {/* TAB ACTIVA 5: STOCK PLANILLA TRABAJADOR */}
          {activeTab === 'stock-planilla' && usuarioRol !== 'Trabajador' && (
            <StockTab 
              stockItems={stockItems}
              clientes={clientes}
              usuarioRol={usuarioRol}
              onUpdateStock={handleUpdateStock}
              onAddStockItem={handleAddStockItem}
            />
          )}

          {/* TAB ACTIVA 6: SIMULADOR DE INGRESO CON QR CODES */}
          {activeTab === 'fichaje-qr' && (
            <FichajesTab 
              fichajes={fichajes}
              trabajadores={trabajadores}
              clientes={clientes}
              usuarioRol={usuarioRol}
              selectedTrabajadorId={selectedTrabajadorId}
              onAddFichaje={handleAddFichaje}
              onUpdateFichaje={handleUpdateFichaje}
            />
          )}

          {/* TAB ACTIVA 7: NOTIFICAR CRONOGRAMA POR WSP */}
          {activeTab === 'notificar-cronograma' && (usuarioRol === 'Administrador' || usuarioRol === 'Supervisor') && (
            <CronogramaWsp 
              trabajadores={trabajadores}
              clientes={clientes}
            />
          )}

          {/* TAB ACTIVA 8: CRUCE CONTRATO HORAS REPORTES */}
          {activeTab === 'reportes-cruce' && (usuarioRol === 'Administrador' || usuarioRol === 'Supervisor') && (
            <ReportesTab 
              clientes={clientes}
              fichajes={fichajes}
              trabajadores={trabajadores}
            />
          )}

          {/* TAB ACTIVA 9: GENERADOR QR PLACARDS */}
          {activeTab === 'placard-qr' && (usuarioRol === 'Administrador' || usuarioRol === 'Supervisor') && (
            <QRGeneratorTab 
              clientes={clientes}
            />
          )}
        </main>
      </div>

      {/* FOOTER INFORMACIÓN */}
      <footer className="bg-[#09101c] border-t border-white/5 py-4 px-6 text-center text-xs text-slate-500 select-none">
        <p>© 2026 Servicio Integral de Limpieza SIL CRM Administrativo. Todos los derechos reservados. Desarrollado de acuerdo a directivas.</p>
      </footer>
    </div>
  );
}
