import React, { useState } from 'react';
import { RolUsuario, Trabajador, Cliente } from '../types';
import { INITIAL_TRABAJADORES, INITIAL_CLIENTES } from '../data/mockData';
import { 
  Lock, 
  User, 
  ShieldAlert, 
  KeyRound, 
  ArrowRight, 
  Eye, 
  EyeOff, 
  Sparkles, 
  Building, 
  Briefcase, 
  QrCode,
  UserPlus,
  ArrowLeft,
  Mail,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';
import { motion } from 'motion/react';
import { auth, db } from '../lib/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword 
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';

interface LoginProps {
  trabajadores: Trabajador[];
  clientes: Cliente[];
  localEscaneadoId: number | null;
  onLoginSuccess: (rol: RolUsuario, workerSelected: Trabajador | null) => void;
  onClearLocalEscaneado?: () => void;
}

export function Login({ trabajadores: passedTrabajadores, clientes: passedClientes, localEscaneadoId, onLoginSuccess, onClearLocalEscaneado }: LoginProps) {
  const trabajadores = passedTrabajadores && passedTrabajadores.length > 0 ? passedTrabajadores : INITIAL_TRABAJADORES;
  const clientes = passedClientes && passedClientes.length > 0 ? passedClientes : INITIAL_CLIENTES;

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [activeTab, setActiveTab] = useState<'admin' | 'operario'>(localEscaneadoId ? 'operario' : 'admin');
  
  // Forced tab for scanned QR codes
  React.useEffect(() => {
    if (localEscaneadoId) {
      setActiveTab('operario');
    }
  }, [localEscaneadoId]);
  
  // Login States
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Worker tab states
  const [selectedWorkerId, setSelectedWorkerId] = useState<string>('');
  const [legajoInput, setLegajoInput] = useState('');
  const [operarioPassword, setOperarioPassword] = useState('');
  const [showOperarioPassword, setShowOperarioPassword] = useState(false);

  // Registration States
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState<RolUsuario>('Administrador');
  const [regLegajo, setRegLegajo] = useState('');

  // Auto-handles signing in with real Firebase account
  const authenticateWithFirebase = async (email: string, pass: string, defaultRole?: RolUsuario, defaultName?: string) => {
    setIsLoading(true);
    setErrorMsg('');
    const formattedEmail = email.includes('@') ? email : `${email}@sil.com`;
    const isDemoAccount = 
      (formattedEmail === 'admin@sil.com' && pass === 'admin123') ||
      (formattedEmail === 'supervisor@sil.com' && pass === 'super123') ||
      (formattedEmail === 'sebastian@sil.com' && pass === 'seb123');
    
    try {
      let userCredential;
      try {
        userCredential = await signInWithEmailAndPassword(auth, formattedEmail, pass);
      } catch (signInErr: any) {
        // Only allow auto-creation on demand for the official built-in demo credentials during initialization
        if (isDemoAccount && (signInErr.code === 'auth/user-not-found' || signInErr.code === 'auth/invalid-credential')) {
          userCredential = await createUserWithEmailAndPassword(auth, formattedEmail, pass);
          const uid = userCredential.user.uid;
          const finalRole = defaultRole || 'Administrador';
          const finalName = defaultName || email.charAt(0).toUpperCase() + email.slice(1);
          
          await setDoc(doc(db, 'usuarios', uid), {
            uid,
            email: formattedEmail,
            nombre: finalName,
            rol: finalRole,
            legajo: finalRole === 'Trabajador' ? email.toUpperCase() : '',
            createdAt: new Date().toISOString()
          });
        } else {
          // Precise user-facing error message in Spanish
          if (signInErr.code === 'auth/user-not-found' || signInErr.code === 'auth/invalid-credential' || signInErr.code === 'auth/wrong-password') {
            throw new Error('Credenciales incorrectas o el usuario no existe en el sistema. El Administrador de SIL debe dar de alta la cuenta.');
          } else {
            throw signInErr;
          }
        }
      }

      const uid = userCredential.user.uid;
      // Get role from Firestore
      const userDoc = await getDoc(doc(db, 'usuarios', uid));
      if (userDoc.exists()) {
        const userData = userDoc.data();
        const role = userData.rol as RolUsuario;
        const legajo = userData.legajo || '';
        
        let worker: Trabajador | null = null;
        if (role === 'Trabajador' && legajo) {
          worker = trabajadores.find(t => t.legajo.toUpperCase() === legajo.toUpperCase()) || null;
        }
        onLoginSuccess(role, worker);
      } else {
        // Account exists in Auth but is not registered in the 'usuarios' collection
        throw new Error('El perfil de seguridad para esta cuenta no está activo. Solicite al Administrador de SIL asignar su rol.');
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Error de conexión con el servidor de autenticación Firebase.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const u = usuario.trim().toLowerCase();
    const p = password;

    if (!u || !p) {
      setErrorMsg('Por favor complete todos los datos de acceso.');
      return;
    }

    // Default DEMO configurations automatically synced to real Firebase
    if (u === 'admin' && p === 'admin123') {
      await authenticateWithFirebase('admin@sil.com', 'admin123', 'Administrador', 'Administrador Principal');
    } else if (u === 'supervisor' && p === 'super123') {
      await authenticateWithFirebase('supervisor@sil.com', 'super123', 'Supervisor', 'Supervisor General');
    } else if (u === 'sebastian' && p === 'seb123') {
      await authenticateWithFirebase('sebastian@sil.com', 'seb123', 'Sebastian', 'Sebastián Stock');
    } else {
      // Normal Email authentication supporting registration
      await authenticateWithFirebase(u, p);
    }
  };

  const handleOperarioSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const formattedLegajo = legajoInput.trim().toUpperCase();
    const formattedPassword = operarioPassword.trim();

    if (!formattedLegajo) {
      setErrorMsg('Por favor ingrese su legajo laboral (Usuario).');
      return;
    }

    if (!formattedPassword) {
      setErrorMsg('Por favor ingrese su contraseña de seguridad.');
      return;
    }

    const workerFound = trabajadores.find(t => t.legajo.toUpperCase() === formattedLegajo);
    if (!workerFound) {
      setErrorMsg(`No se encontró ningún operario de SIL con el legajo/usuario "${formattedLegajo}".`);
      return;
    }

    // Connect to real Firebase Auth using legajo-based emails
    const workerEmail = `${formattedLegajo.toLowerCase()}@sil.com`;
    await authenticateWithFirebase(workerEmail, formattedPassword, 'Trabajador', workerFound.nombre);
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const name = regName.trim();
    const email = regEmail.trim();
    const pass = regPassword;
    const role = regRole;
    const legajo = regLegajo.trim().toUpperCase();

    if (!name || !email || !pass) {
      setErrorMsg('Complete todos los campos del registro.');
      return;
    }

    if (pass.length < 6) {
      setErrorMsg('La contraseña debe tener un mínimo de 6 caracteres.');
      return;
    }

    if (role === 'Trabajador' && !legajo) {
      setErrorMsg('Para el tipo Trabajador es obligatorio indicar su Legajo.');
      return;
    }

    setIsLoading(true);
    try {
      // Register Auth user
      const userCred = await createUserWithEmailAndPassword(auth, email, pass);
      const uid = userCred.user.uid;

      // Register profile details in Firestore's usuarios/{uid}
      await setDoc(doc(db, 'usuarios', uid), {
        uid,
        email,
        nombre: name,
        rol: role,
        legajo: role === 'Trabajador' ? legajo : '',
        createdAt: new Date().toISOString()
      });

      // Retrieve associated worker if it exists
      let worker: Trabajador | null = null;
      if (role === 'Trabajador' && legajo) {
        worker = trabajadores.find(t => t.legajo.toUpperCase() === legajo) || null;
      }

      onLoginSuccess(role, worker);
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/email-already-in-use') {
        setErrorMsg('El correo electrónico ya se encuentra registrado.');
      } else {
        setErrorMsg(err.message || 'No se pudo completar el registro del usuario.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Prefills for fast testing
  const handleDemoPrefill = (role: 'admin' | 'super' | 'seb') => {
    setActiveTab('admin');
    if (role === 'admin') {
      setUsuario('admin');
      setPassword('admin123');
    } else if (role === 'super') {
      setUsuario('supervisor');
      setPassword('super123');
    } else if (role === 'seb') {
      setUsuario('sebastian');
      setPassword('seb123');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#07111f] p-4 relative overflow-hidden select-none">
      {/* Background elements decoration */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-sky-500/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[450px] h-[450px] bg-emerald-500/5 rounded-full blur-[100px]" />

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="w-full max-w-md bg-[#0c1a2b] border border-white/5 rounded-2xl shadow-xl p-8 relative z-10 space-y-6"
      >
        {/* LOGO AND BRANDING */}
        <div className="text-center space-y-2">
          <div className="inline-flex bg-sky-600 p-3 rounded-2xl text-white shadow-lg mb-2">
            <Building size={28} className="stroke-[2.5]" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight uppercase leading-none">Portal SIL</h1>
            <span className="text-[10px] uppercase font-bold tracking-widest text-sky-400 block mt-1">
              Servicio Integral de Limpieza · Sistema Unificado
            </span>
          </div>
        </div>

        {/* SCANNED LOCAL BANNER */}
        {(() => {
          const localScan = localEscaneadoId ? clientes.find(c => c.id === localEscaneadoId) : null;
          if (!localScan) return null;
          return (
            <div className="bg-emerald-500/10 border-2 border-emerald-500/30 rounded-xl p-4 space-y-1.5 text-xs animate-fadeIn text-slate-100">
              <div className="flex items-center justify-between text-emerald-400 font-extrabold uppercase tracking-wide text-[9px]">
                <span className="flex items-center gap-1.5">
                  <QrCode size={12} className="animate-pulse" /> ESCANEO QR DE LOCAL COMERCIAL
                </span>
                {onClearLocalEscaneado && (
                  <button
                    type="button"
                    onClick={onClearLocalEscaneado}
                    className="text-slate-400 hover:text-white bg-slate-900 border border-white/10 px-1.5 py-0.5 rounded text-[8px] transition-colors font-bold cursor-pointer"
                    title="Ignorar escaneo"
                  >
                    Ignorar ✕
                  </button>
                )}
              </div>
              <p className="text-white font-black text-sm">{localScan.nombre}</p>
              <p className="text-slate-350 text-[10px]">📍 {localScan.direccion} ({localScan.ciudad})</p>
              <div className="bg-[#07111f] p-1.5 px-2.5 rounded border border-white/5 text-[10px] text-emerald-300 font-bold mt-1">
                ⏱️ Inicie sesión con su legajo para registrar Entrada / Salida en este local.
              </div>
            </div>
          );
        })()}

        {/* ERROR MESSAGES */}
        {errorMsg && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-xs text-red-400 flex items-start gap-2"
          >
            <ShieldAlert size={16} className="shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </motion.div>
        )}

        {/* MODE: LOGIN VIEW */}
        {mode === 'login' ? (
          <>
            {/* SELECTOR DE PERFILES / TABS */}
            {!localEscaneadoId ? (
              <div className="flex bg-[#07111f] p-1 rounded-xl border border-white/5">
                <button
                  type="button"
                  onClick={() => { setActiveTab('admin'); setErrorMsg(''); }}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    activeTab === 'admin' 
                      ? 'bg-sky-600 text-white shadow-md font-extrabold' 
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <KeyRound size={14} /> Administrativo/Sede
                </button>
                <button
                  type="button"
                  onClick={() => { setActiveTab('operario'); setErrorMsg(''); }}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    activeTab === 'operario' 
                      ? 'bg-sky-600 text-white shadow-md font-extrabold' 
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Briefcase size={14} /> Operarios / Coches
                </button>
              </div>
            ) : (
              <div className="text-center py-2 bg-sky-950/20 border border-sky-500/10 rounded-xl">
                <p className="text-xs text-sky-450 font-extrabold flex items-center justify-center gap-1.5 uppercase tracking-wide text-sky-400">
                  <Briefcase size={13} /> Autenticación de Operario SIL
                </p>
              </div>
            )}

            {/* PORTAL ADMINISTRATIVO / EMAIL FORM */}
            {activeTab === 'admin' && (
              <form onSubmit={handleAdminSubmit} className="space-y-4 animate-fadeIn">
                <div className="space-y-1">
                  <label className="text-[10px] text-sky-200 font-bold uppercase tracking-wider block">Usuario/E-mail</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                      <User size={15} />
                    </span>
                    <input
                      type="text"
                      required
                      value={usuario}
                      disabled={isLoading}
                      onChange={(e) => setUsuario(e.target.value)}
                      className="w-full bg-[#07111f] border border-white/15 focus:border-sky-500 rounded-lg py-2.5 pl-9 pr-3 text-xs text-white outline-none font-medium transition-all"
                      placeholder="Ej: admin, email@dominio.com"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-sky-200 font-bold uppercase tracking-wider block">Contraseña</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                      <Lock size={15} />
                    </span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      disabled={isLoading}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-[#07111f] border border-white/15 focus:border-sky-500 rounded-lg py-2.5 pl-9 pr-10 text-xs text-white outline-none font-medium transition-all"
                      placeholder="••••••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500 hover:text-white"
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-sky-600 hover:bg-sky-500 text-white font-bold py-3 px-4 rounded-lg text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-lg shadow-sky-950/40"
                >
                  {isLoading ? (
                    <RefreshCw size={14} className="animate-spin" />
                  ) : (
                    <>Iniciar Sesión <ArrowRight size={14} /></>
                  )}
                </button>
              </form>
            )}

            {/* REPORTE OPERARIOS FORM */}
            {activeTab === 'operario' && (
              <form onSubmit={handleOperarioSubmit} className="space-y-4 animate-fadeIn">
                <div className="space-y-1">
                  <label className="text-[10px] text-sky-200 font-bold uppercase tracking-wider block">
                    Seleccionar mi Nombre (Ayuda)
                  </label>
                  <select
                    value={selectedWorkerId}
                    disabled={isLoading}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedWorkerId(val);
                      if (val) {
                        const found = trabajadores.find(t => t.id === Number(val));
                        if (found) {
                          setLegajoInput(found.legajo);
                          setOperarioPassword('sil123');
                        }
                      } else {
                        setLegajoInput('');
                        setOperarioPassword('');
                      }
                    }}
                    className="w-full bg-[#07111f] border border-white/15 focus:border-sky-500 rounded-lg py-2.5 px-2.5 text-xs text-white outline-none font-semibold transition-all cursor-pointer"
                  >
                    <option value="">-- Buscar mi Nombre --</option>
                    {trabajadores.map(t => (
                      <option key={t.id} value={t.id}>
                        {t.nombre} (Legajo: {t.legajo} - {t.ciudad})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="relative flex py-1 items-center">
                  <div className="flex-grow border-t border-white/5"></div>
                  <span className="flex-shrink mx-3 text-[9px] uppercase font-bold text-slate-500 tracking-wider">Credenciales Requeridas</span>
                  <div className="flex-grow border-t border-white/5"></div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-sky-200 font-bold uppercase tracking-wider block">
                    Legajo Laboral
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                      <User size={15} />
                    </span>
                    <input
                      type="text"
                      required
                      value={legajoInput}
                      disabled={isLoading}
                      onChange={(e) => {
                        setLegajoInput(e.target.value);
                        setSelectedWorkerId('');
                      }}
                      className="w-full bg-[#07111f] border border-white/15 focus:border-sky-500 rounded-lg py-2.5 pl-9 pr-3 text-xs text-white outline-none font-semibold transition-all"
                      placeholder="Ej. L-012, L-013, L-014"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-sky-200 font-bold uppercase tracking-wider block">
                    Contraseña de Seguridad
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                      <Lock size={15} />
                    </span>
                    <input
                      type={showOperarioPassword ? 'text' : 'password'}
                      required
                      value={operarioPassword}
                      disabled={isLoading}
                      onChange={(e) => setOperarioPassword(e.target.value)}
                      className="w-full bg-[#07111f] border border-white/15 focus:border-sky-500 rounded-lg py-2.5 pl-9 pr-10 text-xs text-white outline-none font-semibold transition-all"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowOperarioPassword(!showOperarioPassword)}
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500 hover:text-white"
                    >
                      {showOperarioPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                  <p className="text-[9px] text-slate-400 leading-relaxed pt-0.5">
                    💡 Contraseña de sistema para operarios: <strong className="text-sky-300">sil123</strong> o <strong className="text-sky-300">su legajo</strong>
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold py-3 px-4 rounded-lg text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-lg shadow-emerald-950/40"
                >
                  {isLoading ? (
                    <RefreshCw size={14} className="animate-spin" />
                  ) : (
                    <>Acceder al Cronograma <Sparkles size={13} className="text-yellow-350 text-yellow-300" /></>
                  )}
                </button>
              </form>
            )}

            {/* DEMO ACCESOS INTEGRADO DIRECTO */}
            {!localEscaneadoId && (
              <div className="bg-[#07111f] p-4 rounded-xl border border-white/5 space-y-2">
                <span className="text-[9px] text-slate-400 font-extrabold block uppercase tracking-widest text-center">
                  🔒 Accesos de Desarrollo (Auto-creación y login Firebase)
                </span>
                <div className="grid grid-cols-3 gap-1.5 pt-1">
                  <button
                    onClick={() => handleDemoPrefill('admin')}
                    className="py-1 px-2 bg-slate-800 hover:bg-slate-700 rounded text-[10px] font-bold text-sky-400 cursor-pointer"
                  >
                    Admin
                  </button>
                  <button
                    onClick={() => handleDemoPrefill('super')}
                    className="py-1 px-2 bg-slate-800 hover:bg-slate-700 rounded text-[10px] font-bold text-sky-400 cursor-pointer"
                  >
                    Supervisor
                  </button>
                  <button
                    onClick={() => handleDemoPrefill('seb')}
                    className="py-1 px-2 bg-slate-800 hover:bg-slate-700 rounded text-[10px] font-bold text-sky-400 cursor-pointer"
                  >
                    Sebastián
                  </button>
                </div>
                <div className="pt-1.5 flex justify-between text-[9px] text-slate-500">
                  <span>Admin: <strong>admin / admin123</strong></span>
                  <span>Super: <strong>supervisor / super123</strong></span>
                  <span>Seb: <strong>sebastian / seb123</strong></span>
                </div>
              </div>
            )}
          </>
        ) : (
          /* REGISTRATION VIEW */
          <form onSubmit={handleRegisterSubmit} className="space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => { setMode('login'); setErrorMsg(''); }}
                className="text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer font-bold"
              >
                <ArrowLeft size={13} /> Volver al Login
              </button>
              <span className="text-xs text-sky-400 font-extrabold uppercase tracking-wide flex items-center gap-1.5">
                <UserPlus size={14} /> Registrar Usuario
              </span>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-sky-200 font-bold uppercase tracking-wider block">Nombre Completo</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <User size={15} />
                </span>
                <input
                  type="text"
                  required
                  value={regName}
                  disabled={isLoading}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full bg-[#07111f] border border-white/15 focus:border-sky-500 rounded-lg py-2.5 pl-9 pr-3 text-xs text-white outline-none font-medium transition-all"
                  placeholder="Ej: Marcelo Alarcón"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-sky-200 font-bold uppercase tracking-wider block">Correo Electrónico (E-mail)</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <Mail size={15} />
                </span>
                <input
                  type="email"
                  required
                  value={regEmail}
                  disabled={isLoading}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full bg-[#07111f] border border-white/15 focus:border-sky-500 rounded-lg py-2.5 pl-9 pr-3 text-xs text-white outline-none font-medium transition-all"
                  placeholder="nombre@gmail.com"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-sky-200 font-bold uppercase tracking-wider block">Clave de Seguridad (Min 6)</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <Lock size={15} />
                </span>
                <input
                  type="password"
                  required
                  value={regPassword}
                  disabled={isLoading}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className="w-full bg-[#07111f] border border-white/15 focus:border-sky-500 rounded-lg py-2.5 pl-9 pr-3 text-xs text-white outline-none font-medium transition-all"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-sky-200 font-bold uppercase tracking-wider block">Nivel de Acceso (Usuario)</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <ShieldCheck size={15} />
                </span>
                <select
                  value={regRole}
                  disabled={isLoading}
                  onChange={(e) => setRegRole(e.target.value as RolUsuario)}
                  className="w-full bg-[#07111f] border border-white/15 focus:border-sky-500 rounded-lg py-2.5 pl-9 pr-3 text-xs text-white outline-none font-bold transition-all cursor-pointer"
                >
                  <option value="Administrador">Administrador - Acceso Total</option>
                  <option value="Supervisor">Supervisor - Coordinación general</option>
                  <option value="Sebastian">Sebastián - Control Insumo/Stocks</option>
                  <option value="Trabajador">Trabajador - Operario Limpieza</option>
                </select>
              </div>
            </div>

            {regRole === 'Trabajador' && (
              <div className="space-y-1 animate-fadeIn">
                <label className="text-[10px] text-sky-200 font-bold uppercase tracking-wider block">
                  Asociar con mi Legajo Laboral
                </label>
                <select
                  required
                  value={regLegajo}
                  disabled={isLoading}
                  onChange={(e) => setRegLegajo(e.target.value)}
                  className="w-full bg-[#07111f] border border-white/15 focus:border-sky-500 rounded-lg py-2.5 px-3 text-xs text-white outline-none font-semibold transition-all cursor-pointer"
                >
                  <option value="">-- Vincular con legajo en Nómina --</option>
                  {trabajadores.map(t => (
                    <option key={t.id} value={t.legajo}>
                      {t.nombre} (Legajo: {t.legajo})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#1e40af] hover:bg-sky-600 text-white font-extrabold py-3 px-4 rounded-lg text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-lg shadow-sky-950/40"
            >
              {isLoading ? (
                <RefreshCw size={14} className="animate-spin" />
              ) : (
                <>Completar Registro <ArrowRight size={14} /></>
              )}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
}
