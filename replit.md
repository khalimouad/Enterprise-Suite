# FasterP ERP

## Overview

A modular ERP system targeting Moroccan SMEs. Designed with an enterprise aesthetic inspired by Sage 200 / Microsoft Dynamics 365 — clean, structured, and modern.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Frontend**: React + Vite, Tailwind CSS, shadcn/ui
- **Charts**: Recharts
- **Forms**: React Hook Form

## Modules

### Dashboard
- KPI cards: total customers, suppliers, users, active users
- Financial overview chart (Recharts)
- Recent contacts panel

### Users Module (`/users`)
- User list with avatar initials, role badges, status indicators
- Add/Edit/Delete users via slide-over panel
- Roles management sub-tab

### Contacts Module (`/contacts`)
- Combined customers & suppliers directory
- Three view modes: **List** (table), **Cards** (grid), **Kanban** (by status: active/inactive/blocked)
- Filter by type, status, category
- Full CRUD with slide-over forms
- Moroccan fields: ICE, IF, RC, Patente, CIN, Tax Regime, VAT

### Settings Module (`/settings`)
- **Company Info**: Legal details, Moroccan identifiers (ICE, IF, RC, CNSS, Patente), contact, address
- **Currencies**: MAD (default), EUR, USD, GBP — exchange rates
- **Cities & Regions**: Pre-seeded with 12 Moroccan cities
- **Taxes**: TVA 20%, 14%, 10%, 7%, 0%, RAS 10%
- **Payment Terms**: Comptant, 15j, 30j, 60j, 90j, Fin de mois
- **Units of Measure**: kg, g, T, L, mL, m, cm, m², Pce, Bte, Ctn, h, Forfait

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express 5 API server
│   │   └── src/routes/     # users.ts, contacts.ts, settings.ts
│   └── erp/                # React + Vite frontend
│       └── src/
│           ├── pages/      # Dashboard, Users, Contacts, Settings
│           ├── components/
│           │   └── layout/ # AppLayout (sidebar + topbar)
│           └── index.css   # Enterprise theme (navy sidebar, blue accent)
├── lib/
│   ├── api-spec/           # OpenAPI spec (openapi.yaml) + Orval codegen
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas
│   └── db/
│       └── src/schema/
│           ├── users.ts    # users, roles, departments tables
│           ├── contacts.ts # contacts table (customers & suppliers)
│           └── settings.ts # company_settings, currencies, cities, taxes, payment_terms, units
```

## Routes

- `GET/POST /api/users` — list/create users
- `GET/PUT/DELETE /api/users/:id`
- `GET/POST /api/roles`
- `GET/PUT/DELETE /api/roles/:id`
- `GET/POST /api/contacts?type=customer|supplier|all`
- `GET/PUT/DELETE /api/contacts/:id`
- `GET/PUT /api/settings/company`
- `GET/POST/PUT/DELETE /api/settings/currencies`
- `GET/POST/PUT/DELETE /api/settings/cities`
- `GET/POST/PUT/DELETE /api/settings/taxes`
- `GET/POST/PUT/DELETE /api/settings/payment-terms`
- `GET/POST/PUT/DELETE /api/settings/units`
- `GET /api/dashboard/stats`

## Design Language

- **Sidebar**: Dark navy (`#0f172a`) with white text
- **Primary accent**: Blue (`#2563eb`)
- **Typography**: Inter font
- **Cards**: White with subtle border and shadow
- **Status badges**: Green=active, Gray=inactive, Red=blocked
- **Data tables**: Sortable, hover highlight, action dropdown menus
