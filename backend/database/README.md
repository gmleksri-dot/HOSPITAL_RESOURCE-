# MediResource MySQL Database (Phase 02)

Relational schema and fictional demo seed data for `hospital_resource_db`.

## Engine & Charset

- **Engine:** InnoDB (for foreign keys & transactions)
- **Charset:** `utf8mb4` / `utf8mb4_unicode_ci`
- **Timestamps:** `DATETIME` for local demo consistency

## Tables (11)

1. `users` — Staff accounts (`admin`, `doctor`, `nurse`, `ot_coordinator`)
2. `patients` — Patient registry
3. `doctors` — Clinician directory and availability
4. `doctor_shifts` — Scheduled shifts (FK → `doctors`)
5. `beds` — Bed inventory and status
6. `emergency_visits` — ED intake queue (FK → `patients`, `doctors`)
7. `bed_allocations` — Active/released bed assignments (FK → `beds`, `patients`, `emergency_visits`)
8. `operation_theatres` — Surgical suites and status
9. `surgeries` — Surgery bookings (FK → `patients`, `doctors`, `operation_theatres`)
10. `equipment` — Medical equipment quantities
11. `equipment_reservations` — Surgery equipment reservations (FK → `surgeries`, `equipment`, unique `(surgery_id, equipment_id)`)

## Compatibility & Concurrency Notes

- `CHECK` constraints require **MySQL 8.0.16+**. Earlier MySQL/MariaDB versions may parse and ignore `CHECK` clauses.
- This schema alone does **not** prevent booking or allocation race conditions. Transactions and row-level locking will be implemented in later API phases.
- `seed.sql` contains fictional data only and intentionally omits `users` rows (no plain-text passwords; user creation belongs to Phase 03).

## Execute Manually

```powershell
mysql -u root -p < backend/database/schema.sql
mysql -u root -p < backend/database/seed.sql
```

## Verify Table Count

```sql
USE hospital_resource_db;
SHOW TABLES;
```
