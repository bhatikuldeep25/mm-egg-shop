# MM Egg Shop

Mobile-first internal shop desk for MM Egg Shop. This Phase 1 project keeps the internal menu, shop status, inventory, and ledger concepts separate so a customer-facing site can consume those modules later.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The workspace starts with no menu, inventory, sales, customers, expenses, or stock movements. Changes are stored only in this browser's `localStorage`; the partner switcher is a local demo control and does not provide accounts or shared storage.

The UI includes quick sale with recipe-based stock deductions, weighted-average stock-in, wastage, menu editing and compressed photo previews, credit balances and partial payments, expenses, shop open/close/chutti controls, dashboard analytics, browser-generated Excel/PDF downloads, and partner approval examples.

## Production setup

The frontend is currently a demo workspace; it does not yet authenticate against or sync records to Supabase. Do not use demo mode for live shop books. The schema and transaction RPCs are in [`supabase/schema.sql`](supabase/schema.sql); connect the UI to those RPCs and add the Supabase session/data-loading layer before production use.

1. Create a Supabase project and configure the Auth redirect URLs for the deployed app.
2. In Supabase Auth settings, disable public sign-ups and create exactly the two partner Auth accounts. Set each account's `display_name` user metadata before continuing.
3. Run the schema once in the Supabase SQL editor. It registers the first two Auth users as partners and creates no sample business records. Do not have unrelated Auth users in the project when bootstrapping; the application partner directory is capped at two.
4. Confirm the two partner names in `public.partners`, then add your actual menu and inventory records after the UI is connected to Supabase.
5. The schema creates a private `menu-covers` bucket and partner-only object policies. Store only object paths in `menu_items.cover_photo_path`.
6. Configure the environment variables from `.env.example` in your deployment provider. Never put a Supabase service-role key in the browser or commit secrets.
7. Before entering real shop data, replace the local-storage adapter with authenticated reads and the `create_sale`, `record_stock_purchase`, `record_wastage`, `record_udhar_payment`, `request_record_change`, `review_edit_request`, and `set_shop_status` RPCs. The current deployed UI does not connect to Supabase or sync data between browsers. The approval RPC performs supported record changes in one database transaction.

The supplied logo was inline in chat rather than a repository file, so the app currently uses a small bundled vector brand mark at `public/logo.svg`. Replace that file with the supplied logo artwork when it is available locally. The included `public/icon.svg` is the PWA icon.

## Stack

- Next.js App Router, TypeScript, and Tailwind CSS
- Framer Motion, Lucide, and Recharts
- Supabase client libraries (integration point), PostgreSQL/RLS schema
- ExcelJS and jsPDF for browser report downloads

## Scripts

```bash
npm run dev
npm run lint
npm run build
```
