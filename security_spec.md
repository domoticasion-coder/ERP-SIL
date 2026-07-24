# Security Specification - SIL CRM

## 1. Data Invariants
- **Authentication**: All read and write operations on `clientes`, `trabajadores`, `stock`, `licencias`, `fichajes`, `reemplazos`, and `tareas` require a signed-in session with email verification (where applicable).
- **Role-Based Access Control (RBAC)**:
  - Users with `rol == "Administrador"` can read and write all documents.
  - Users with `rol == "Supervisor"` can read all collections, and write to `fichajes`, `licencias`, `reemplazos`, and `tareas` but cannot perform destructive delete operations on `clientes` or `trabajadores`.
  - Users with `rol == "Sebastian"` can query and write `stock` items but have restricted write permissions to core user/worker nodes.
  - Users with `rol == "Trabajador"` can ONLY write their own `fichajes` (to clock in/out) or see their own record. They are blocked from accessing other employees' files or general business intelligence.
- **Identity Protection**: A user's profile inside the `usuarios` collection can only be written during registration, but their `rol` field cannot be modified by the user themselves once written (to prevent self-privilege escalation).
- **Immortal Fields**: Fields like `createdAt` are immutable and must match the server timestamp (`request.time`).

---

## 2. The "Dirty Dozen" Payload Audits (Attempts to Break Security)

1. **Self-Appointed Administrator Registration** (Anonymous or normal user registering a profile directly setting `rol: "Administrador"` to escalade privilege):
   - *Target*: `usuarios/{uid}`
   - *Result*: `PERMISSION_DENIED` on update or override unless verified.
2. **Anonymous Inventory Depletion** (Unauthenticated user attempting to modify stock values):
   - *Target*: `stock/{id}`
   - *Result*: `PERMISSION_DENIED`
3. **Identity Spoofing in Fichaje Creation** (Signed-in worker `User A` creating a clock-in sheet setting `trabajadorId: User B`'s ID):
   - *Target*: `fichajes/{fichajeId}`
   - *Result*: `PERMISSION_DENIED` (must match their authenticated UID or legajo)
4. **Shadow Field Injection** (Adding non-existent fields like `isVerifiedAdmin: true` into a worker's update):
   - *Target*: `trabajadores/{id}`
   - *Result*: `PERMISSION_DENIED` via exact key constraints or `affectedKeys()`.
5. **Unauthorized Supplier Data List Scrape** (Non-admin or unauthenticated entity trying to pull a complete list of suppliers and client addresses):
   - *Target*: `clientes` list
   - *Result*: `PERMISSION_DENIED`
6. **Malicious ID Poisoning** (Injecting a 1MB junk-character string as the document ID for a replacement request):
   - *Target*: `reemplazos/{junkId}`
   - *Result*: `PERMISSION_DENIED` due to `isValidId()` checks.
7. **Bypassing Terminal State lock** (Attempting to modify a finalized task `estado: "Finalizado"` back or changing critical fields):
   - *Target*: `tareas/{id}`
   - *Result*: `PERMISSION_DENIED`
8. **Spoofing Medical Exemption** (A worker uploading or approving their own medical leave `licencias` without supervisor authority):
   - *Target*: `licencias/{id}`
   - *Result*: `PERMISSION_DENIED`
9. **Manipulating Server Timestamps** (Providing a manual retrofitted client timestamp for `createdAt` of a fichaje):
   - *Target*: `fichajes/{id}`
   - *Result*: `PERMISSION_DENIED` (must equal `request.time`)
10. **Ghost Asset Insertion** (Creating stock records for non-existent clients):
    - *Target*: `stock/{id}` with fake `clienteId`
    - *Result*: `PERMISSION_DENIED` due to `exists()` validation on parent.
11. **Modifying Immortal Fields** (Attempting to update `createdAt` of a worker details block):
    - *Target*: `trabajadores/{id}`
    - *Result*: `PERMISSION_DENIED`
12. **Foreign Data Scrape via Blanket Search** (Performing queries without ownership constraints expecting database-side filter bypass):
    - *Target*: `fichajes` query
    - *Result*: `PERMISSION_DENIED`

---

## 3. The Test Runner Spec (`firestore.rules.test.ts`)
```ts
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';

describe('Firestore Security Rules Unit Tests', () => {
  it('should deny unauthorized reads to client lists', async () => {
    const db = (await initializeTestEnvironment({ projectId: 'tramitante' })).anonymousContext().firestore();
    await assertFails(db.collection('clientes').get());
  });

  it('should deny unauthorized write to stock from other workers', async () => {
    const db = (await initializeTestEnvironment({ projectId: 'tramitante' })).authenticatedContext('user_b', { email_verified: true }).firestore();
    await assertFails(db.collection('stock').doc('1').set({ stockActual: 100 }));
  });
});
```
