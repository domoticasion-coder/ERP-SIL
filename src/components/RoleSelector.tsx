import React from 'react';
import { RolUsuario, Trabajador } from '../types';
import { Shield, UserCheck, Eye, EyeOff, User } from 'lucide-react';

interface RoleSelectorProps {
  currentRol: RolUsuario;
  setRol: (rol: RolUsuario) => void;
  selectedTrabajadorId: number | null;
  setSelectedTrabajadorId: (id: number) => void;
  trabajadores: Trabajador[];
}

export function RoleSelector({
  currentRol,
  setRol,
  selectedTrabajadorId,
  setSelectedTrabajadorId,
  trabajadores
}: RoleSelectorProps) {

  return (
    <div className="bg-[#0f1c2e] border-b border-white/10 px-6 py-3 flex flex-wrap gap-4 items-center justify-between text-white" id="role-selector">
      {/* Selector de Roles */}
      <div className="flex items-center gap-3">
        <span className="text-xs font-semibold text-sky-400 uppercase tracking-widest flex items-center gap-1.5">
          <Shield size={14} /> Modo Simulador de Acceso:
        </span>
        <div className="flex bg-[#07111f] p-1 rounded-lg border border-white/5 gap-1">
          {(['Administrador', 'Supervisor', 'Sebastian', 'Trabajador'] as RolUsuario[]).map((rol) => {
            const active = currentRol === rol;
            let label: string = rol;
            if (rol === 'Sebastian') label = 'Sebastián (Encargado Stock)';
            
            return (
              <button
                key={rol}
                onClick={() => setRol(rol)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                  active
                    ? 'bg-sky-500 text-white shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selector de Trabajador Activo si el rol es Trabajador */}
      {currentRol === 'Trabajador' && (
        <div className="flex items-center gap-2 animate-fadeIn">
          <label className="text-xs text-sky-200 font-medium">Fichando como:</label>
          <select
            value={selectedTrabajadorId || ''}
            onChange={(e) => setSelectedTrabajadorId(Number(e.target.value))}
            className="bg-[#07111f] text-xs text-white border border-sky-500/30 rounded px-2 py-1 focus:outline-none focus:border-sky-500"
          >
            {trabajadores.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nombre} ({t.ciudad})
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Info de permisos */}
      <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-400">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
        <span>
          {currentRol === 'Administrador' && 'Acceso total sin restricciones'}
          {currentRol === 'Supervisor' && 'Solo puede ver reportes, tareas y asistencia (Lectura de stock)'}
          {currentRol === 'Sebastian' && 'Editor clave de stock de clientes (Encargado operativo) y asistencia'}
          {currentRol === 'Trabajador' && 'Permite fichar entradas/salidas con QR, solicitar licencias y ver rutina'}
        </span>
      </div>
    </div>
  );
}
