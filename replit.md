# FasterP ERP

## Overview

A modular ERP system targeting Moroccan SMEs. Designed with an enterprise aesthetic inspired by Sage 200 / Microsoft Dynamics 365 — clean, structured, and modern.

## Mobile UX

The app features a fully responsive mobile experience (< 768px):

- **Bottom Tab Bar**: Fixed navigation with 5 tabs (Dashboard, Contacts, Sales, Purchases, Settings) with per-module accent colors and safe area padding
- **Spring Drawer**: Framer Motion-powered drawer with swipe-to-open (left edge) and swipe-to-close gestures, spring physics animation
- **Mobile Header**: Shows hamburger + page title + search icon + notification bell (no desktop search bar or ⌘K)
- **Mobile Search**: Full-screen overlay with autofocused input and search results
- **Card-First Lists**: ListView renders card-style rows on mobile with primary title + secondary info + action menu
- **Floating Action Button (FAB)**: Circular + button on mobile list/grid pages, positioned above tab bar
- **Bottom Sheet Forms**: FormSheet renders as a slide-up bottom sheet on mobile with drag-to-dismiss
- **Safe Area Support**: CSS variables for `env(safe-area-inset-*)`, 44px minimum touch targets
- **GridView**: 1-col mobile, 2-col sm, 2-col md, 3-col lg, 4-col xl
- **View Toggle**: Kanban hidden on mobile, defaults to grid view if no localStorage preference

### Row Actions
All list views support: Edit, Duplicate, Confirm, Print, Archive, Delete

### Key Components
- `components/layout/MobileTabBar.tsx` - Bottom tab bar
- `components/layout/MobileSearch.tsx` - Full-screen search overlay
- `components/layout/FAB.tsx` - Floating action button
- `components/shared/FormSheet.tsx` - Side sheet (desktop) / bottom sheet (mobile)
- `components/shared/ListView.tsx` - Table (desktop) / card rows (mobile)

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

### Products Module (`/products`)
- Product catalog with List + Grid views
- Columns: Reference, Name, Sale Price, Purchase Price, Stock, Active
- Grid view: product cards with image placeholder, price, stock indicator
- Add/Edit via FormSheet: reference, name, description, sale price, purchase price, min stock, active toggle
- Seeded with 8 Moroccan products (argan oil, saffron, savon noir, etc.)

### Sales Module (`/sales`)
- Sales Orders list page with List + Grid views
- Status filter: Draft/Confirmed/Invoiced/Cancelled with colored badges
- New Sales Order form with searchable Combobox for customer selection, line items table (dynamic add/remove rows, auto-calc subtotals)
- Detail page (`/sales/:id`): breadcrumb-style header with status badge and action buttons, document-style layout with order details, line items table, totals panel, customer info
- Status workflow: Draft → Confirmed → Invoiced with action buttons

### Purchases Module (`/purchases`)
- Purchase Orders list page with List + Grid views
- Status filter: Draft/Sent/Received/Cancelled
- New PO form with searchable Combobox for supplier selection, line items table
- Detail page (`/purchases/:id`): breadcrumb-style header, same structure as sales detail
- Status workflow: Draft → Sent → Received

### HR & Employees Module (`/hr`)
- Employees list page with List + Grid views
- Columns: Avatar, Full Name, Job Title, Department, Contract Type, Start Date, Status
- Grid view: employee cards with avatar initials (seeded color), name, job title, department badge, contract badge
- Add/Edit form: first name, last name, job title, department, CNIE, CNSS, contract type (CDI/CDD/Stage/Freelance), start date, phone, email, salary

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
│   │   └── src/routes/     # users.ts, contacts.ts, settings.ts, products.ts, sales.ts, purchases.ts, employees.ts
│   └── erp/                # React + Vite frontend
│       └── src/
│           ├── pages/      # Dashboard, Users, Contacts, Products, Sales, SalesOrder, Purchases, PurchaseOrder, HR, Settings
│           ├── components/
│           │   └── layout/ # AppLayout (sidebar + topbar)
│           └── index.css   # Enterprise theme (navy sidebar, blue accent)
├── lib/
│   ├── api-spec/           # OpenAPI spec (openapi.yaml) + Orval codegen
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas
│   └── db/
│       └── src/schema/
│           ├── users.ts      # users, roles, departments tables
│           ├── contacts.ts   # contacts table (customers & suppliers)
│           ├── settings.ts   # company_settings, currencies, cities, taxes, payment_terms, units
│           ├── products.ts   # products table
│           ├── sales.ts      # sales_orders, sales_order_lines tables
│           ├── purchases.ts  # purchase_orders, purchase_order_lines tables
│           └── employees.ts  # employees table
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
- `GET/POST /api/products` — list/create products
- `GET/PUT/DELETE /api/products/:id`
- `GET/POST /api/sales-orders` — list/create sales orders (with line items)
- `GET/PUT/DELETE /api/sales-orders/:id` — detail includes lines
- `PATCH /api/sales-orders/:id/status` — status workflow
- `GET/POST /api/purchase-orders` — list/create purchase orders
- `GET/PUT/DELETE /api/purchase-orders/:id`
- `PATCH /api/purchase-orders/:id/status`
- `GET/POST /api/employees` — list/create employees
- `GET/PUT/DELETE /api/employees/:id`

## Shared Design System (`src/components/shared/`)

Reusable components that form the universal page template for all modules:

- **PageHeader**: Breadcrumb row + title + subtitle + action slot
- **FilterBar**: Debounced search (300ms), filter slot, record count badge, view toggle (List/Grid/Kanban) with localStorage persistence per module
- **ListView**: Generic table with sortable columns, checkbox selection, row action menus, skeleton loading, empty state
- **GridView**: Responsive CSS grid (auto-fill, min 260px), render prop for cards, skeleton loading, empty state
- **KanbanView**: Horizontal scroll lanes with @dnd-kit drag-and-drop, render prop for cards, lane headers with count badges
- **PageShell**: Composes PageHeader + FilterBar + view components into a single shell; manages view state, search, and view clamping
- **FormSheet**: Slide-over Sheet with 2-column layout on wide, sticky footer, error alert, loading spinner
- **ConfirmDialog**: AlertDialog for destructive actions with spinner support

### Design Tokens

- OKLCH-based sidebar: `oklch(18% 0.03 255)` deep navy
- Semantic colors: `--success`, `--warning`, `--accent-amber` as OKLCH values
- 8pt spacing scale custom properties
- Fonts: Plus Jakarta Sans (display) + Inter (body) via Google Fonts

### Dev Route

- `/dev/template` — dev-only route showing all shared components with mock data, toggleable loading/empty states, FormSheet and ConfirmDialog demos

### Additional UX Components
- **CommandPalette** (`components/layout/CommandPalette.tsx`): Global `Ctrl+K` search using cmdk — searches contacts, users, and navigates to settings pages
- **DatasetPage** (`components/settings/DatasetPage.tsx`): Shared template for all settings dataset pages with batch selection, export CSV, and CRUD
- **QuickPreviewPanel**: 400px right-side slide panel for record details

### Hooks
- `useKeyboardShortcuts`: Global `Ctrl+N` (new record), `Escape` (close sheets)
- `usePersistentFilters`: localStorage-backed filter state per module
- `useRowDensity`: localStorage-backed compact/comfortable row toggle

### Enterprise UX Patterns
- **Batch actions toolbar**: Fixed bottom bar on row selection with Export CSV and Delete Selected
- **Export**: CSV + print from dropdown in filter bar
- **Quick preview panel**: Click row to see full details in side panel without leaving the list
- **Row density toggle**: Compact (36px) / Comfortable (52px) stored in localStorage
- **Persistent filters**: Search text, type, and city filters saved per module in localStorage
- **Keyboard shortcuts**: `Ctrl+K` = command palette, `Ctrl+N` = new record, `Escape` = close
- **Sidebar Module Color-Coding**: Each nav item has a distinct color dot: Dashboard=slate, Contacts=blue, Users=violet, Settings=slate
- **Mobile sidebar overlay**: Hamburger menu on mobile with full navigation overlay, backdrop blur, Escape key dismiss, auto-close on navigation
- **Searchable Combobox**: Reusable `Combobox` component (`components/ui/combobox.tsx`) — Popover + search input + option list, supports `allowClear`, `required`, `name` (hidden input for form data), sublabels

## Design Language

- **Sidebar**: Rich navy OKLCH (`oklch(18% 0.03 255)`) with gradient accent on logo area, active item highlight with left border accent
- **Primary accent**: Blue (`#2563eb`)
- **Typography**: Plus Jakarta Sans (headings) + Inter (body/data)
- **Cards**: White with subtle border and shadow
- **Status badges**: Green=active, Gray=inactive, Red=blocked
- **Data tables**: Sortable, hover highlight, checkbox selection, action dropdown menus
- **Module colors**: Contacts=blue, Sales=emerald, Purchases=amber, HR=pink, Settings=slate
