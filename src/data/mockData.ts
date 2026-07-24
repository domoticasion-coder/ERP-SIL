import { Trabajador, Cliente, StockItemPorCliente, Licencia, Fichaje, TareaOperativa, SolicitudReemplazo } from '../types';

export const INITIAL_CLIENTES: Cliente[] = [
  {
    id: 1,
    nombre: "AFIP Paraná",
    rubro: "Gubernamental",
    frecuencia: "Diaria",
    responsable: "Juan Pérez",
    estado: "Activo",
    direccion: "Urquiza 1201, Paraná",
    observaciones: "Servicio regular de limpieza. Requiere ingreso por control central con DNI.",
    horasContratadasMensuales: 160,
    codigoQR: "QR_CLIENTE_AFIP_PR",
    ciudad: "Paraná"
  },
  {
    id: 2,
    nombre: "Sanatorio Río",
    rubro: "Salud",
    frecuencia: "Diaria",
    responsable: "Lucía Gómez",
    estado: "Activo",
    direccion: "España 340, Paraná",
    observaciones: "Exige protocolo estricto de sanitización, guantes de nitrilo y barbijo.",
    horasContratadasMensuales: 240,
    codigoQR: "QR_CLIENTE_SANATORIO_RIO",
    ciudad: "Paraná"
  },
  {
    id: 3,
    nombre: "Musimundo Centro",
    rubro: "Comercial",
    frecuencia: "Semanal",
    responsable: "Martín Silva",
    estado: "Revisión",
    direccion: "Peatonal San Martín 750, Paraná",
    observaciones: "Limpieza los días Lunes, Miércoles y Viernes de 07:00 a 09:30 en salón.",
    horasContratadasMensuales: 30,
    codigoQR: "QR_CLIENTE_MUSIMUNDO_C",
    ciudad: "Paraná"
  },
  {
    id: 4,
    nombre: "Cervecería Paraná",
    rubro: "Gastronomía",
    frecuencia: "Diaria",
    responsable: "Carlos Ruiz",
    estado: "Activo",
    direccion: "Costanera Baja s/n, Paraná",
    observaciones: "Limpieza exterior temprano antes de apertura y limpieza interior nocturna.",
    horasContratadasMensuales: 180,
    codigoQR: "QR_CLIENTE_CERV_PR",
    ciudad: "Paraná"
  },
  {
    id: 5,
    nombre: "ENERSA Sede Diamante",
    rubro: "Energía",
    frecuencia: "Semanal",
    responsable: "Ana Torres",
    estado: "Activo",
    direccion: "Sarmiento 450, Diamante",
    observaciones: "Servicio dos veces por semana, Martes y Jueves mañana.",
    horasContratadasMensuales: 40,
    codigoQR: "QR_CLIENTE_ENERSA_DIA",
    ciudad: "Diamante"
  },
  {
    id: 6,
    nombre: "Municipalidad Crespo Offices",
    rubro: "Gubernamental",
    frecuencia: "Semanal",
    responsable: "Esteban Müller",
    estado: "Activo",
    direccion: "25 de Mayo 900, Crespo",
    observaciones: "Limpieza de oficinas administrativas e intendencia municipal.",
    horasContratadasMensuales: 50,
    codigoQR: "QR_CLIENTE_MUNI_CRESPO",
    ciudad: "Crespo"
  }
];

export const INITIAL_TRABAJADORES: Trabajador[] = [
  {
    id: 1,
    nombre: "Juan Pérez",
    legajo: "L-012",
    sector: "Operativo",
    turno: "Mañana",
    telefono: "+54 9 343 500 0012",
    estado: "Activo",
    ciudad: "Paraná",
    favorito: true,
    disponibleParaReemplazo: true,
    clienteAsignadoId: 1, // AFIP Paraná
    rutinaFija: "Limpieza de sector atención al público, escritorios generales, vaciado de cestos y desinfección de teclados/monitores.",
    horariosFijos: [
      { diaSemana: "Lunes", entrada: "08:00", salida: "12:00" },
      { diaSemana: "Martes", entrada: "08:00", salida: "12:00" },
      { diaSemana: "Miércoles", entrada: "08:00", salida: "12:00" },
      { diaSemana: "Jueves", entrada: "08:00", salida: "12:00" },
      { diaSemana: "Viernes", entrada: "08:00", salida: "12:00" }
    ],
    lugaresTrabajoFijos: [
      { id: "afip-p1", nombre: "Planta Baja - Boxes", direccion: "Urquiza 1201" },
      { id: "afip-p2", nombre: "Primer Piso - Dirección", direccion: "Urquiza 1201" }
    ],
    horasMensualesProgramadas: 80
  },
  {
    id: 2,
    nombre: "Lucía Gómez",
    legajo: "L-013",
    sector: "Supervisión",
    turno: "Completo",
    telefono: "+54 9 343 500 0013",
    estado: "Activo",
    ciudad: "Paraná",
    favorito: true,
    disponibleParaReemplazo: false,
    clienteAsignadoId: 2, // Sanatorio Río
    rutinaFija: "Supervisor general del área clínica. Desinfección terminal en sala de terapia, quirófano pasillos y control higiénico de residuos patológicos.",
    horariosFijos: [
      { diaSemana: "Lunes", entrada: "06:00", salida: "14:00" },
      { diaSemana: "Martes", entrada: "06:00", salida: "14:00" },
      { diaSemana: "Miércoles", entrada: "06:00", salida: "14:00" },
      { diaSemana: "Jueves", entrada: "06:00", salida: "14:00" },
      { diaSemana: "Viernes", entrada: "06:00", salida: "14:00" },
      { diaSemana: "Sábado", entrada: "06:00", salida: "10:00" }
    ],
    lugaresTrabajoFijos: [
      { id: "sanat-p1", nombre: "Sector Guardia y Triage", direccion: "España 340" },
      { id: "sanat-p3", nombre: "Terapia Intensiva (UTI) Piso 3", direccion: "España 340" }
    ],
    horasMensualesProgramadas: 176
  },
  {
    id: 3,
    nombre: "Martín Silva",
    legajo: "L-014",
    sector: "Operativo",
    turno: "Tarde",
    telefono: "+54 9 343 511 2233",
    estado: "Activo",
    ciudad: "Paraná",
    favorito: false,
    disponibleParaReemplazo: true,
    clienteAsignadoId: 2, // Sanatorio Río
    rutinaFija: "Sanitizado de habitaciones de internados comunes, reposición de toallas descartables, jabones bactericidas.",
    horariosFijos: [
      { diaSemana: "Lunes", entrada: "14:00", salida: "21:00" },
      { diaSemana: "Martes", entrada: "14:00", salida: "21:00" },
      { diaSemana: "Miércoles", entrada: "14:00", salida: "21:00" },
      { diaSemana: "Jueves", entrada: "14:00", salida: "21:00" },
      { diaSemana: "Viernes", entrada: "14:00", salida: "21:00" }
    ],
    lugaresTrabajoFijos: [
      { id: "sanat-p2", nombre: "Habitaciones Internación Piso 2", direccion: "España 340" }
    ],
    horasMensualesProgramadas: 140
  },
  {
    id: 4,
    nombre: "Carlos Ruiz",
    legajo: "L-016",
    sector: "Operativo",
    turno: "Mañana",
    telefono: "+54 9 343 522 4455",
    estado: "Activo",
    ciudad: "Paraná",
    favorito: false,
    disponibleParaReemplazo: true,
    clienteAsignadoId: 4, // Cervecería Paraná
    rutinaFija: "Pisos exteriores, deck de Costanera, baños públicos de clientes del bar, vidrieras principales.",
    horariosFijos: [
      { diaSemana: "Lunes", entrada: "07:00", salida: "13:00" },
      { diaSemana: "Miércoles", entrada: "07:00", salida: "13:00" },
      { diaSemana: "Viernes", entrada: "07:00", salida: "13:00" },
      { diaSemana: "Sábado", entrada: "07:00", salida: "13:00" }
    ],
    lugaresTrabajoFijos: [
      { id: "cerv-salon", nombre: "Salón Principal y Deck Externo", direccion: "Costanera Baja s/n" }
    ],
    horasMensualesProgramadas: 96
  },
  {
    id: 5,
    nombre: "Ana Torres",
    legajo: "L-017",
    sector: "Operativo",
    turno: "Mañana",
    telefono: "+54 9 343 900 8822",
    estado: "Activo",
    ciudad: "Diamante",
    favorito: true,
    disponibleParaReemplazo: true,
    clienteAsignadoId: 5, // ENERSA Diamante
    rutinaFija: "Limpieza general de atención comercial, oficinas de técnicos terrestres y desinfección de sanitarios de personal.",
    horariosFijos: [
      { diaSemana: "Martes", entrada: "08:00", salida: "12:00" },
      { diaSemana: "Jueves", entrada: "08:00", salida: "12:00" }
    ],
    lugaresTrabajoFijos: [
      { id: "enersa-dia", nombre: "Oficina Comercial Completa", direccion: "Sarmiento 450" }
    ],
    horasMensualesProgramadas: 32
  },
  {
    id: 6,
    nombre: "Esteban Müller",
    legajo: "L-018",
    sector: "Operativo",
    turno: "Mañana",
    telefono: "+54 9 343 455 6070",
    estado: "Activo",
    ciudad: "Crespo",
    favorito: true,
    disponibleParaReemplazo: true,
    clienteAsignadoId: 6, // Muni Crespo
    rutinaFija: "Pisos flotantes de intendencia municipal, sala de reuniones, baño de visitas ejecutivas.",
    horariosFijos: [
      { diaSemana: "Lunes", entrada: "07:30", salida: "11:30" },
      { diaSemana: "Miércoles", entrada: "07:30", salida: "11:30" },
      { diaSemana: "Viernes", entrada: "07:30", salida: "11:30" }
    ],
    lugaresTrabajoFijos: [
      { id: "muni-cre-adm", nombre: "Centro Cívico Administrativo", direccion: "25 de Mayo 900" }
    ],
    horasMensualesProgramadas: 48
  },
  {
    id: 7,
    nombre: "Mariel Goro",
    legajo: "L-019",
    sector: "Operativo",
    turno: "Tarde",
    telefono: "+54 9 343 111 2222",
    estado: "Activo",
    ciudad: "Crespo",
    favorito: false,
    disponibleParaReemplazo: true,
    clienteAsignadoId: 6, // Muni Crespo
    rutinaFija: "Limpieza exterior y pasillos comunes del palacio municipal de Crespo.",
    horariosFijos: [
      { diaSemana: "Lunes", entrada: "13:00", salida: "17:00" },
      { diaSemana: "Martes", entrada: "13:00", salida: "17:00" },
      { diaSemana: "Miércoles", entrada: "13:00", salida: "17:00" },
      { diaSemana: "Jueves", entrada: "13:00", salida: "17:00" },
      { diaSemana: "Viernes", entrada: "13:00", salida: "17:00" }
    ],
    lugaresTrabajoFijos: [
      { id: "muni-cre-adm", nombre: "Centro Cívico Administrativo", direccion: "25 de Mayo 900" }
    ],
    horasMensualesProgramadas: 80
  },
  {
    id: 8,
    nombre: "Roberto Giménez",
    legajo: "L-020",
    sector: "Operativo",
    turno: "Mañana",
    telefono: "+54 9 343 333 4444",
    estado: "Licencia",
    ciudad: "Santa Fe",
    favorito: false,
    disponibleParaReemplazo: true,
    clienteAsignadoId: 1, // AFIP Paraná
    rutinaFija: "Apoyo en áreas de logística externa y recolección general.",
    horariosFijos: [
      { diaSemana: "Lunes", entrada: "08:00", salida: "12:00" },
      { diaSemana: "Martes", entrada: "08:00", salida: "12:00" },
      { diaSemana: "Miércoles", entrada: "08:00", salida: "12:00" },
      { diaSemana: "Jueves", entrada: "08:00", salida: "12:00" },
      { diaSemana: "Viernes", entrada: "08:00", salida: "12:00" }
    ],
    lugaresTrabajoFijos: [
      { id: "afip-p1", nombre: "Planta Baja - Boxes", direccion: "Urquiza 1201" }
    ],
    horasMensualesProgramadas: 80
  }
];

// Planilla de Stock Estipulado y actual por Cliente
export const INITIAL_STOCK: StockItemPorCliente[] = [
  // AFIP Paraná
  { id: 1, clienteId: 1, nombre: "Lavandina concentrada 5L", categoria: "Químicos", stockEstipuladoPromedio: 8, stockActual: 6, unidad: "Bidones", esExtra: false },
  { id: 2, clienteId: 1, nombre: "Detergente pH Neutro 5L", categoria: "Químicos", stockEstipuladoPromedio: 5, stockActual: 4, unidad: "Bidones", esExtra: false },
  { id: 3, clienteId: 1, nombre: "Jabón líquido de manos 5L", categoria: "Químicos", stockEstipuladoPromedio: 6, stockActual: 2, unidad: "Bidones", esExtra: false },
  { id: 4, clienteId: 1, nombre: "Paños Microfibra Azules", categoria: "Herramientas", stockEstipuladoPromedio: 20, stockActual: 18, unidad: "Unidades", esExtra: false },
  { id: 5, clienteId: 1, nombre: "Bobina Papel Secamanos x2", categoria: "Desechables", stockEstipuladoPromedio: 15, stockActual: 3, unidad: "Packs", esExtra: false }, // STOCK BAJO!
  { id: 6, clienteId: 1, nombre: "Aerosol Desinfectante de Ambientes", categoria: "Químicos", stockEstipuladoPromedio: 12, stockActual: 11, unidad: "Unidades", esExtra: true }, // Incorporado del stock total por si las dudas

  // Sanatorio Río
  { id: 7, clienteId: 2, nombre: "Desinfectante Quirúrgico con Amonio Cuaternario 5L", categoria: "Químicos", stockEstipuladoPromedio: 12, stockActual: 10, unidad: "Bidones", esExtra: false },
  { id: 8, clienteId: 2, nombre: "Guantes de Nitrilo Azules (Caja x100)", categoria: "Protección personal", stockEstipuladoPromedio: 25, stockActual: 4, unidad: "Cajas", esExtra: false }, // CRÍTICO
  { id: 9, clienteId: 2, nombre: "Barbijos Tricapa Descartables (Caja x50)", categoria: "Protección personal", stockEstipuladoPromedio: 10, stockActual: 12, unidad: "Cajas", esExtra: false },
  { id: 10, clienteId: 2, nombre: "Bolsas de Residuos Patológicos Rojas x50", categoria: "Desechables", stockEstipuladoPromedio: 30, stockActual: 28, unidad: "Paquetes", esExtra: false },
  { id: 11, clienteId: 2, nombre: "Alcohol Etílico 70% Spray 1L", categoria: "Químicos", stockEstipuladoPromedio: 15, stockActual: 14, unidad: "Unidades", esExtra: false },
  { id: 12, clienteId: 2, nombre: "Limpiador de Vidrios Siliconado 1L", categoria: "Químicos", stockEstipuladoPromedio: 6, stockActual: 2, unidad: "Unidades", esExtra: true }, // Extra "por las dudas"

  // Musimundo Centro
  { id: 13, clienteId: 3, nombre: "Limpiavidrios Gatillo 500cc", categoria: "Químicos", stockEstipuladoPromedio: 4, stockActual: 3, unidad: "Unidades", esExtra: false },
  { id: 14, clienteId: 3, nombre: "Cera autobrillo para pisos 5L", categoria: "Químicos", stockEstipuladoPromedio: 2, stockActual: 1, unidad: "Bidones", esExtra: false },
  { id: 15, clienteId: 3, nombre: "Paños de Microfibra Amarillos", categoria: "Herramientas", stockEstipuladoPromedio: 8, stockActual: 8, unidad: "Unidades", esExtra: false },

  // Cervecería Paraná
  { id: 16, clienteId: 4, nombre: "Desengrasante industrial para cocinas 5L", categoria: "Químicos", stockEstipuladoPromedio: 6, stockActual: 5, unidad: "Bidones", esExtra: false },
  { id: 17, clienteId: 4, nombre: "Detergente concentrado 5L", categoria: "Químicos", stockEstipuladoPromedio: 4, stockActual: 4, unidad: "Bidones", esExtra: false },
  { id: 18, clienteId: 4, nombre: "Pastillas Cloradas para Urinarios (pote x1kg)", categoria: "Químicos", stockEstipuladoPromedio: 3, stockActual: 1, unidad: "Potes", esExtra: false }, // STOCK BAJO
  { id: 19, clienteId: 4, nombre: "Papel Higiénico Jumbo Pack x4", categoria: "Desechables", stockEstipuladoPromedio: 20, stockActual: 18, unidad: "Packs", esExtra: false },
  { id: 20, clienteId: 4, nombre: "Antiparras de seguridad", categoria: "Protección personal", stockEstipuladoPromedio: 2, stockActual: 2, unidad: "Unidades", esExtra: true }  // Extra
];

export const INITIAL_LICENCIAS: Licencia[] = [
  {
    id: 1,
    trabajadorId: 8, // Roberto Giménez
    tipo: "Certificado Médico",
    fechaInicio: "2026-06-03",
    fechaFin: "2026-06-10",
    comentarios: "Licencia de corto plazo certificada por Dr. Galiano por lumbalgia mecánica.",
    estado: "Aprobado",
    comprobanteNombre: "certificado_lumbalgia_gimenez_firmado.pdf"
  },
  {
    id: 2,
    trabajadorId: 3, // Martín Silva
    tipo: "Vacaciones",
    fechaInicio: "2026-07-01",
    fechaFin: "2026-07-15",
    comentarios: "Orden de vacaciones de invierno correspondientes al período 2025.",
    estado: "Pendiente",
    comprobanteNombre: "solicitud_firmada_vacaciones.pdf"
  },
  {
    id: 3,
    trabajadorId: 1, // Juan Pérez
    tipo: "Personal",
    fechaInicio: "2026-06-05",
    fechaFin: "2026-06-05",
    comentarios: "Día libre por trámites impostergables en Municipalidad (Trámite de escritura). Reemplazo solicitado.",
    estado: "Aprobado"
  }
];

export const INITIAL_FICHAJES: Fichaje[] = [
  // Fichaje de hoy con reemplazos
  {
    id: 1,
    trabajadorId: 4, // Carlos Ruiz
    clienteId: 4, // Cervecería Paraná
    lugarTrabajoId: "cerv-salon",
    fecha: "2026-06-05",
    tipo: "Rutinario",
    entrada: "06:55",
    salida: "13:05",
    estado: "Presente",
    observaciones: "Ingreso verificado por QR en deck principal."
  },
  {
    id: 2,
    trabajadorId: 2, // Lucía Gómez
    clienteId: 2, // Sanatorio Río
    lugarTrabajoId: "sanat-p1",
    fecha: "2026-06-05",
    tipo: "Rutinario",
    entrada: "06:12",
    estado: "Presente",
    observaciones: "Fichaje directo de ingreso. Activo."
  },
  // Reemplazo de Juan Pérez en AFIP porque está de Licencia Personal
  {
    id: 3,
    trabajadorId: 3, // Martín Silva hace el reemplazo
    clienteId: 1, // AFIP Paraná
    lugarTrabajoId: "afip-p1",
    fecha: "2026-06-05",
    tipo: "Rutinario",
    entrada: "08:15", // Entró 15 min tarde para el horario de Juan Pérez, que es a las 08:00
    estado: "Reemplazo",
    reemplazoDeTrabajadorId: 1, // Reemplazando a Juan Pérez
    observaciones: "Haciendo reemplazo programado para Juan Pérez (Día de trámite). Fichó con QR."
  },
  // Tarea Excepcional con QR especial: e.g. Limpieza de obra
  {
    id: 4,
    trabajadorId: 5, // Ana Torres
    clienteId: 6, // Municipalidad Crespo Offices (pero tarea excepcional)
    fecha: "2026-06-05",
    tipo: "Excepcional",
    excepcionalDetalle: "Limpieza excepcional de fin de obra - Nuevos despachos del concejo",
    entrada: "09:00",
    salida: "15:00",
    estado: "Presente",
    observaciones: "Ingresó escaneando el QR excepcional de Limpieza de Obra. Completada la entrega."
  }
];

export const INITIAL_REEMPLAZOS: SolicitudReemplazo[] = [
  {
    id: 1,
    trabajadorAusenteId: 1, // Juan Pérez
    fecha: "2026-06-05",
    horarioOriginal: "08:00 - 12:00",
    clienteId: 1, // AFIP
    lugarTrabajoId: "afip-p1",
    reemplazoTrabajadorId: 3, // Martín Silva
    estado: "Asignado"
  },
  {
    id: 2,
    trabajadorAusenteId: 8, // Roberto Giménez (con lumbalgia)
    fecha: "2026-06-08",
    horarioOriginal: "08:00 - 12:00",
    clienteId: 1, // AFIP
    lugarTrabajoId: "afip-p1",
    estado: "Pendiente"
  }
];

export const INITIAL_TAREAS: TareaOperativa[] = [
  {
    id: 1,
    titulo: "Desinfectar ala de internación general",
    descripcion: "Replantear con el supervisor de guardia el rociado de amonio.",
    cliente: "Sanatorio Río",
    responsable: "Lucía Gómez",
    estado: "En proceso",
    prioridad: "alta"
  },
  {
    id: 2,
    titulo: "Limpieza profunda fin de obra - Despachos",
    descripcion: "Utilizar aspiradoras de polvo industriales e hidrolavadora.",
    cliente: "Municipalidad Crespo Offices",
    responsable: "Esteban Müller",
    estado: "Finalizado",
    prioridad: "alta"
  },
  {
    id: 3,
    titulo: "Controlar cartilla de stock mensual",
    descripcion: "Revisar los consumibles críticos ingresados por Sebastián.",
    cliente: "AFIP Paraná",
    responsable: "Juan Pérez",
    estado: "Pendiente",
    prioridad: "media"
  }
];

export const GENERAL_PRODUCT_CATALOG = [
  "Lavandina concentrada 5L",
  "Detergente pH Neutro 5L",
  "Jabón líquido de manos 5L",
  "Paños Microfibra Azules",
  "Paños de Microfibra Amarillos",
  "Bobina Papel Secamanos x2",
  "Aerosol Desinfectante de Ambientes",
  "Guantes de Nitrilo Azules (Caja x100)",
  "Barbijos Tricapa Descartables (Caja x50)",
  "Bolsas de Residuos Patológicos Rojas x50",
  "Alcohol Etílico 70% Spray 1L",
  "Limpiador de Vidrios Siliconado 1L",
  "Esponjas de acero inoxidable x12",
  "Escoba de pelo reforzada",
  "Bolsas de consorcio reforzadas 80x110 x10",
  "Desodorante de piso pino 5L"
];
