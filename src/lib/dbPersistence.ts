import { 
  collection, 
  doc, 
  getDocs, 
  setDoc, 
  deleteDoc, 
  onSnapshot,
  writeBatch
} from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from './firebase';
import { 
  Cliente, 
  Trabajador, 
  StockItemPorCliente, 
  Licencia, 
  Fichaje, 
  SolicitudReemplazo, 
  TareaOperativa 
} from '../types';
import { 
  INITIAL_CLIENTES, 
  INITIAL_TRABAJADORES, 
  INITIAL_STOCK, 
  INITIAL_LICENCIAS, 
  INITIAL_FICHAJES, 
  INITIAL_REEMPLAZOS, 
  INITIAL_TAREAS 
} from '../data/mockData';

// Helper to check and seed if empty
export async function seedDatabaseIfEmpty() {
  const path = 'clientes';
  try {
    const querySnapshot = await getDocs(collection(db, path));
    if (querySnapshot.empty) {
      console.log('Database is empty. Seeding initial data to Firebase...');
      
      const batch = writeBatch(db);

      // Seed Clientes
      INITIAL_CLIENTES.forEach(c => {
        const docRef = doc(db, 'clientes', String(c.id));
        batch.set(docRef, c);
      });

      // Seed Trabajadores
      INITIAL_TRABAJADORES.forEach(t => {
        const docRef = doc(db, 'trabajadores', String(t.id));
        batch.set(docRef, t);
      });

      // Seed Stock
      INITIAL_STOCK.forEach(s => {
        const docRef = doc(db, 'stock', String(s.id));
        batch.set(docRef, s);
      });

      // Seed Licencias
      INITIAL_LICENCIAS.forEach(l => {
        const docRef = doc(db, 'licencias', String(l.id));
        batch.set(docRef, l);
      });

      // Seed Fichajes
      INITIAL_FICHAJES.forEach(f => {
        const docRef = doc(db, 'fichajes', String(f.id));
        batch.set(docRef, f);
      });

      // Seed Reemplazos
      INITIAL_REEMPLAZOS.forEach(r => {
        const docRef = doc(db, 'reemplazos', String(r.id));
        batch.set(docRef, r);
      });

      // Seed Tareas
      INITIAL_TAREAS.forEach(t => {
        const docRef = doc(db, 'tareas', String(t.id));
        batch.set(docRef, t);
      });

      await batch.commit();
      console.log('Firebase database seeded successfully with mock data!');
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seedDatabase');
  }
}

// 1. CLIENTES ACTIONS
export async function saveClienteInFirebase(cliente: Cliente) {
  const path = `clientes/${cliente.id}`;
  try {
    const docRef = doc(db, 'clientes', String(cliente.id));
    await setDoc(docRef, cliente);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteClienteInFirebase(id: number) {
  const path = `clientes/${id}`;
  try {
    const docRef = doc(db, 'clientes', String(id));
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// 2. TRABAJADORES ACTIONS
export async function saveTrabajadorInFirebase(trabajador: Trabajador) {
  const path = `trabajadores/${trabajador.id}`;
  try {
    const docRef = doc(db, 'trabajadores', String(trabajador.id));
    await setDoc(docRef, trabajador);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteTrabajadorInFirebase(id: number) {
  const path = `trabajadores/${id}`;
  try {
    const docRef = doc(db, 'trabajadores', String(id));
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// 3. STOCK ACTIONS
export async function saveStockInFirebase(stockItem: StockItemPorCliente) {
  const path = `stock/${stockItem.id}`;
  try {
    const docRef = doc(db, 'stock', String(stockItem.id));
    await setDoc(docRef, stockItem);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteStockInFirebase(id: number) {
  const path = `stock/${id}`;
  try {
    const docRef = doc(db, 'stock', String(id));
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// 4. LICENCIAS ACTIONS
export async function saveLicenciaInFirebase(licencia: Licencia) {
  const path = `licencias/${licencia.id}`;
  try {
    const docRef = doc(db, 'licencias', String(licencia.id));
    await setDoc(docRef, licencia);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteLicenciaInFirebase(id: number) {
  const path = `licencias/${id}`;
  try {
    const docRef = doc(db, 'licencias', String(id));
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// 5. FICHAJES ACTIONS
export async function saveFichajeInFirebase(fichaje: Fichaje) {
  const path = `fichajes/${fichaje.id}`;
  try {
    const docRef = doc(db, 'fichajes', String(fichaje.id));
    await setDoc(docRef, fichaje);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteFichajeInFirebase(id: number) {
  const path = `fichajes/${id}`;
  try {
    const docRef = doc(db, 'fichajes', String(id));
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// 6. REEMPLAZOS ACTIONS
export async function saveReemplazoInFirebase(reemplazo: SolicitudReemplazo) {
  const path = `reemplazos/${reemplazo.id}`;
  try {
    const docRef = doc(db, 'reemplazos', String(reemplazo.id));
    await setDoc(docRef, reemplazo);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteReemplazoInFirebase(id: number) {
  const path = `reemplazos/${id}`;
  try {
    const docRef = doc(db, 'reemplazos', String(id));
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// 7. TAREAS ACTIONS
export async function saveTareaInFirebase(tarea: TareaOperativa) {
  const path = `tareas/${tarea.id}`;
  try {
    const docRef = doc(db, 'tareas', String(tarea.id));
    await setDoc(docRef, tarea);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteTareaInFirebase(id: number) {
  const path = `tareas/${id}`;
  try {
    const docRef = doc(db, 'tareas', String(id));
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
