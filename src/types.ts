export type Sector = 'Operativo' | 'Supervisión' | 'Administración';
export type EstadoTrabajador = 'Activo' | 'Licencia' | 'Suspensión';
export type TipoLicencia = 'Certificado Médico' | 'Vacaciones' | 'ART' | 'Personal';
export type EstadoLicencia = 'Aprobado' | 'Pendiente' | 'Rechazado';
export type PrioridadTarea = 'baja' | 'media' | 'alta';
export type EstadoFichaje = 'Presente' | 'Tardanza' | 'Ausencia' | 'Reemplazo';
export type TipoFichaje = 'Rutinario' | 'Excepcional';

export interface HorarioFijo {
  diaSemana: string; // "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"
  entrada: string;   // "08:00"
  salida: string;    // "12:00"
}

export interface LugarTrabajoFijo {
  id: string;
  nombre: string;
  direccion: string;
}

export interface Trabajador {
  id: number;
  nombre: string;
  legajo: string;
  sector: Sector;
  turno: string;
  telefono: string;
  estado: EstadoTrabajador;
  ciudad: string;
  favorito: boolean;
  disponibleParaReemplazo: boolean;
  clienteAsignadoId: number; // requerido si o si
  rutinaFija: string; // rutina fija del trabajador
  horariosFijos: HorarioFijo[]; // horarios fijos
  lugaresTrabajoFijos: LugarTrabajoFijo[]; // lugares de trabajo fijos (pueden ser mas de uno)
  horasMensualesProgramadas: number; // horas mensuales pre-programadas
}

export interface Cliente {
  id: number;
  nombre: string;
  rubro: string;
  frecuencia: string;
  responsable: string;
  estado: 'Activo' | 'Revisión' | 'Inactivo';
  observaciones: string;
  direccion: string;
  horasContratadasMensuales: number; // horas contratadas para cruce
  codigoQR: string; // Código QR del local comercial de control ID
  ciudad: string; // Ciudad del local comercial de control ID
}

export interface StockItemPorCliente {
  id: number;
  clienteId: number;
  nombre: string;
  categoria: string;
  stockEstipuladoPromedio: number; // stock estipulado promedio
  stockActual: number;
  unidad: string;
  esExtra: boolean; // incorporado del stock total "por si las dudas"
}

export interface Licencia {
  id: number;
  trabajadorId: number;
  tipo: TipoLicencia;
  fechaInicio: string; // YYYY-MM-DD
  fechaFin: string;    // YYYY-MM-DD
  comentarios: string;
  estado: EstadoLicencia;
  comprobanteNombre?: string; // para el certificado médico
}

export interface Fichaje {
  id: number;
  trabajadorId: number;
  clienteId: number;
  lugarTrabajoId?: string;
  fecha: string; // YYYY-MM-DD
  tipo: TipoFichaje;
  excepcionalDetalle?: string; // para limpieza de obra u otros excepcional
  entrada: string; // HH:MM
  salida?: string;  // HH:MM
  estado: EstadoFichaje;
  reemplazoDeTrabajadorId?: number | null; // ID del empleado al que está reemplazando, si aplica
  observaciones?: string;
}

export interface TareaOperativa {
  id: number;
  titulo: string;
  descripcion: string;
  cliente: string;
  responsable: string;
  estado: 'Pendiente' | 'Contactado' | 'Propuesta' | 'En proceso' | 'Finalizado';
  prioridad: PrioridadTarea;
}

// Roles de usuario del sistema
export type RolUsuario = 'Administrador' | 'Supervisor' | 'Sebastian' | 'Trabajador';

export interface SolicitudReemplazo {
  id: number;
  trabajadorAusenteId: number;
  fecha: string;
  horarioOriginal: string;
  clienteId: number;
  lugarTrabajoId: string;
  reemplazoTrabajadorId?: number; // asignado
  estado: 'Pendiente' | 'Asignado' | 'Cancelado';
}
