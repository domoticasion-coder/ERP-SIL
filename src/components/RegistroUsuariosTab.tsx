import React, { useState, useEffect } from 'react';
import { RolUsuario, Trabajador } from '../types';
import { 
  UserPlus, 
  User, 
  Mail, 
  Lock, 
  Shield, 
  CreditCard, 
  Eye, 
  EyeOff, 
  Key, 
  Trash2, 
  RefreshCw, 
  CheckCircle, 
  AlertCircle,
  Search,
  ShieldCheck,
  Building,
  Bookmark
} from 'lucide-react';
import { getApps, initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { getFirestore, collection, doc, setDoc, deleteDoc, onSnapshot } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { db, auth } from '../lib/firebase';

interface RegistroUsuariosTabProps {
  trabajadores: Trabajador[];
}

interface UsuarioProfile {
  uid: string;
  nombre: string;
  email: string;
  rol: RolUsuario;
  legajo?: string;
  createdAt?: string;
}

// Get the secondary firebase instance safely
const getSecondaryAuthAndDb = () => {
  const apps = getApps();
  let app = apps.find(a => a.name === 'secondary');
  if (!app) {
    app = initializeApp(firebaseConfig, 'secondary');
  }
  return {
    secondaryAuth: getAuth(app),
    secondaryDb: getFirestore(app, firebaseConfig.firestoreDatabaseId)
  };
};

export function RegistroUsuariosTab({ trabajadores }: RegistroUsuariosTabProps) {
  const [usersList, setUsersList] = useState<UsuarioProfile[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Form states
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('sil123'); // Standard default password
  const [showPassword, setShowPassword] = useState(false);
  const [rol, setRol] = useState<RolUsuario>('Trabajador');
  const [selectedTrabajadorId, setSelectedTrabajadorId] = useState<string>('');
  const [legajoManual, setLegajoManual] = useState('');

  // Status flags
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Load existing accounts from Firestore (Requires Supervisor or Admin privileges)
  useEffect(() => {
    setLoadingUsers(true);
    const unsub = onSnapshot(collection(db, 'usuarios'), (snapshot) => {
      const list: UsuarioProfile[] = [];
      snapshot.forEach(doc => {
        list.push(doc.data() as UsuarioProfile);
      });
      setUsersList(list);
      setLoadingUsers(false);
    }, (err) => {
      console.error("Error loaded users collection", err);
      setLoadingUsers(false);
    });

    return () => unsub();
  }, []);

  // Sync selected trabajador properties
  useEffect(() => {
    if (rol === 'Trabajador' && selectedTrabajadorId) {
      const tFound = trabajadores.find(t => t.id === Number(selectedTrabajadorId));
      if (tFound) {
        setNombre(tFound.nombre);
        // Default neat email
        setEmail(`${tFound.legajo.toLowerCase()}@sil.com`);
        setLegajoManual(tFound.legajo);
      }
    } else if (rol !== 'Trabajador') {
      setSelectedTrabajadorId('');
    }
  }, [rol, selectedTrabajadorId, trabajadores]);

  // Handle Generating a secure password
  const generateRandomPassword = () => {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@*()';
    let generated = '';
    for (let i = 0; i < 8; i++) {
      generated += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setPassword(generated);
  };

  // Perform Registration
  const handleRegisterAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    
    const finalName = nombre.trim();
    const finalEmail = email.trim();
    const finalPassword = password.trim();
    const finalLegajo = rol === 'Trabajador' ? legajoManual.trim().toUpperCase() : '';

    if (!finalName || !finalEmail || !finalPassword) {
      setErrorMsg('Por favor, complete los campos necesarios (Nombre, Email y Contraseña).');
      return;
    }

    if (finalPassword.length < 6) {
      setErrorMsg('La contraseña debe poseer al menos 6 caracteres.');
      return;
    }

    if (rol === 'Trabajador' && !finalLegajo) {
      setErrorMsg('Debe seleccionar o indicar el Legajo para cuentas de tipo Trabajador.');
      return;
    }

    setSubmitting(true);
    try {
      const { secondaryAuth, secondaryDb } = getSecondaryAuthAndDb();
      
      // 1. Create account in Firebase Auth using secondary Auth (Does not affect current session)
      const userCred = await createUserWithEmailAndPassword(secondaryAuth, finalEmail, finalPassword);
      const uid = userCred.user.uid;

      // 2. Persist the profile doc in Firestore (Authorized because UID matches secondary auth user)
      await setDoc(doc(secondaryDb, 'usuarios', uid), {
        uid,
        email: finalEmail,
        nombre: finalName,
        rol,
        legajo: finalLegajo,
        createdAt: new Date().toISOString()
      });

      // 3. Outstanding signout on secondary app so it doesn't hold data
      await signOut(secondaryAuth);

      // success reset!
      setSuccessMsg(`Cuenta de usuario creada con éxito para ${finalName} (${rol}). Legajo: ${finalLegajo || 'N/A'}`);
      setNombre('');
      setEmail('');
      setPassword('sil123');
      setRol('Trabajador');
      setSelectedTrabajadorId('');
      setLegajoManual('');
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/email-already-in-use') {
        setErrorMsg('Este correo electrónico ya está registrado en Firebase Auth.');
      } else {
        setErrorMsg(err.message || 'No se pudo crear la cuenta de usuario. Verifique la conexión.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Delete User database trace (auth is not easily deleted client side, but we delete the profile securely)
  const handleDeleteUserProfile = async (user: UsuarioProfile) => {
    if (confirm(`⚠ CONFIRMACIÓN: ¿Está seguro que desea eliminar el perfil del usuario "${user.nombre}" (${user.rol})?\n\nNota: Esto restringirá su acceso inmediato a las pestañas restringidas de la aplicación.`)) {
      try {
        await deleteDoc(doc(db, 'usuarios', user.uid));
        alert("Perfil eliminado correctamente.");
      } catch (err: any) {
        alert("Error al eliminar el perfil: " + err.message);
      }
    }
  };

  // Filter existing usuarios list
  const filteredUsers = usersList.filter(u => {
    const term = searchQuery.toLowerCase();
    return (
      u.nombre.toLowerCase().includes(term) ||
      u.email.toLowerCase().includes(term) ||
      u.rol.toLowerCase().includes(term) ||
      (u.legajo && u.legajo.toLowerCase().includes(term))
    );
  });

  return (
    <div className="space-y-6">
      {/* HEADER SECTION */}
      <div className="bg-gradient-to-r from-[#0d1f38] to-[#07111f] border border-white/5 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl"></div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] bg-indigo-505 bg-indigo-900/40 text-indigo-300 font-extrabold uppercase px-2.5 py-1 rounded-full border border-indigo-500/20 inline-block">
              🔐 PANEL DE PRIVILEGIO ADMINISTRATIVO
            </span>
            <h1 className="text-xl md:text-2xl font-black text-white tracking-tight flex items-center gap-2">
              Registro Seguro de Cuentas y Roles 🔑
            </h1>
            <p className="text-xs text-slate-400 max-w-2xl">
              Como <strong>Administrador Principal</strong>, usted es el único habilitado para dar de alta cuentas oficiales de SIL, otorgando roles de Supervisor, Sebastian (Encargado de Stock) y Trabajadores en tiempo real.
            </p>
          </div>
          <div className="flex items-center gap-1.5 bg-[#050b14] px-4 py-2 rounded-xl border border-white/5 self-start md:self-auto select-none">
            <ShieldCheck className="text-emerald-400" size={16} />
            <span className="text-[10px] text-slate-405 text-emerald-400 font-extrabold uppercase tracking-widest">
              ADMIN-ONLY ACTIVE
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* REGISTER ACC FORM */}
        <div className="lg:col-span-5 bg-gradient-to-b from-[#0a1526] to-[#07111f] border border-white/5 rounded-2xl p-5 shadow-lg space-y-4">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider border-b border-white/5 pb-2.5 flex items-center gap-2">
            <UserPlus size={16} className="text-sky-405 text-sky-400" /> Crear Nueva Credencial
          </h2>

          <form onSubmit={handleRegisterAccount} className="space-y-4">
            {/* TIPO DE ROL */}
            <div className="space-y-1.5">
              <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                Rol del Sistema (Acceso de Seguridad)
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <Shield size={14} />
                </span>
                <select
                  value={rol}
                  onChange={(e) => {
                    setRol(e.target.value as RolUsuario);
                    setNombre('');
                    setEmail('');
                    setLegajoManual('');
                  }}
                  className="w-full bg-[#050c14] border border-white/10 rounded-lg py-2.5 pl-8 pr-3 text-xs text-white outline-none focus:border-indigo-500 transition-all font-semibold"
                >
                  <option value="Trabajador">Trabajador (Planilla, Fichajes, Licencias)</option>
                  <option value="Supervisor">Supervisor (Control Total, CRUD, Configuración)</option>
                  <option value="Sebastian">Sebastian (Asignado Gestión de Stock Onsite)</option>
                  <option value="Administrador">Administrador (Control Total &amp; Cuentas)</option>
                </select>
              </div>
            </div>

            {/* SI ES TRABAJADOR, DROPDOWN PARA VINCULARLO RAPIDO DIRECTO */}
            {rol === 'Trabajador' && (
              <div className="space-y-1.5 bg-slate-900/60 p-3 rounded-xl border border-white/5 space-y-2 animate-fadeIn">
                <label className="text-[10px] text-sky-300 font-bold uppercase tracking-wider block flex items-center justify-between">
                  <span>Vincular con Personal SIL</span>
                  <span className="text-[9px] text-slate-550 text-slate-400 normal-case italic">Recomendado</span>
                </label>
                <select
                  value={selectedTrabajadorId}
                  onChange={(e) => setSelectedTrabajadorId(e.target.value)}
                  className="w-full bg-[#050c14] border border-white/10 rounded-lg py-2 text-xs text-slate-100 outline-none focus:border-emerald-500 font-semibold"
                >
                  <option value="">-- Seleccionar Trabajador Existente --</option>
                  {trabajadores.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.nombre} (Legajo: {t.legajo} - {t.ciudad})
                    </option>
                  ))}
                </select>
                <p className="text-[9px] text-slate-400 leading-relaxed">
                  💡 Seleccionar un operariodetectable sincroniza automáticamente el nombre, legajo laboral, y le genera un correo corporativo sugerido.
                </p>
              </div>
            )}

            {/* NOMBRE COMPLETO */}
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                Nombre Completo
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <User size={14} />
                </span>
                <input
                  type="text"
                  required
                  placeholder="Ej. Juan Pérez"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className="w-full bg-[#050c14] border border-white/10 rounded-lg py-2 pl-8 pr-3 text-xs text-white outline-none focus:border-indigo-500 font-semibold"
                />
              </div>
            </div>

            {/* CORREO ELECTRONICO */}
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                Correo Electrónico (Para Inicio de Sesión)
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <Mail size={14} />
                </span>
                <input
                  type="email"
                  required
                  placeholder="ejemplo@sil.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#050c14] border border-white/10 rounded-lg py-2 pl-8 pr-3 text-xs text-white outline-none focus:border-indigo-500 font-semibold"
                />
              </div>
            </div>

            {/* LEGAJO (PARA TRABAJADORES MANUAL O SELECCIONADO) */}
            {rol === 'Trabajador' && (
              <div className="space-y-1 animate-fadeIn">
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                  Legajo Laboral Sincronizado
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                    <CreditCard size={14} />
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="Ej. L-014"
                    value={legajoManual}
                    onChange={(e) => setLegajoManual(e.target.value)}
                    className="w-full bg-[#050c14] border border-white/10 rounded-lg py-2 pl-8 pr-3 text-xs text-white outline-none focus:border-indigo-500 font-mono font-bold"
                  />
                </div>
              </div>
            )}

            {/* CONTRASEÑA */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[10px] text-slate-400 uppercase tracking-wider font-bold">
                <label>Contraseña</label>
                <button
                  type="button"
                  onClick={generateRandomPassword}
                  className="text-xs text-sky-400 hover:text-sky-300 hover:underline inline-flex items-center gap-0.5 normal-case cursor-pointer"
                >
                  <Key size={10} /> Auto-generar
                </button>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <Lock size={14} />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#050c14] border border-white/10 rounded-lg py-2 pl-8 pr-10 text-xs text-white outline-none focus:border-indigo-500 font-semibold"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-white"
                >
                  {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
              <p className="text-[9px] text-slate-500">Mínimo de 6 caracteres.</p>
            </div>

            {/* AVISOS DE STATUS */}
            {errorMsg && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 flex gap-2.5 text-xs text-red-305 text-red-400 animate-fadeIn">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <p className="leading-relaxed font-semibold">{errorMsg}</p>
              </div>
            )}

            {successMsg && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3 flex gap-2.5 text-xs text-emerald-405 text-emerald-400 animate-fadeIn">
                <CheckCircle size={16} className="shrink-0 mt-0.5" />
                <p className="leading-relaxed font-semibold">{successMsg}</p>
              </div>
            )}

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-850 text-white font-extrabold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg shadow-indigo-950/40"
            >
              {submitting ? (
                <>
                  <RefreshCw size={13} className="animate-spin" /> Registrando en Firebase...
                </>
              ) : (
                <>
                  <UserPlus size={14} /> Registrar Cuenta Oficial SIL
                </>
              )}
            </button>
          </form>
        </div>

        {/* LIST OF ACCOUNTS */}
        <div className="lg:col-span-7 bg-[#0a1526]/50 border border-white/5 rounded-2xl p-5 shadow-lg flex flex-col min-h-[480px]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-3.5">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Bookmark size={16} className="text-indigo-400" /> Cuentas Registradas ({usersList.length})
            </h2>
            {/* SEARCH */}
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-2 text-slate-500">
                <Search size={13} />
              </span>
              <input
                type="text"
                placeholder="Buscar por nombre, email, rol..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-[#050c14] border border-white/10 rounded-lg py-1 pl-7 pr-3 text-[11px] text-white outline-none w-full sm:w-56 focus:border-indigo-500 font-semibold"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto max-h-[400px] mt-3 space-y-2 pr-1">
            {loadingUsers ? (
              <div className="flex flex-col items-center justify-center py-16 gap-2 text-slate-400 select-none">
                <RefreshCw size={24} className="animate-spin text-indigo-400" />
                <span className="text-xs font-bold uppercase tracking-wider">Cargando base de datos de usuarios...</span>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-slate-500">
                <User size={30} className="stroke-1 mb-1" />
                <span className="text-xs font-medium">Ningún usuario coincide con la búsqueda.</span>
              </div>
            ) : (
              filteredUsers.map((user) => {
                const isThisMe = user.uid === auth.currentUser?.uid;
                
                return (
                  <div
                    key={user.uid}
                    className={`p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                      isThisMe 
                        ? 'bg-indigo-950/30 border-indigo-600/35 shadow-md shadow-indigo-950/20' 
                        : 'bg-slate-900/60 border-white/5 hover:border-white/15'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-extrabold text-white">{user.nombre}</span>
                        {isThisMe && (
                          <span className="text-[8px] bg-sky-502 bg-indigo-550 bg-indigo-600 text-white font-extrabold uppercase px-1.5 py-0.5 rounded tracking-widest leading-none">
                            Tú
                          </span>
                        )}
                        <span className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded tracking-wide leading-none ${
                          user.rol === 'Administrador' 
                            ? 'bg-rose-950/60 text-rose-300 border border-rose-500/20' 
                            : user.rol === 'Supervisor'
                            ? 'bg-amber-950/60 text-amber-300 border border-amber-500/30'
                            : user.rol === 'Sebastian'
                            ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/30'
                            : 'bg-sky-950/60 text-sky-300 border border-sky-500/30'
                        }`}>
                          {user.rol}
                        </span>
                      </div>
                      
                      <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-455 text-slate-400">
                        <span className="flex items-center gap-1">
                          <Mail size={11} className="text-slate-500" /> {user.email}
                        </span>
                        {user.legajo && (
                          <span className="flex items-center gap-1 font-mono font-bold text-sky-400">
                            ID/Legajo {user.legajo}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0">
                      {isThisMe ? (
                        <span className="text-[10px] text-indigo-400 italic font-bold select-none pr-2">Sesión Activa</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleDeleteUserProfile(user)}
                          className="p-2 text-rose-450 text-rose-400 hover:text-rose-350 hover:bg-rose-500/10 rounded-lg cursor-pointer transition-all"
                          title="Eliminar Perfil"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
          
          <div className="border-t border-white/5 pt-3.5 mt-2 text-[10px] text-slate-500 select-none leading-relaxed flex items-center gap-1.5">
            <ShieldCheck size={12} className="text-indigo-500" />
            <span>Los usuarios registrados en esta plataforma reciben privilegios dinámicos en tiempo real basados en la tabla <strong>usuarios</strong> de Firestore.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
