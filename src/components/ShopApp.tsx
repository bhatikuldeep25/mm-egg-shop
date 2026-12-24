"use client";

import { AnimatePresence, motion, animate } from "framer-motion";
import {
  Activity, AlertTriangle, ArrowDownRight, ArrowUpRight, Banknote, Bell, CalendarDays,
  Check, ChevronDown, ChevronRight, CircleCheck, CircleDollarSign, Clock3, Download,
  FileSpreadsheet, FileText, HandCoins, History, Home, LayoutDashboard, Menu as MenuIcon,
  Package, PackagePlus, Plus, Search, ShoppingBag, ShoppingCart, SlidersHorizontal, Sparkles,
  Store, TrendingUp, Users, WalletCards, X, Zap,
} from "lucide-react";
import { Workbook } from "exceljs/dist/exceljs.min.js";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import Image from "next/image";
import { ChangeEvent, FormEvent, ReactNode, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  createInitialData, type Category, type Customer, type EditRequest, type Expense, type InventoryItem,
  type MenuItem, type PaymentMode, type Sale, type Section, type ShopData,
} from "@/lib/demo-data";
import { CategoryChart, HourlySalesChart, PaymentChart, RevenueChart, TopItemsChart } from "@/components/ShopCharts";

const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const inr = (amount: number) => currency.format(amount);
const navItems: { id: Section; label: string; icon: typeof Home; group: string }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, group: "SHOP" },
  { id: "sale", label: "Quick sale", icon: ShoppingCart, group: "SHOP" },
  { id: "inventory", label: "Inventory", icon: Package, group: "SHOP" },
  { id: "menu", label: "Menu manager", icon: ShoppingBag, group: "SHOP" },
  { id: "customers", label: "Udhar ledger", icon: HandCoins, group: "MANAGE" },
  { id: "expenses", label: "Expenses", icon: WalletCards, group: "MANAGE" },
  { id: "analytics", label: "Analytics", icon: Activity, group: "INSIGHTS" },
  { id: "reports", label: "Reports", icon: FileText, group: "INSIGHTS" },
  { id: "approvals", label: "Approvals", icon: Bell, group: "INSIGHTS" },
];
const categoryFilters = ["All", "Eggs", "Beverages", "Cigarettes", "Snacks"] as const;
const partnerNames = ["Kuldeep", "Manish"];
type StockHistoryEntry = { id: string; item: string; type: string; quantity: number; detail: string; date: string; partner: string; lossAmount?: number };
const initialStockHistory: StockHistoryEntry[] = [
  { id: "m1", item: "Raw Eggs", type: "Stock in", quantity: 120, detail: "Sharma Poultry · tray conversion", date: new Date().toISOString(), partner: "Kuldeep" },
  { id: "m2", item: "Raw Eggs", type: "Sale", quantity: -14, detail: "Auto-deduct · 9 transactions", date: new Date(Date.now() - 3_600_000).toISOString(), partner: "Manish" },
  { id: "m3", item: "Liberty", type: "Wastage", quantity: -2, detail: "Damaged pack", date: new Date(Date.now() - 86_400_000).toISOString(), partner: "Kuldeep", lossAmount: 8 },
];
const noSubscribe = () => () => {};
const clientHydrated = () => true;
const serverHydrated = () => false;

function loadDemoData(): ShopData {
  if (typeof window === "undefined") return createInitialData();
  try {
    const saved = window.localStorage.getItem("mm-egg-shop-demo-v1");
    return saved ? { ...createInitialData(), ...(JSON.parse(saved) as Partial<ShopData>) } : createInitialData();
  } catch (error) {
    console.error("Could not load saved demo workspace.", error);
    return createInitialData();
  }
}

function loadStockHistory(): StockHistoryEntry[] {
  if (typeof window === "undefined") return initialStockHistory;
  try {
    const saved = window.localStorage.getItem("mm-egg-shop-stock-history-v1");
    return saved ? JSON.parse(saved) as StockHistoryEntry[] : initialStockHistory;
  } catch (error) {
    console.error("Could not load stock movement history.", error);
    return initialStockHistory;
  }
}

function Counter({ value, money = true }: { value: number; money?: boolean }) {
  const [text, setText] = useState(money ? inr(0) : "0");
  useEffect(() => {
    const controls = animate(0, value, {
      duration: 0.75,
      ease: "easeOut",
      onUpdate: (current) => setText(money ? inr(current) : Math.round(current).toLocaleString("en-IN")),
    });
    return () => controls.stop();
  }, [value, money]);
  return <span>{text}</span>;
}

function Modal({ title, description, onClose, children, wide = false }: { title: string; description?: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  return (
    <AnimatePresence>
      <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
        <motion.section className="modal" style={wide ? { width: "min(560px,100%)" } : undefined} initial={{ y: 22, opacity: 0, scale: 0.98 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 15, opacity: 0, scale: 0.99 }} transition={{ type: "spring", damping: 26, stiffness: 280 }}>
          <div className="modal-header">
            <div><h3>{title}</h3>{description && <p>{description}</p>}</div>
            <button type="button" className="modal-close" aria-label="Close dialog" onClick={onClose}><X size={14} /></button>
          </div>
          {children}
        </motion.section>
      </motion.div>
    </AnimatePresence>
  );
}

function PageHeader({ eyebrow, title, description, actions }: { eyebrow: string; title: string; description: string; actions?: ReactNode }) {
  return (
    <div className="page-heading">
      <div><div className="eyebrow">{eyebrow}</div><h1 className="page-title">{title}</h1><p className="page-description">{description}</p></div>
      {actions && <div className="page-actions">{actions}</div>}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, note, positive, accent, money = true }: { icon: typeof Home; label: string; value: number; note: string; positive?: boolean; accent?: string; money?: boolean }) {
  return (
    <motion.div className="card kpi-card" initial={{ opacity: 0, y: 9 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.32 }}>
      <div className="kpi-icon" style={accent ? { color: accent, background: `${accent}18` } : undefined}><Icon size={15} /></div>
      <div className="kpi-label">{label}</div><div className="kpi-value"><Counter value={value} money={money} /></div>
      <div className="kpi-foot">{positive ? <ArrowUpRight size={12} className="positive" /> : <ArrowDownRight size={12} className="negative" />}<span className={positive ? "positive" : "negative"}>{note}</span><span>vs last week</span></div>
    </motion.div>
  );
}

export default function ShopApp() {
  const [data, setData] = useState<ShopData>(loadDemoData);
  const ready = useSyncExternalStore(noSubscribe, clientHydrated, serverHydrated);
  const [section, setSection] = useState<Section>("overview");
  const [partner, setPartner] = useState("Kuldeep");
  const [toast, setToast] = useState("");
  const [moreOpen, setMoreOpen] = useState(false);
  const [dialog, setDialog] = useState<"purchase" | "wastage" | "new-stock" | "expense" | "customer" | "payment" | "menu" | "chutti" | "change-request" | null>(null);
  const [saleCategory, setSaleCategory] = useState<(typeof categoryFilters)[number]>("All");
  const [saleSearch, setSaleSearch] = useState("");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [paymentMode, setPaymentMode] = useState<PaymentMode>("Cash");
  const [saleCustomer, setSaleCustomer] = useState("");
  const [customerFilter, setCustomerFilter] = useState<"All" | "Pending Only" | "Settled">("All");
  const [customerSort, setCustomerSort] = useState<"due" | "oldest">("due");
  const [selectedCustomer, setSelectedCustomer] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [reportRange, setReportRange] = useState("month");
  const [customStart, setCustomStart] = useState(new Date().toISOString().slice(0, 10));
  const [customEnd, setCustomEnd] = useState(new Date().toISOString().slice(0, 10));
  const [stockHistory, setStockHistory] = useState<StockHistoryEntry[]>(loadStockHistory);
  const [selectedMenu, setSelectedMenu] = useState<MenuItem | null>(null);
  const [newMenuPhoto, setNewMenuPhoto] = useState<string>();
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const [logoAvailable, setLogoAvailable] = useState(true);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem("mm-egg-shop-demo-v1", JSON.stringify(data));
    } catch (error) {
      console.error("Could not persist demo workspace.", error);
      showToast("Browser storage is full; this change may not persist.");
    }
  }, [data, ready]);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem("mm-egg-shop-stock-history-v1", JSON.stringify(stockHistory));
    } catch (error) {
      console.error("Could not persist stock movement history.", error);
    }
  }, [ready, stockHistory]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function showToast(message: string) { setToast(message); }
  function updateData(updater: (current: ShopData) => ShopData) { setData((current) => updater(current)); }
  function switchSection(next: Section) { setSection(next); setMoreOpen(false); }

  const todaySales = data.sales.filter((sale) => new Date(sale.date).toDateString() === new Date().toDateString());
  const todayRevenue = todaySales.reduce((sum, sale) => sum + sale.total, 0);
  const todayCogs = todaySales.reduce((sum, sale) => sum + sale.lines.reduce((cost, line) => cost + line.cost * line.quantity, 0), 0);
  const todayExpense = data.expenses.filter((expense) => new Date(expense.date).toDateString() === new Date().toDateString()).reduce((sum, expense) => sum + expense.amount, 0);
  const pendingDue = data.customers.reduce((sum, customer) => sum + customer.due, 0);
  const wastageLoss = stockHistory.filter((item) => item.type === "Wastage").reduce((sum, item) => sum + (item.lossAmount ?? Math.abs(item.quantity) * (data.inventory.find((stock) => stock.name === item.item)?.unitCost ?? 0)), 0);
  const pendingCount = data.editRequests.filter((request) => request.status === "pending" && request.requester !== partner).length;
  const lowStock = data.inventory.filter((item) => item.quantity <= item.minimum);
  const activeMenu = data.menu.filter((item) => item.active);
  const allSales = [...data.sales].sort((a, b) => b.date.localeCompare(a.date));
  const pageInfo = navItems.find((item) => item.id === section);
  const reportBounds = useMemo(() => {
    const now = new Date();
    const end = new Date(now);
    end.setHours(23, 59, 59, 999);
    let start = new Date(now);
    start.setHours(0, 0, 0, 0);
    if (reportRange === "yesterday") { start.setDate(start.getDate() - 1); end.setDate(end.getDate() - 1); }
    if (reportRange === "last7") start.setDate(start.getDate() - 6);
    if (reportRange === "month") start = new Date(now.getFullYear(), now.getMonth(), 1);
    if (reportRange === "lastMonth") {
      start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      end.setTime(new Date(now.getFullYear(), now.getMonth(), 1).getTime() - 1);
    }
    if (reportRange === "custom") {
      start = customStart ? new Date(`${customStart}T00:00:00`) : new Date(0);
      end.setTime(customEnd ? new Date(`${customEnd}T23:59:59.999`).getTime() : now.getTime());
    }
    return { start, end };
  }, [reportRange, customEnd, customStart]);
  const reportSales = useMemo(() => data.sales.filter((sale) => {
    const date = new Date(sale.date);
    return date >= reportBounds.start && date <= reportBounds.end;
  }), [data.sales, reportBounds]);
  const reportPurchases = useMemo(() => data.purchases.filter((purchase) => {
    const date = new Date(purchase.date);
    return date >= reportBounds.start && date <= reportBounds.end;
  }), [data.purchases, reportBounds]);
  const reportExpenses = useMemo(() => data.expenses.filter((expense) => {
    const date = new Date(expense.date);
    return date >= reportBounds.start && date <= reportBounds.end;
  }), [data.expenses, reportBounds]);
  const reportRevenue = reportSales.reduce((sum, sale) => sum + sale.total, 0);
  const reportCogs = reportSales.reduce((sum, sale) => sum + sale.lines.reduce((cost, line) => cost + line.cost * line.quantity, 0), 0);
  const reportExpenseTotal = reportExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const reportWastage = stockHistory.filter((item) => {
    const date = new Date(item.date);
    return item.type === "Wastage" && date >= reportBounds.start && date <= reportBounds.end;
  }).reduce((sum, item) => sum + (item.lossAmount ?? Math.abs(item.quantity) * (data.inventory.find((stock) => stock.name === item.item)?.unitCost ?? 0)), 0);

  function addToCart(item: MenuItem) {
    const count = (cart[item.id] ?? 0) + 1;
    const inventoryItem = data.inventory.find((stock) => stock.id === item.stockId);
    if (!inventoryItem || inventoryItem.quantity < count * item.recipeQty) {
      showToast(`Not enough ${inventoryItem?.name ?? "stock"} available.`);
      return;
    }
    setCart((current) => ({ ...current, [item.id]: count }));
  }
  function changeCart(itemId: string, delta: number) {
    setCart((current) => {
      const item = data.menu.find((menuItem) => menuItem.id === itemId);
      const next = Math.max(0, (current[itemId] ?? 0) + delta);
      if (item && next * item.recipeQty > (data.inventory.find((stock) => stock.id === item.stockId)?.quantity ?? 0)) {
        showToast("There is not enough stock to add another.");
        return current;
      }
      const changed = { ...current };
      if (next === 0) delete changed[itemId];
      else changed[itemId] = next;
      return changed;
    });
  }
  function completeSale() {
    const lines = Object.entries(cart).flatMap(([id, quantity]) => {
      const item = data.menu.find((menuItem) => menuItem.id === id);
      return item ? [{ itemId: item.id, name: item.name, quantity, price: item.price, cost: item.cost }] : [];
    });
    if (!lines.length) { showToast("Add an item before completing the sale."); return; }
    const requiredStock = new Map<string, number>();
    lines.forEach((line) => {
      const item = data.menu.find((menuItem) => menuItem.id === line.itemId);
      if (item) requiredStock.set(item.stockId, (requiredStock.get(item.stockId) ?? 0) + line.quantity * item.recipeQty);
    });
    const missingStock = [...requiredStock].find(([stockId, needed]) => needed > (data.inventory.find((stock) => stock.id === stockId)?.quantity ?? 0));
    if (missingStock) {
      const stockName = data.inventory.find((stock) => stock.id === missingStock[0])?.name ?? "inventory";
      showToast(`Not enough ${stockName} available.`);
      return;
    }
    if (paymentMode === "Udhar" && !saleCustomer) { showToast("Select a customer for an udhar sale."); return; }
    const total = lines.reduce((sum, line) => sum + line.quantity * line.price, 0);
    const newSale: Sale = { id: `MM-${Date.now().toString().slice(-5)}`, date: new Date().toISOString(), partner, payment: paymentMode, customerId: paymentMode === "Udhar" ? saleCustomer : undefined, lines, total };
    updateData((current) => {
      const newInventory = current.inventory.map((stock) => {
        const used = lines.reduce((sum, line) => {
          const menuItem = current.menu.find((item) => item.id === line.itemId);
          return sum + (menuItem?.stockId === stock.id ? line.quantity * (menuItem.recipeQty || 1) : 0);
        }, 0);
        return used ? { ...stock, quantity: stock.quantity - used } : stock;
      });
      const customer = paymentMode === "Udhar" ? current.customers.find((entry) => entry.id === saleCustomer) : undefined;
      return {
        ...current,
        inventory: newInventory,
        sales: [newSale, ...current.sales],
        customers: customer ? current.customers.map((entry) => entry.id === customer.id ? { ...entry, due: entry.due + total, oldestDays: entry.oldestDays || 0 } : entry) : current.customers,
        creditEntries: customer ? [{ id: `ce-${Date.now()}`, customerId: customer.id, date: newSale.date, type: "Sale", description: lines.map((line) => `${line.quantity} × ${line.name}`).join(" · "), amount: total, partner, saleId: newSale.id }, ...current.creditEntries] : current.creditEntries,
      };
    });
    setStockHistory((history) => [...lines.map((line) => {
      const item = data.menu.find((menuItem) => menuItem.id === line.itemId);
      const stock = data.inventory.find((entry) => entry.id === item?.stockId);
      return { id: `sale-${newSale.id}-${line.itemId}`, item: stock?.name ?? line.name, type: "Sale", quantity: -(line.quantity * (item?.recipeQty ?? 1)), detail: `Auto-deduct · ${newSale.id}`, date: newSale.date, partner };
    }), ...history]);
    setCart({});
    setSaleCustomer("");
    setPaymentMode("Cash");
    showToast(`Sale completed · ${inr(total)}`);
  }

  function submitPurchase(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const itemId = String(form.get("item"));
    const stockItem = data.inventory.find((item) => item.id === itemId);
    const quantity = Number(form.get("quantity"));
    const amount = Number(form.get("amount"));
    const unit = String(form.get("unit"));
    if (!stockItem || quantity <= 0 || amount <= 0) { showToast("Enter a valid quantity and total cost."); return; }
    if (unit === "tray" && !stockItem.name.toLowerCase().includes("egg")) { showToast("Tray conversion is only available for eggs."); return; }
    if ((unit === "pack10" || unit === "pack20") && stockItem.unit !== "sticks") { showToast("Pack conversion is only available for stick inventory."); return; }
    const multiplier = unit === "tray" ? 30 : unit === "pack10" ? 10 : unit === "pack20" ? 20 : 1;
    const baseQuantity = quantity * multiplier;
    const purchase = { id: `P-${Date.now()}`, item: stockItem.name, quantity: baseQuantity, unit: stockItem.unit, total: amount, supplier: String(form.get("supplier") || "—"), date: new Date().toISOString() };
    updateData((current) => ({
      ...current,
      inventory: current.inventory.map((item) => item.id !== itemId ? item : {
        ...item,
        quantity: item.quantity + baseQuantity,
        unitCost: ((item.quantity * item.unitCost) + amount) / (item.quantity + baseQuantity),
      }),
      purchases: [purchase, ...current.purchases],
    }));
    setStockHistory((history) => [{ id: purchase.id, item: stockItem.name, type: "Stock in", quantity: baseQuantity, detail: `${purchase.supplier} · ${inr(amount)}`, date: purchase.date, partner }, ...history]);
    setDialog(null);
    showToast(`${baseQuantity} ${stockItem.unit} added to stock.`);
  }

  function submitWastage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const itemId = String(form.get("item"));
    const quantity = Number(form.get("quantity"));
    const reason = String(form.get("reason") || "Wastage");
    const stockItem = data.inventory.find((item) => item.id === itemId);
    if (!stockItem || quantity <= 0 || quantity > stockItem.quantity) { showToast("Enter a quantity available in stock."); return; }
    const date = new Date().toISOString();
    updateData((current) => ({ ...current, inventory: current.inventory.map((item) => item.id === itemId ? { ...item, quantity: item.quantity - quantity } : item) }));
    setStockHistory((history) => [{ id: `w-${Date.now()}`, item: stockItem.name, type: "Wastage", quantity: -quantity, detail: reason, date, partner, lossAmount: quantity * stockItem.unitCost }, ...history]);
    setDialog(null);
    showToast("Wastage logged and inventory updated.");
  }

  function submitInventoryItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name")).trim();
    const unit = String(form.get("unit"));
    const quantity = Number(form.get("quantity") || 0);
    const unitCost = Number(form.get("unitCost") || 0);
    const minimum = Number(form.get("minimum") || 0);
    if (!name || data.inventory.some((item) => item.name.toLowerCase() === name.toLowerCase()) || quantity < 0 || unitCost < 0 || minimum < 0) {
      showToast("Use a unique item name and valid stock values.");
      return;
    }
    const item: InventoryItem = { id: `stock-${Date.now()}`, name, unit, quantity, unitCost, minimum, emoji: "📦" };
    const purchase = quantity > 0 ? { id: `P-${Date.now()}`, item: name, quantity, unit, total: quantity * unitCost, supplier: "Opening stock", date: new Date().toISOString() } : undefined;
    updateData((current) => ({ ...current, inventory: [...current.inventory, item], purchases: purchase ? [purchase, ...current.purchases] : current.purchases }));
    if (purchase) setStockHistory((history) => [{ id: purchase.id, item: name, type: "Stock in", quantity, detail: `Opening stock · ${inr(purchase.total)}`, date: purchase.date, partner }, ...history]);
    setDialog(null);
    showToast(`${name} added to inventory.`);
  }

  function submitExpense(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const expense: Expense = {
      id: `E-${Date.now()}`, title: String(form.get("title")), category: String(form.get("category")),
      amount: Number(form.get("amount")), mode: String(form.get("mode")) as "Cash" | "UPI",
      date: new Date().toISOString(), partner,
    };
    if (!expense.title || expense.amount <= 0) { showToast("Add a title and an amount greater than zero."); return; }
    updateData((current) => ({ ...current, expenses: [expense, ...current.expenses] }));
    setDialog(null);
    showToast("Expense saved.");
  }

  function submitCustomer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name")).trim();
    const phone = String(form.get("phone")).replace(/\D/g, "");
    if (!name || phone.length < 10) { showToast("Enter a name and a valid phone number."); return; }
    const customer: Customer = { id: `c-${Date.now()}`, name, phone: phone.slice(-10), tag: String(form.get("tag") || "Local"), due: 0, oldestDays: 0 };
    updateData((current) => ({ ...current, customers: [customer, ...current.customers] }));
    setSaleCustomer(customer.id);
    setSelectedCustomer(customer.id);
    setDialog(null);
    showToast(`${name} added to customers.`);
  }

  function submitPayment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const customer = data.customers.find((entry) => entry.id === selectedCustomer);
    if (!customer) return;
    const form = new FormData(event.currentTarget);
    const amount = Number(form.get("amount"));
    const mode = String(form.get("mode")) as "Cash" | "UPI";
    if (amount <= 0 || amount > customer.due) { showToast("Payment must be greater than zero and no more than the pending due."); return; }
    const date = new Date().toISOString();
    updateData((current) => ({
      ...current,
      customers: current.customers.map((item) => item.id === customer.id ? { ...item, due: item.due - amount, oldestDays: item.due === amount ? 0 : item.oldestDays } : item),
      creditEntries: [{ id: `pay-${Date.now()}`, customerId: customer.id, date, type: "Payment", description: `${mode} payment received`, amount, mode, partner }, ...current.creditEntries],
    }));
    setDialog(null);
    showToast(`${inr(amount)} payment recorded for ${customer.name}.`);
  }

  function submitMenuItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name")).trim();
    const price = Number(form.get("price"));
    const cost = Number(form.get("cost"));
    const stockId = String(form.get("stockId"));
    if (!name || price <= 0 || cost < 0 || !stockId) { showToast("Check item name, price, cost, and stock recipe."); return; }
    const item: MenuItem = {
      id: selectedMenu?.id ?? `item-${Date.now()}`, name, price, cost,
      category: String(form.get("category")) as Category,
      stockId, recipeQty: Math.max(1, Number(form.get("recipeQty"))), emoji: selectedMenu?.emoji ?? "🍽️", active: selectedMenu?.active ?? true, photo: selectedMenu?.photo ?? newMenuPhoto,
    };
    updateData((current) => ({ ...current, menu: selectedMenu ? current.menu.map((entry) => entry.id === item.id ? item : entry) : [...current.menu, item] }));
    setDialog(null);
    setSelectedMenu(null);
    setNewMenuPhoto(undefined);
    showToast(selectedMenu ? "Menu item updated." : "Menu item added.");
  }

  async function compressPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { showToast("Choose an image file."); return; }
    const source = URL.createObjectURL(file);
    const image = new window.Image();
    image.onload = () => {
      const scale = Math.min(1, 800 / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
      const photo = canvas.toDataURL("image/webp", 0.76);
      if (selectedMenu) setSelectedMenu({ ...selectedMenu, photo });
      else setNewMenuPhoto(photo);
      URL.revokeObjectURL(source);
      showToast("Cover image compressed and previewed.");
    };
    image.onerror = () => { URL.revokeObjectURL(source); showToast("Could not read that image."); };
    image.src = source;
  }

  function requestEdit(sale: Sale) {
    if (sale.partner !== partner) { showToast("You can only request changes to your own entries."); return; }
    setSelectedSale(sale);
    setDialog("change-request");
  }

  function submitSaleChangeRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const sale = selectedSale;
    if (!sale) return;
    const form = new FormData(event.currentTarget);
    const quantity = Number(form.get("quantity"));
    const reason = String(form.get("reason") || "").trim();
    if (!Number.isInteger(quantity) || quantity <= 0 || !reason) { showToast("Enter a positive quantity and a reason."); return; }
    const lines = sale.lines.map((line, index) => index === 0 ? { ...line, quantity } : line);
    const nextSale: Sale = { ...sale, lines, total: lines.reduce((sum, line) => sum + line.quantity * line.price, 0) };
    const request: EditRequest = {
      id: `r-${Date.now()}`, title: `Sale #${sale.id}`,
      detail: `${reason} · ${sale.lines[0].name} ${sale.lines[0].quantity} → ${quantity} · ${inr(sale.total)} → ${inr(nextSale.total)}`,
      requester: partner, date: new Date().toISOString(), amount: nextSale.total, status: "pending", action: "edit", oldSale: sale, newSale: nextSale,
    };
    updateData((current) => ({ ...current, editRequests: [request, ...current.editRequests] }));
    setDialog(null);
    setSelectedSale(null);
    showToast("Edit request sent to your partner for approval.");
  }

  function requestSaleDelete(sale: Sale) {
    if (sale.partner !== partner) { showToast("You can only request changes to your own entries."); return; }
    const request: EditRequest = {
      id: `r-${Date.now()}`, title: `Delete sale #${sale.id}`, detail: `Delete request · ${sale.lines.map((line) => `${line.quantity} × ${line.name}`).join(" · ")} · ${inr(sale.total)}`,
      requester: partner, date: new Date().toISOString(), amount: sale.total, status: "pending", action: "delete", oldSale: sale,
    };
    updateData((current) => ({ ...current, editRequests: [request, ...current.editRequests] }));
    showToast("Delete request sent to your partner for approval.");
  }

  function reviewRequest(requestId: string, approved: boolean) {
    const request = data.editRequests.find((entry) => entry.id === requestId);
    if (!request || request.requester === partner) { showToast("Only the other partner can review this request."); return; }
    if (approved && request.oldSale) {
      const oldNeeds = new Map<string, number>();
      const newNeeds = new Map<string, number>();
      request.oldSale.lines.forEach((line) => {
        const item = data.menu.find((menuItem) => menuItem.id === line.itemId);
        if (item) oldNeeds.set(item.stockId, (oldNeeds.get(item.stockId) ?? 0) + line.quantity * item.recipeQty);
      });
      request.newSale?.lines.forEach((line) => {
        const item = data.menu.find((menuItem) => menuItem.id === line.itemId);
        if (item) newNeeds.set(item.stockId, (newNeeds.get(item.stockId) ?? 0) + line.quantity * item.recipeQty);
      });
      const insufficient = data.inventory.find((stock) => stock.quantity + (oldNeeds.get(stock.id) ?? 0) - (newNeeds.get(stock.id) ?? 0) < 0);
      if (insufficient) { showToast(`Cannot approve: not enough ${insufficient.name} in stock.`); return; }
      const customerDelta = request.newSale && request.newSale.payment === "Udhar" ? request.newSale.total : 0;
      const oldDue = request.oldSale.payment === "Udhar" ? request.oldSale.total : 0;
      updateData((current) => ({
        ...current,
        inventory: current.inventory.map((stock) => ({ ...stock, quantity: stock.quantity + (oldNeeds.get(stock.id) ?? 0) - (newNeeds.get(stock.id) ?? 0) })),
        sales: request.action === "delete" ? current.sales.filter((sale) => sale.id !== request.oldSale?.id) : current.sales.map((sale) => sale.id === request.oldSale?.id && request.newSale ? request.newSale : sale),
        customers: current.customers.map((customer) => {
          const wasCustomer = customer.id === request.oldSale?.customerId && oldDue > 0;
          const nowCustomer = customer.id === request.newSale?.customerId && customerDelta > 0;
          return wasCustomer || nowCustomer ? { ...customer, due: Math.max(0, customer.due - (wasCustomer ? oldDue : 0) + (nowCustomer ? customerDelta : 0)) } : customer;
        }),
        creditEntries: [
          ...(request.newSale?.payment === "Udhar" && request.newSale.customerId ? [{
            id: `audit-credit-${request.id}`, customerId: request.newSale.customerId, date: new Date().toISOString(),
            type: "Sale" as const, description: request.newSale.lines.map((line) => `${line.quantity} × ${line.name}`).join(" · "),
            amount: request.newSale.total, partner, saleId: request.newSale.id,
          }] : []),
          ...current.creditEntries.filter((entry) => entry.saleId !== request.oldSale?.id),
        ],
        editRequests: current.editRequests.map((entry) => entry.id === requestId ? { ...entry, status: "approved" } : entry),
      }));
      setStockHistory((history) => [...data.inventory.flatMap((stock) => {
        const delta = (oldNeeds.get(stock.id) ?? 0) - (newNeeds.get(stock.id) ?? 0);
        return delta ? [{ id: `approval-${request.id}-${stock.id}`, item: stock.name, type: "Adjustment", quantity: delta, detail: `Approved ${request.action} · ${request.title}`, date: new Date().toISOString(), partner }] : [];
      }), ...history]);
    } else {
      updateData((current) => ({ ...current, editRequests: current.editRequests.map((entry) => entry.id === requestId ? { ...entry, status: approved ? "approved" : "rejected" } : entry) }));
    }
    showToast(approved ? "Request approved and recorded in the audit trail." : "Request rejected and recorded in the audit trail.");
  }

  function toggleShopStatus() {
    updateData((current) => ({ ...current, shopStatus: current.shopStatus === "Open" ? "Closed" : "Open" }));
    showToast(data.shopStatus === "Open" ? "Shop closed · closing time recorded." : "Shop opened · opening time recorded.");
  }

  function submitChutti(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const reason = String(new FormData(event.currentTarget).get("reason") || "").trim();
    if (!reason) { showToast("Add a short reason for the holiday."); return; }
    updateData((current) => ({ ...current, shopStatus: "Closed" }));
    setDialog(null);
    showToast(`Full-day chutti recorded · ${reason}`);
  }

  async function exportExcel() {
    const workbook = new Workbook();
    workbook.creator = "MM Egg Shop";
    workbook.created = new Date();
    const summary = workbook.addWorksheet("Summary");
    summary.addRows([
      ["MM EGG SHOP", "Shop Management Report"],
      ["Generated", new Date().toLocaleString("en-IN")],
      ["Total sales", reportRevenue],
      ["Stock cost (COGS)", reportCogs],
      ["Expenses", reportExpenseTotal],
      ["Wastage", reportWastage],
      ["Pending udhar", pendingDue],
    ]);
    const salesSheet = workbook.addWorksheet("Sales Detail");
    salesSheet.addRow(["Sale ID", "Date", "Partner", "Payment", "Items", "Total"]);
    reportSales.forEach((sale) => salesSheet.addRow([sale.id, new Date(sale.date).toLocaleString("en-IN"), sale.partner, sale.payment, sale.lines.map((line) => `${line.quantity} × ${line.name}`).join(", "), sale.total]));
    const purchaseSheet = workbook.addWorksheet("Stock Purchases");
    purchaseSheet.addRow(["Date", "Item", "Quantity", "Unit", "Total cost", "Supplier"]);
    reportPurchases.forEach((purchase) => purchaseSheet.addRow([new Date(purchase.date).toLocaleString("en-IN"), purchase.item, purchase.quantity, purchase.unit, purchase.total, purchase.supplier]));
    const expenseSheet = workbook.addWorksheet("Expenses & Wastage");
    expenseSheet.addRow(["Date", "Type", "Description", "Amount", "Partner"]);
    reportExpenses.forEach((expense) => expenseSheet.addRow([new Date(expense.date).toLocaleDateString("en-IN"), expense.category, expense.title, expense.amount, expense.partner]));
    stockHistory.filter((item) => item.type === "Wastage" && new Date(item.date) >= reportBounds.start && new Date(item.date) <= reportBounds.end).forEach((item) => expenseSheet.addRow([new Date(item.date).toLocaleDateString("en-IN"), "Wastage", `${item.item} · ${item.detail}`, item.lossAmount ?? Math.abs(item.quantity) * (data.inventory.find((stock) => stock.name === item.item)?.unitCost ?? 0), item.partner]));
    const udhar = workbook.addWorksheet("Udhar Pending");
    udhar.addRow(["Customer", "Phone", "Tag", "Pending due"]);
    data.customers.forEach((customer) => udhar.addRow([customer.name, customer.phone, customer.tag, customer.due]));
    const attendance = workbook.addWorksheet("Shop Attendance");
    attendance.addRow(["Date", "Status", "Partner"]);
    for (let offset = 0; offset < 14; offset += 1) attendance.addRow([new Date(Date.now() - offset * 86400000).toLocaleDateString("en-IN"), offset === 2 ? "Chutti" : "Open", offset % 2 ? "Manish" : "Kuldeep"]);
    workbook.eachSheet((sheet) => {
      sheet.columns.forEach((column) => { column.width = 20; });
      sheet.getRow(1).font = { bold: true, color: { argb: "FFFFC107" } };
    });
    const buffer = await workbook.xlsx.writeBuffer();
    downloadBlob(new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), "mm-egg-shop-report.xlsx");
    showToast("Excel report downloaded.");
  }

  function exportPdf() {
    const pdf = new jsPDF();
    pdf.setFillColor(10, 10, 10);
    pdf.rect(0, 0, 210, 297, "F");
    pdf.setFillColor(255, 193, 7);
    pdf.roundedRect(14, 15, 15, 15, 4, 4, "F");
    pdf.setTextColor(25, 20, 10);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(15);
    pdf.text("MM", 17.1, 25);
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(17);
    pdf.text("MM Egg Shop", 35, 22);
    pdf.setTextColor(166, 166, 174);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.text("Fresh · Healthy · Delicious", 35, 28);
    pdf.text(`Management report · ${reportBounds.start.toLocaleDateString("en-IN")} – ${reportBounds.end.toLocaleDateString("en-IN")}`, 14, 42);
    const totalSales = reportRevenue;
    const totalCogs = reportCogs;
    const expenses = reportExpenseTotal;
    const net = totalSales - totalCogs - expenses - reportWastage;
    autoTable(pdf, {
      startY: 49, theme: "grid",
      head: [["Sales", "COGS", "Expenses", "Wastage", "Net profit"]],
      body: [[inr(totalSales), inr(totalCogs), inr(expenses), inr(reportWastage), inr(net)]],
      styles: { fillColor: [24, 24, 24], textColor: [245, 245, 245], lineColor: [53, 48, 34], fontSize: 9 },
      headStyles: { fillColor: [42, 37, 22], textColor: [255, 193, 7] },
    });
    autoTable(pdf, {
      startY: 82, head: [["Sale", "Date", "Partner", "Payment", "Amount"]],
      body: reportSales.slice(0, 18).map((sale) => [sale.id, new Date(sale.date).toLocaleDateString("en-IN"), sale.partner, sale.payment, inr(sale.total)]),
      theme: "grid", styles: { fillColor: [18, 18, 18], textColor: [225, 225, 230], lineColor: [45, 45, 45], fontSize: 8 },
      headStyles: { fillColor: [35, 35, 35], textColor: [255, 193, 7] },
    });
    const reportTable = (head: string[], rows: (string | number)[][]) => {
      const startY = ((pdf as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 82) + 8;
      autoTable(pdf, {
        startY, head: [head], body: rows, theme: "grid",
        styles: { fillColor: [18, 18, 18], textColor: [225, 225, 230], lineColor: [45, 45, 45], fontSize: 8 },
        headStyles: { fillColor: [35, 35, 35], textColor: [255, 193, 7] },
      });
    };
    reportTable(["Stock item", "Quantity", "Total cost", "Supplier"], reportPurchases.slice(0, 12).map((purchase) => [purchase.item, `${purchase.quantity} ${purchase.unit}`, inr(purchase.total), purchase.supplier]));
    reportTable(["Expense / loss", "Date", "Category", "Amount"], [
      ...reportExpenses.slice(0, 12).map((expense) => [expense.title, new Date(expense.date).toLocaleDateString("en-IN"), expense.category, inr(expense.amount)]),
      ...stockHistory.filter((item) => item.type === "Wastage" && new Date(item.date) >= reportBounds.start && new Date(item.date) <= reportBounds.end).slice(0, 8).map((item) => [item.detail, new Date(item.date).toLocaleDateString("en-IN"), `Wastage · ${item.item}`, inr(item.lossAmount ?? 0)]),
    ]);
    reportTable(["Customer", "Phone", "Tag", "Pending due"], data.customers.filter((customer) => customer.due > 0).map((customer) => [customer.name, customer.phone, customer.tag, inr(customer.due)]));
    reportTable(["Date", "Shop status", "Recorded by"], [[new Date().toLocaleDateString("en-IN"), data.shopStatus, partner]]);
    const y = (pdf as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 82;
    pdf.setTextColor(125, 125, 132);
    pdf.setFontSize(8);
    pdf.text(`Pending udhar: ${inr(pendingDue)}   ·   Generated for MM Egg Shop partners`, 14, Math.min(286, y + 12));
    pdf.save("mm-egg-shop-report.pdf");
    showToast("Branded PDF report downloaded.");
  }

  const filteredMenu = activeMenu.filter((item) =>
    (saleCategory === "All" || item.category === saleCategory) &&
    `${item.name} ${item.category}`.toLowerCase().includes(saleSearch.toLowerCase()),
  );
  const cartTotal = data.menu.reduce((sum, item) => sum + item.price * (cart[item.id] ?? 0), 0);
  const filteredCustomers = data.customers.filter((customer) =>
    (customerFilter === "All" || (customerFilter === "Pending Only" ? customer.due > 0 : customer.due === 0)) &&
    `${customer.name} ${customer.phone} ${customer.tag}`.toLowerCase().includes(search.toLowerCase()),
  ).sort((a, b) => customerSort === "due" ? b.due - a.due : b.oldestDays - a.oldestDays);

  if (!ready) return <div className="app-shell"><div className="content"><div className="skeleton" style={{ height: 45, width: 220, marginBottom: 22 }} /><div className="kpi-grid">{[1, 2, 3, 4].map((item) => <div key={item} className="skeleton" style={{ height: 121 }} />)}</div><div className="skeleton" style={{ height: 320 }} /></div></div>;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark">{logoAvailable ? <Image src="/logo.svg" alt="MM Egg Shop" width={40} height={40} style={{ width: 40, height: 40, objectFit: "cover", borderRadius: 13 }} onError={() => setLogoAvailable(false)} /> : "🥚"}</div><div><div className="brand-title">MM Egg Shop</div><div className="brand-subtitle">Fresh · Healthy · Delicious</div></div></div>
        {["SHOP", "MANAGE", "INSIGHTS"].map((group) => (
          <div key={group} style={{ marginBottom: 18 }}>
            <div className="nav-label">{group}</div><div className="nav-list">
              {navItems.filter((item) => item.group === group).map(({ id, label, icon: Icon }) => (
                <button key={id} type="button" className={`nav-item ${section === id ? "active" : ""}`} onClick={() => switchSection(id)}>
                  <Icon size={15} strokeWidth={1.8} /><span>{label}</span>{id === "approvals" && pendingCount > 0 && <span className="nav-count">{pendingCount}</span>}
                </button>
              ))}
            </div>
          </div>
        ))}
        <div className="sidebar-bottom">
          <div className="partner-card"><div className="avatar">{partner.slice(0, 1)}</div><div className="partner-copy"><div className="partner-name">{partner} <span style={{ color: "#717178", fontWeight: 400 }}>· Partner</span></div><div className="partner-role">Demo workspace</div></div><button type="button" className="partner-switch" title="Switch demo partner" onClick={() => setPartner((current) => current === partnerNames[0] ? partnerNames[1] : partnerNames[0])}><ChevronDown size={13} /></button></div>
          <div className="sidebar-footnote">Demo mode · This browser only<br />Production Supabase setup in README</div>
        </div>
      </aside>

      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumbs">MM Egg Shop <ChevronRight size={12} style={{ verticalAlign: "middle", margin: "0 6px" }} /> <strong>{pageInfo?.label ?? "Overview"}</strong></div>
          <div className="topbar-actions"><div className="today-tag"><span className="live-dot" />{data.shopStatus === "Open" ? "Shop open" : "Shop closed"}<span style={{ color: "#59595f", margin: "0 3px" }}>·</span>{new Date().toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}</div>
            <button type="button" className="icon-button" aria-label="Approvals" onClick={() => switchSection("approvals")}><Bell size={15} />{pendingCount > 0 && <span className="notification-dot" />}</button>
            <button type="button" className="icon-button" title="Switch demo partner" onClick={() => setPartner((current) => current === partnerNames[0] ? partnerNames[1] : partnerNames[0])}><span style={{ fontSize: 10, fontWeight: 700 }}>{partner[0]}</span></button>
          </div>
        </header>

        <main className="content">
          <AnimatePresence mode="wait">
            <motion.div key={section} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: .18 }}>
              {section === "overview" && (
                <>
                  <PageHeader eyebrow="SHOP DASHBOARD · TODAY" title="Good morning, partner" description="Here’s how MM Egg Shop is doing today." actions={<><button type="button" className="button" onClick={() => switchSection("reports")}><CalendarDays size={13} /> Reports</button><button type="button" className="button primary" onClick={() => switchSection("sale")}><Plus size={14} /> New sale</button></>} />
                  <div className="card status-card" style={{ marginBottom: 14 }}>
                    <div className="status-left"><div className="status-icon"><Store size={16} /></div><div><div className="status-title">Shop is {data.shopStatus.toLowerCase()}</div><div className="status-caption">{data.shopStatus === "Open" ? "Opened at 6:42 AM by " + partner : "Ready when you are · Last closed yesterday at 9:15 PM"}</div></div></div>
                    <div style={{ display: "flex", gap: 7 }}><button type="button" className="button small" onClick={() => setDialog("chutti")}>Full chutti</button><button type="button" className={`button small ${data.shopStatus === "Open" ? "danger" : "primary"}`} onClick={toggleShopStatus}>{data.shopStatus === "Open" ? "Close shop" : "Open shop"}</button></div>
                  </div>
                  <div className="kpi-grid">
                    <StatCard icon={CircleDollarSign} label="Today's sales" value={todayRevenue} note="+12.8%" positive />
                    <StatCard icon={Package} label="Stock cost · COGS" value={todayCogs} note="Across today's sales" positive />
                    <StatCard icon={TrendingUp} label="Gross profit" value={todayRevenue - todayCogs} note={`${todayRevenue ? Math.round((todayRevenue - todayCogs) * 100 / todayRevenue) : 0}% margin`} positive />
                    <StatCard icon={WalletCards} label="Expenses today" value={todayExpense} note="This week +8.2%" accent="#fb8b72" />
                  </div>
                  <div className="chart-grid">
                    <section className="card card-pad">
                      <div className="section-heading"><div><h2>Revenue, expenses & profit</h2><p>Sales performance over the last 7 days</p></div><div className="chart-legend"><span className="legend-item"><i className="legend-dot" style={{ background: "#ffc107" }} />Revenue</span><span className="legend-item"><i className="legend-dot" style={{ background: "#fb7185" }} />Expenses</span><span className="legend-item"><i className="legend-dot" style={{ background: "#22c55e" }} />Profit</span></div></div><RevenueChart />
                    </section>
                    <section className="card card-pad">
                      <div className="section-heading"><div><h2>Payment split</h2><p>Today&apos;s collected revenue</p></div><span className="pill green"><CircleCheck size={10} /> Live</span></div>
                      <PaymentChart sales={todaySales.length ? todaySales : data.sales} />
                      <div style={{ display: "flex", justifyContent: "center", gap: 15, marginTop: 2 }}><span className="legend-item tiny-label"><i className="legend-dot" style={{ background: "#ffc107" }} />Cash</span><span className="legend-item tiny-label"><i className="legend-dot" style={{ background: "#22c55e" }} />UPI</span><span className="legend-item tiny-label"><i className="legend-dot" style={{ background: "#a78bfa" }} />Udhar</span></div>
                    </section>
                  </div>
                  <div className="bottom-grid">
                    <section className="card card-pad"><div className="section-heading"><div><h2>Recent sales</h2><p>Latest transactions from both partners</p></div><button type="button" className="button ghost small" onClick={() => switchSection("analytics")}>View all <ChevronRight size={12} /></button></div><div className="table-wrap"><table className="data-table"><thead><tr><th>Sale</th><th>Items</th><th>Partner</th><th>Payment</th><th>Total</th><th /></tr></thead><tbody>{allSales.slice(0, 5).map((sale) => <tr key={sale.id}><td><span className="sale-id">#{sale.id}</span><span className="table-sub">{new Date(sale.date).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</span></td><td>{sale.lines.map((line) => `${line.quantity} ${line.name}`).join(", ")}</td><td>{sale.partner}</td><td><span className={`pill ${sale.payment === "Udhar" ? "amber" : sale.payment === "UPI" ? "green" : "gray"}`}>{sale.payment}</span></td><td className="table-strong">{inr(sale.total)}</td><td><div style={{ display: "flex", gap: 2 }}><button type="button" className="button ghost small" title="Request an edit" onClick={() => requestEdit(sale)}><History size={12} /></button><button type="button" className="button ghost small" title="Request deletion" onClick={() => requestSaleDelete(sale)}><X size={12} /></button></div></td></tr>)}</tbody></table></div></section>
                    <div style={{ display: "grid", gap: 14, alignContent: "start" }}>
                      <section className="card card-pad"><div className="section-heading"><div><h2>Low stock</h2><p>Items at or below reorder level</p></div><button type="button" className="button ghost small" onClick={() => switchSection("inventory")}>Manage <ChevronRight size={12} /></button></div><div className="stock-alert">{lowStock.length ? lowStock.slice(0, 4).map((item) => <div className="stock-alert-row" key={item.id}><div className="stock-emoji">{item.emoji}</div><div className="stock-name">{item.name}<div className="progress-track" style={{ marginTop: 6 }}><div className="progress-fill" style={{ width: `${Math.min(100, item.quantity / Math.max(1, item.minimum) * 100)}%`, background: "#f59e0b" }} /></div></div><div className="stock-count">{item.quantity} {item.unit}</div></div>) : <div className="empty-state">All items are above their minimum.</div>}</div></section>
                      <section className="card card-pad" style={{ background: "linear-gradient(135deg,rgba(122,62,29,.2),#161411)" }}><div style={{ display: "flex", alignItems: "center", gap: 8, color: "#e8c86d", fontWeight: 650, fontSize: 11 }}><HandCoins size={14} /> Udhar pending</div><div style={{ margin: "9px 0 3px", color: "#fff", fontSize: 23, fontWeight: 700 }}>{inr(pendingDue)}</div><div className="tiny-label">{data.customers.filter((customer) => customer.due > 0).length} customers with an outstanding balance</div><button type="button" className="button small" style={{ marginTop: 13 }} onClick={() => switchSection("customers")}>Open ledger <ChevronRight size={11} /></button></section>
                    </div>
                  </div>
                </>
              )}

              {section === "sale" && (
                <>
                  <PageHeader eyebrow="COUNTER · POS" title="Quick sale" description="Tap an item to add it. Stock is checked and deducted when the sale is saved." actions={<span className="pill green"><span className="live-dot" /> Auto-deduct on</span>} />
                  <div className="pos-layout">
                    <section className="card card-pad">
                      <div style={{ display: "flex", gap: 9, marginBottom: 13 }}><div className="search-field" style={{ flex: 1 }}><Search size={14} /><input placeholder="Find an item..." value={saleSearch} onChange={(event) => setSaleSearch(event.target.value)} /></div><button type="button" className="icon-button" aria-label="Search filters"><SlidersHorizontal size={14} /></button></div>
                      <div className="filter-row" style={{ marginBottom: 14 }}>{categoryFilters.map((category) => <button type="button" key={category} className={`filter-chip ${saleCategory === category ? "active" : ""}`} onClick={() => setSaleCategory(category)}>{category}</button>)}</div>
                      <div className="product-grid">{filteredMenu.map((item) => {
                        const stock = data.inventory.find((entry) => entry.id === item.stockId);
                        return <motion.button type="button" key={item.id} className="product-card" whileTap={{ scale: .96 }} onClick={() => addToCart(item)}>
                          {item.photo ? <Image src={item.photo} alt="" width={45} height={45} unoptimized style={{ width: 45, height: 45, objectFit: "cover", borderRadius: 13, marginBottom: 10 }} /> : <div className="product-art">{item.emoji}</div>}
                          <span className="add-mark"><Plus size={13} /></span><span className="product-name">{item.name}</span><span className="product-category">{item.category}</span>
                          <span className="product-footer"><span className="product-price">{inr(item.price)}</span><span className="product-stock">{stock?.quantity ?? 0} left</span></span>
                        </motion.button>;
                      })}</div>
                      {!filteredMenu.length && <div className="empty-state"><strong>No items found</strong>Try another category or search term.</div>}
                    </section>
                    <section className="card card-pad cart-card">
                      <div className="section-heading"><div><h2>Current order</h2><p>{Object.values(cart).reduce((sum, count) => sum + count, 0)} items · {partner}</p></div><button type="button" className="button ghost small" onClick={() => setCart({})}>Clear</button></div>
                      <div style={{ minHeight: 75 }}>
                        {Object.entries(cart).map(([id, quantity]) => {
                          const item = data.menu.find((entry) => entry.id === id);
                          if (!item) return null;
                          return <div className="cart-line" key={id}><div className="stock-emoji" style={{ width: 30, height: 30 }}>{item.emoji}</div><div className="cart-line-copy"><div className="cart-line-title">{item.name}</div><div className="cart-line-price">{inr(item.price)} each</div></div><div className="stepper"><button type="button" aria-label={`Remove one ${item.name}`} onClick={() => changeCart(id, -1)}><span>−</span></button><span>{quantity}</span><button type="button" aria-label={`Add one ${item.name}`} onClick={() => changeCart(id, 1)}><Plus size={11} /></button></div><strong style={{ color: "#ececef", fontSize: 10, minWidth: 42, textAlign: "right" }}>{inr(quantity * item.price)}</strong></div>;
                        })}
                        {!Object.keys(cart).length && <div className="empty-state"><strong>Cart is ready</strong>Tap any menu item to get started.</div>}
                      </div>
                      <div className="divider" />
                      <div className="cart-total"><span>Subtotal</span><strong>{inr(cartTotal)}</strong></div>
                      <div className="form-group"><label className="form-label">Payment mode</label><div className="mode-grid">{(["Cash", "UPI", "Udhar"] as PaymentMode[]).map((mode) => <button type="button" key={mode} className={`mode-choice ${paymentMode === mode ? "selected" : ""}`} onClick={() => setPaymentMode(mode)}>{mode === "Cash" ? "Cash" : mode}</button>)}</div></div>
                      {paymentMode === "Udhar" && <div className="form-group"><label className="form-label">Customer</label><div style={{ display: "flex", gap: 6 }}><select className="form-control" value={saleCustomer} onChange={(event) => setSaleCustomer(event.target.value)}><option value="">Select customer</option>{data.customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.name} · Due {inr(customer.due)}</option>)}</select><button type="button" className="icon-button" onClick={() => setDialog("customer")} aria-label="Add customer"><Plus size={13} /></button></div></div>}
                      <button type="button" className="button primary" style={{ width: "100%", height: 42, marginTop: 3 }} onClick={completeSale} disabled={!Object.keys(cart).length}><Zap size={14} /> Complete sale · {inr(cartTotal)}</button>
                      <div className="tiny-label" style={{ marginTop: 9, textAlign: "center" }}>Prices and costs are captured in each sale snapshot.</div>
                    </section>
                  </div>
                </>
              )}

              {section === "inventory" && (
                <>
                  <PageHeader eyebrow="INVENTORY · STOCK" title="Stock & inventory" description="Live quantities, purchase entries, low-stock thresholds, and stock movement history." actions={<><button type="button" className="button" onClick={() => setDialog("new-stock")}><Plus size={13} /> Add item</button><button type="button" className="button" onClick={() => setDialog("wastage")}><AlertTriangle size={13} /> Log wastage</button><button type="button" className="button primary" onClick={() => setDialog("purchase")}><PackagePlus size={14} /> Stock in</button></>} />
                  <div className="kpi-grid"><StatCard icon={Package} label="Tracked items" value={data.inventory.length} note="Across all categories" positive money={false} /><StatCard icon={CircleDollarSign} label="Inventory value" value={data.inventory.reduce((sum, item) => sum + item.quantity * item.unitCost, 0)} note="Weighted average cost" positive /><StatCard icon={AlertTriangle} label="Low stock alerts" value={lowStock.length} note="Reorder recommended" accent="#f59e0b" money={false} /><StatCard icon={PackagePlus} label="Purchases this month" value={data.purchases.reduce((sum, purchase) => sum + purchase.total, 0)} note={`${data.purchases.length} entries recorded`} positive /></div>
                  <section className="card card-pad" style={{ marginBottom: 14 }}>
                    <div className="section-heading"><div><h2>Stock levels</h2><p>Recipe-linked inventory · purchase costs update average cost</p></div><div className="search-field" style={{ width: 180 }}><Search size={13} /><input placeholder="Filter stock" value={search} onChange={(event) => setSearch(event.target.value)} /></div></div>
                    <div className="inventory-row tiny-label" style={{ borderTop: 0, paddingTop: 0 }}><div>ITEM</div><div>ON HAND</div><div>UNIT COST</div><div>STOCK LEVEL</div><div /></div>
                    {data.inventory.filter((item) => item.name.toLowerCase().includes(search.toLowerCase())).map((item) => <div className="inventory-row" key={item.id}><div className="inventory-cell inventory-item-name"><div className="stock-emoji">{item.emoji}</div><div>{item.name}{item.quantity <= item.minimum && <span className="pill amber" style={{ marginLeft: 7 }}>Low</span>}<span className="table-sub">Min. {item.minimum} {item.unit}</span></div></div><div className="inventory-cell"><span className="table-strong">{item.quantity}</span><span className="table-sub">{item.unit}</span></div><div className="inventory-cell"><span className="table-strong">{inr(item.unitCost)}</span><span className="table-sub">per {item.unit.replace(/s$/, "")}</span></div><div className="inventory-cell"><div className="inventory-bar"><div className="progress-track"><div className="progress-fill" style={{ width: `${Math.min(100, item.quantity / Math.max(item.minimum * 2, 1) * 100)}%`, background: item.quantity <= item.minimum ? "#f59e0b" : "#22c55e" }} /></div><span className="tiny-label">{Math.round(item.quantity / Math.max(item.minimum * 2, 1) * 100)}%</span></div></div><div className="inventory-actions"><button type="button" className="button small" onClick={() => setDialog("purchase")}><Plus size={11} /> In</button><button type="button" className="button small" onClick={() => setDialog("wastage")}><AlertTriangle size={11} /></button></div></div>)}
                    {!data.inventory.length && <div className="empty-state"><strong>No stock items yet</strong>Add an opening purchase to start tracking.</div>}
                  </section>
                  <section className="card card-pad"><div className="section-heading"><div><h2>Recent stock movements</h2><p>Stock-in, sales auto-deduct, and wastage</p></div><span className="pill gray"><History size={10} /> Live history</span></div><div className="table-wrap"><table className="data-table"><thead><tr><th>Item</th><th>Movement</th><th>Quantity</th><th>Details</th><th>Partner</th><th>Time</th></tr></thead><tbody>{stockHistory.slice(0, 8).map((movement) => <tr key={movement.id}><td className="table-strong">{movement.item}</td><td><span className={`pill ${movement.type === "Stock in" ? "green" : movement.type === "Wastage" ? "red" : "gray"}`}>{movement.type}</span></td><td style={{ color: movement.quantity > 0 ? "#65d88d" : "#e4e4e7" }}>{movement.quantity > 0 ? "+" : ""}{movement.quantity}</td><td>{movement.detail}</td><td>{movement.partner}</td><td>{new Date(movement.date).toLocaleDateString("en-IN")}</td></tr>)}</tbody></table>{!stockHistory.length && <div className="empty-state">Stock movements will appear here.</div>}</div></section>
                </>
              )}

              {section === "menu" && (
                <>
                  <PageHeader eyebrow="CATALOG · RECIPES" title="Menu manager" description="Keep the counter menu current and map every sale to the stock it consumes." actions={<button type="button" className="button primary" onClick={() => { setSelectedMenu(null); setNewMenuPhoto(undefined); setDialog("menu"); }}><Plus size={14} /> Add item</button>} />
                  <div className="notice" style={{ marginBottom: 14 }}><Sparkles size={14} />Stock recipes are applied to each completed POS sale. Changing an item&apos;s price never changes historical sale snapshots.</div>
                  <section className="card card-pad"><div className="section-heading"><div><h2>Counter items</h2><p>{data.menu.length} items · {activeMenu.length} active</p></div><span className="pill gray"><SlidersHorizontal size={10} /> Recipe mapping</span></div><div className="table-wrap"><table className="data-table"><thead><tr><th>Menu item</th><th>Category</th><th>Price</th><th>Cost snapshot</th><th>Stock recipe</th><th>Status</th><th /></tr></thead><tbody>{data.menu.map((item) => {
                    const stock = data.inventory.find((entry) => entry.id === item.stockId);
                    return <tr key={item.id}><td><div style={{ display: "flex", alignItems: "center", gap: 8 }}>{item.photo ? <Image src={item.photo} alt="" width={27} height={27} unoptimized style={{ width: 27, height: 27, objectFit: "cover", borderRadius: 7 }} /> : <span style={{ fontSize: 16 }}>{item.emoji}</span>}<span className="table-strong">{item.name}</span></div></td><td>{item.category}</td><td>{inr(item.price)}</td><td>{inr(item.cost)}</td><td>{item.recipeQty} × {stock?.name ?? "Unmapped"}</td><td><span className={`pill ${item.active ? "green" : "gray"}`}>{item.active ? "Active" : "Inactive"}</span></td><td><div style={{ display: "flex", gap: 5 }}><button type="button" className="button small" onClick={() => { setSelectedMenu(item); setDialog("menu"); }}>Edit</button><button type="button" className="button small" onClick={() => { updateData((current) => ({ ...current, menu: current.menu.map((entry) => entry.id === item.id ? { ...entry, active: !entry.active } : entry) })); showToast(`${item.name} ${item.active ? "paused" : "activated"}.`); }}>{item.active ? "Pause" : "Activate"}</button></div></td></tr>;
                  })}</tbody></table></div></section>
                </>
              )}

              {section === "customers" && (
                <>
                  <PageHeader eyebrow="CUSTOMERS · CREDIT" title="Udhar ledger" description="Every credit sale and settlement in one place. Send a gentle reminder when needed." actions={<button type="button" className="button primary" onClick={() => setDialog("customer")}><Plus size={14} /> Add customer</button>} />
                  <div className="kpi-grid"><StatCard icon={HandCoins} label="Total pending" value={pendingDue} note={`${data.customers.filter((customer) => customer.due > 0).length} customers`} accent="#f59e0b" /><StatCard icon={Users} label="Active customers" value={data.customers.length} note="In the customer book" positive money={false} /><StatCard icon={CircleCheck} label="Settled customers" value={data.customers.filter((customer) => customer.due === 0).length} note="No pending balance" positive money={false} /><StatCard icon={TrendingUp} label="Udhar collected" value={data.creditEntries.filter((entry) => entry.type === "Payment").reduce((sum, entry) => sum + entry.amount, 0)} note="Payments recorded" positive /></div>
                  <div className="grid-two" style={{ alignItems: "start" }}>
                    <section className="card card-pad"><div className="section-heading"><div><h2>Customer book</h2><p>Balances and one-tap WhatsApp reminders</p></div><div className="search-field" style={{ width: 150 }}><Search size={13} /><input placeholder="Search..." value={search} onChange={(event) => setSearch(event.target.value)} /></div></div><div className="filter-row" style={{ marginBottom: 13 }}>{(["All", "Pending Only", "Settled"] as const).map((filter) => <button type="button" key={filter} className={`filter-chip ${customerFilter === filter ? "active" : ""}`} onClick={() => setCustomerFilter(filter)}>{filter}</button>)}<button type="button" className="filter-chip" onClick={() => setCustomerSort((current) => current === "due" ? "oldest" : "due")}><SlidersHorizontal size={11} /> {customerSort === "due" ? "Highest due" : "Oldest due"}</button></div>
                      {filteredCustomers.map((customer) => <button type="button" key={customer.id} className="person-row" style={{ width: "100%", border: 0, borderTop: "1px solid rgba(255,255,255,.055)", background: selectedCustomer === customer.id ? "rgba(255,193,7,.035)" : "transparent", textAlign: "left" }} onClick={() => setSelectedCustomer(customer.id)}><div className="person-meta"><div className="person-avatar">{customer.name.split(" ").map((word) => word[0]).slice(0, 2).join("")}</div><div style={{ minWidth: 0 }}><div className="person-name">{customer.name}</div><div className="person-phone">{customer.phone} · {customer.tag}</div></div></div><div><span className="table-strong" style={{ color: customer.due ? "#f2bd52" : "#67d78c" }}>{inr(customer.due)}</span><span className="table-sub">{customer.due ? `${customer.oldestDays} days oldest` : "Settled"}</span></div><div className="tiny-label">{customer.due ? "Balance due" : "All clear"}</div><div className="person-actions"><a className="button small" style={{ textDecoration: "none" }} href={`https://wa.me/91${customer.phone}?text=${encodeURIComponent(`Namaste ${customer.name.split(" ")[0]} ji, MM Egg Shop se ek chhota sa reminder — aapka pending balance ${inr(customer.due)} hai. Jab suvidha ho, settle kar dijiye. Dhanyavaad!`)}`} target="_blank" rel="noreferrer" onClick={(event) => event.stopPropagation()}>WhatsApp</a>{customer.due > 0 && <button type="button" className="button small primary" onClick={(event) => { event.stopPropagation(); setSelectedCustomer(customer.id); setDialog("payment"); }}>Settle</button>}</div></button>)}
                      {!filteredCustomers.length && <div className="empty-state"><strong>No matching customers</strong>Try changing the filter or add a new customer.</div>}
                    </section>
                    <section className="card card-pad"><div className="section-heading"><div><h2>{data.customers.find((customer) => customer.id === selectedCustomer)?.name ?? "Customer ledger"}</h2><p>Credit sales and payments received</p></div><span className="pill amber"><Clock3 size={10} /> {inr(data.customers.find((customer) => customer.id === selectedCustomer)?.due ?? pendingDue)} due</span></div><div className="table-wrap"><table className="data-table"><thead><tr><th>Date</th><th>Activity</th><th>Partner</th><th>Amount</th></tr></thead><tbody>{data.creditEntries.filter((entry) => !selectedCustomer || entry.customerId === selectedCustomer).sort((a, b) => b.date.localeCompare(a.date)).map((entry) => <tr key={entry.id}><td>{new Date(entry.date).toLocaleDateString("en-IN")}</td><td><span className={`pill ${entry.type === "Payment" ? "green" : "amber"}`}>{entry.type}</span><span className="table-sub">{entry.description}</span></td><td>{entry.partner}</td><td style={{ color: entry.type === "Payment" ? "#68dc91" : "#f1c15a" }}>{entry.type === "Payment" ? "−" : "+"}{inr(entry.amount)}</td></tr>)}</tbody></table>{!data.creditEntries.filter((entry) => !selectedCustomer || entry.customerId === selectedCustomer).length && <div className="empty-state"><strong>Ledger is clear</strong>Credit activity will appear here.</div>}</div></section>
                  </div>
                </>
              )}

              {section === "expenses" && (
                <>
                  <PageHeader eyebrow="SHOP COSTS · TRACKING" title="Expenses" description="Record the running costs that sit outside inventory purchases." actions={<button type="button" className="button primary" onClick={() => setDialog("expense")}><Plus size={14} /> Add expense</button>} />
                  <div className="kpi-grid"><StatCard icon={WalletCards} label="Expenses this month" value={data.expenses.reduce((sum, expense) => sum + expense.amount, 0)} note="Across all categories" accent="#fb8b72" /><StatCard icon={Banknote} label="Cash expenses" value={data.expenses.filter((expense) => expense.mode === "Cash").reduce((sum, expense) => sum + expense.amount, 0)} note="Paid in cash" money /><StatCard icon={Zap} label="UPI expenses" value={data.expenses.filter((expense) => expense.mode === "UPI").reduce((sum, expense) => sum + expense.amount, 0)} note="Digital payments" positive /><StatCard icon={Users} label="Partners logging" value={new Set(data.expenses.map((expense) => expense.partner)).size} note="Shared activity" positive money={false} /></div>
                  <section className="card card-pad"><div className="section-heading"><div><h2>Expense history</h2><p>Rent, utilities, supplies and other shop costs</p></div><span className="pill gray">{data.expenses.length} entries</span></div><div className="table-wrap"><table className="data-table"><thead><tr><th>Description</th><th>Category</th><th>Date</th><th>Mode</th><th>Partner</th><th>Amount</th><th /></tr></thead><tbody>{data.expenses.map((expense) => <tr key={expense.id}><td className="table-strong">{expense.title}</td><td>{expense.category}</td><td>{new Date(expense.date).toLocaleDateString("en-IN")}</td><td><span className={`pill ${expense.mode === "UPI" ? "green" : "gray"}`}>{expense.mode}</span></td><td>{expense.partner}</td><td style={{ color: "#ff9393" }}>{inr(expense.amount)}</td><td><button type="button" className="button ghost small" title="Request edit" onClick={() => { const request: EditRequest = { id: `r-${Date.now()}`, title: expense.title, detail: `Expense edit review · ${inr(expense.amount)}`, requester: partner, date: new Date().toISOString(), amount: expense.amount, status: "pending" }; updateData((current) => ({ ...current, editRequests: [request, ...current.editRequests] })); showToast("Expense edit request sent to your partner."); }}><History size={12} /></button></td></tr>)}</tbody></table>{!data.expenses.length && <div className="empty-state"><strong>No expenses recorded</strong>Add the first shop expense.</div>}</div></section>
                </>
              )}

              {section === "analytics" && (
                <>
                  <PageHeader eyebrow="BUSINESS HEALTH · INSIGHTS" title="Analytics" description="A clear view of sales, margins, products and payment mix." actions={<select className="form-control" style={{ width: 130 }} defaultValue="7"><option value="7">Last 7 days</option><option value="30">This month</option><option value="1">Today</option></select>} />
                  <div className="kpi-grid"><StatCard icon={CircleDollarSign} label="Sales revenue" value={data.sales.reduce((sum, sale) => sum + sale.total, 0)} note="+14.2% period over period" positive /><StatCard icon={Package} label="COGS" value={data.sales.reduce((sum, sale) => sum + sale.lines.reduce((cost, line) => cost + line.cost * line.quantity, 0), 0)} note="Snapshot-based cost" positive /><StatCard icon={TrendingUp} label="Gross profit" value={data.sales.reduce((sum, sale) => sum + sale.lines.reduce((profit, line) => profit + (line.price - line.cost) * line.quantity, 0), 0)} note="Margin from line items" positive /><StatCard icon={HandCoins} label="Udhar pending" value={pendingDue} note="Across active customers" accent="#f59e0b" /></div>
                  <div className="chart-grid"><section className="card card-pad"><div className="section-heading"><div><h2>Revenue vs expenses</h2><p>Daily sales, shop costs and net profit</p></div><div className="segmented"><button className="selected" type="button">Daily</button><button type="button">Weekly</button><button type="button">Monthly</button></div></div><RevenueChart /></section><section className="card card-pad"><div className="section-heading"><div><h2>Payment mode mix</h2><p>Based on recorded transactions</p></div></div><PaymentChart sales={data.sales} /><div className="chart-legend" style={{ justifyContent: "center" }}><span className="legend-item"><i className="legend-dot" style={{ background: "#ffc107" }} />Cash</span><span className="legend-item"><i className="legend-dot" style={{ background: "#22c55e" }} />UPI</span><span className="legend-item"><i className="legend-dot" style={{ background: "#a78bfa" }} />Udhar</span></div></section></div>
                  <div className="bottom-grid"><section className="card card-pad"><div className="section-heading"><div><h2>Top-selling items</h2><p>By units sold in the selected period</p></div></div><TopItemsChart sales={data.sales} /></section><section className="card card-pad"><div className="section-heading"><div><h2>Partner performance</h2><p>Logged sales and sales value</p></div></div>{partnerNames.map((name) => { const sales = data.sales.filter((sale) => sale.partner === name); const amount = sales.reduce((sum, sale) => sum + sale.total, 0); return <div key={name} style={{ marginBottom: 17 }}><div style={{ display: "flex", justifyContent: "space-between", marginBottom: 7 }}><span className="table-strong">{name}</span><span className="tiny-label">{sales.length} sales · {inr(amount)}</span></div><div className="progress-track"><div className="progress-fill" style={{ width: `${Math.max(4, amount / Math.max(1, data.sales.reduce((sum, sale) => sum + sale.total, 0)) * 100)}%` }} /></div></div>; })}<div className="divider" /><div style={{ display: "flex", justifyContent: "space-between", paddingTop: 14 }}><span className="tiny-label">Net after expenses & wastage</span><strong style={{ color: "#6fdf94" }}>{inr(data.sales.reduce((sum, sale) => sum + sale.total - sale.lines.reduce((cost, line) => cost + line.cost * line.quantity, 0), 0) - data.expenses.reduce((sum, expense) => sum + expense.amount, 0) - wastageLoss)}</strong></div></section></div>
                  <div className="grid-two" style={{ marginTop: 14 }}><section className="card card-pad"><div className="section-heading"><div><h2>Sales by category</h2><p>Revenue contribution by menu category</p></div></div><CategoryChart sales={data.sales} menu={data.menu} /></section><section className="card card-pad"><div className="section-heading"><div><h2>Hourly sales trend</h2><p>Find the busiest counter hours</p></div></div><HourlySalesChart sales={data.sales} /></section></div>
                </>
              )}

              {section === "reports" && (
                <>
                  <PageHeader eyebrow="DOWNLOADS · EXPORTS" title="Reports" description="Download a clean period report for your records, review, or accountant." actions={<div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}><select className="form-control" style={{ width: 145 }} value={reportRange} onChange={(event) => setReportRange(event.target.value)}><option value="today">Today</option><option value="yesterday">Yesterday</option><option value="last7">Last 7 days</option><option value="month">This month</option><option value="lastMonth">Last month</option><option value="custom">Custom range</option></select>{reportRange === "custom" && <><input aria-label="Report start date" type="date" className="form-control" style={{ width: 135 }} value={customStart} onChange={(event) => setCustomStart(event.target.value)} /><input aria-label="Report end date" type="date" className="form-control" style={{ width: 135 }} value={customEnd} onChange={(event) => setCustomEnd(event.target.value)} /></>}</div>} />
                  <div className="notice" style={{ marginBottom: 15 }}><CalendarDays size={14} />These demo exports contain all saved browser data. With Supabase configured, report queries should be scoped to the selected date range.</div>
                  <div className="grid-two" style={{ marginBottom: 15 }}><section className="card report-card"><div className="report-icon"><FileSpreadsheet size={18} /></div><div className="report-title">Excel workbook</div><div className="report-desc">Six organised sheets for sales, stock, expenses, pending udhar, and attendance.</div><button type="button" className="button primary" onClick={() => void exportExcel()}><Download size={13} /> Download .xlsx</button></section><section className="card report-card"><div className="report-icon"><FileText size={18} /></div><div className="report-title">Branded PDF report</div><div className="report-desc">MM Egg Shop cover, KPI summary, sales table, net profit, and outstanding credit.</div><button type="button" className="button primary" onClick={exportPdf}><Download size={13} /> Download .pdf</button></section></div>
                  <div className="grid-two"><section className="card card-pad"><div className="section-heading"><div><h2>Report summary</h2><p>Selected reporting period</p></div><span className="pill gray">{reportRange === "custom" ? "Custom range" : reportRange === "last7" ? "Last 7 days" : reportRange === "lastMonth" ? "Last month" : reportRange === "yesterday" ? "Yesterday" : reportRange === "today" ? "Today" : "This month"}</span></div><div style={{ display: "grid", gap: 12 }}>{[["Total sales", reportRevenue], ["Stock cost · COGS", reportCogs], ["Expenses", reportExpenseTotal], ["Wastage", reportWastage], ["Net profit", reportRevenue - reportCogs - reportExpenseTotal - reportWastage], ["Pending udhar", pendingDue]].map(([label, amount]) => <div key={label} style={{ display: "flex", justifyContent: "space-between", paddingBottom: 10, borderBottom: "1px solid rgba(255,255,255,.05)" }}><span className="tiny-label">{label}</span><strong style={{ fontSize: 11 }}>{inr(Number(amount))}</strong></div>)}</div></section><section className="card card-pad"><div className="section-heading"><div><h2>Shop attendance</h2><p>Open, closed and chutti days · this month</p></div><span className="pill green">Open now</span></div><div className="heatmap">{["M","T","W","T","F","S","S",...Array.from({ length: 28 }, (_, index) => String(index + 1))].map((day, index) => <div key={`${day}-${index}`} className={`heat-day ${index > 6 && index % 11 === 3 ? "off" : index > 6 && index % 8 === 0 ? "partial" : index > 6 ? "open" : ""}`}>{day}</div>)}</div><div className="chart-legend" style={{ marginTop: 12 }}><span className="legend-item"><i className="legend-dot" style={{ background: "#22c55e" }} />Open</span><span className="legend-item"><i className="legend-dot" style={{ background: "#f59e0b" }} />Partial</span><span className="legend-item"><i className="legend-dot" style={{ background: "#ef4444" }} />Chutti</span></div></section></div>
                </>
              )}

              {section === "approvals" && (
                <>
                  <PageHeader eyebrow="TWO-PARTNER CONTROL · AUDIT" title="Partner approvals" description="Saved changes require the other partner&apos;s approval before they can be applied." actions={<span className={`pill ${pendingCount ? "amber" : "green"}`}><Bell size={10} /> {pendingCount} pending for you</span>} />
                  <div className="notice" style={{ marginBottom: 14 }}><AlertTriangle size={14} />Changes requested by {partner} are hidden from this review queue. Switch demo partner from the profile menu to test both sides.</div>
                  <div className="grid-two" style={{ alignItems: "start" }}><section className="card card-pad"><div className="section-heading"><div><h2>Waiting for your review</h2><p>Only the other partner can approve or reject</p></div><span className="pill amber">{pendingCount} pending</span></div>
                    {data.editRequests.filter((request) => request.status === "pending" && request.requester !== partner).map((request) => <div key={request.id} style={{ padding: "14px 0", borderTop: "1px solid rgba(255,255,255,.06)" }}><div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}><div><div className="table-strong">{request.title}</div><div className="table-sub">{request.detail}</div><div className="tiny-label" style={{ marginTop: 8 }}>Requested by {request.requester} · {new Date(request.date).toLocaleString("en-IN")}</div></div><strong style={{ color: "#f0c55b", fontSize: 12 }}>{inr(request.amount)}</strong></div><div style={{ display: "flex", justifyContent: "flex-end", gap: 7, marginTop: 11 }}><button type="button" className="button small danger" onClick={() => reviewRequest(request.id, false)}>Reject</button><button type="button" className="button small primary" onClick={() => reviewRequest(request.id, true)}><Check size={12} /> Approve</button></div></div>)}
                    {!data.editRequests.some((request) => request.status === "pending" && request.requester !== partner) && <div className="empty-state"><strong>You&apos;re all caught up</strong>Switch to the other demo partner or request a change to test approvals.</div>}
                  </section><section className="card card-pad"><div className="section-heading"><div><h2>Audit log</h2><p>Approved and rejected requests</p></div><span className="pill gray"><History size={10} /> Permanent trail</span></div>{data.editRequests.filter((request) => request.status !== "pending").map((request) => <div key={request.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 0", borderTop: "1px solid rgba(255,255,255,.06)" }}><div className={`status-icon`} style={{ width: 30, height: 30, color: request.status === "approved" ? "#7ce6a0" : "#ff8b8b", background: request.status === "approved" ? "rgba(34,197,94,.1)" : "rgba(239,68,68,.1)" }}>{request.status === "approved" ? <Check size={14} /> : <X size={14} />}</div><div style={{ flex: 1 }}><div className="table-strong">{request.title}</div><div className="table-sub">{request.detail}</div></div><span className={`pill ${request.status === "approved" ? "green" : "red"}`}>{request.status}</span></div>)}
                    {!data.editRequests.some((request) => request.status !== "pending") && <div className="empty-state"><strong>No reviewed requests yet</strong>Completed approvals will be recorded here.</div>}</section></div>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <nav className="mobile-nav">
        {[{ id: "overview" as Section, label: "Home", icon: Home }, { id: "sale" as Section, label: "Quick Sale", icon: ShoppingCart }, { id: "inventory" as Section, label: "Stock", icon: Package }, { id: "customers" as Section, label: "Udhar", icon: HandCoins }].map(({ id, label, icon: Icon }) => <button type="button" key={id} className={section === id ? "active" : ""} onClick={() => switchSection(id)}><Icon size={17} /><span>{label}</span></button>)}
        <button type="button" className={moreOpen || ["menu", "expenses", "analytics", "reports", "approvals"].includes(section) ? "active" : ""} onClick={() => setMoreOpen((open) => !open)}><MenuIcon size={17} /><span>More</span></button>
      </nav>
      {moreOpen && <div className="more-menu">{navItems.filter((item) => ["menu", "expenses", "analytics", "reports", "approvals"].includes(item.id)).map(({ id, label, icon: Icon }) => <button type="button" key={id} onClick={() => switchSection(id)}><Icon size={14} />{label}</button>)}<button type="button" onClick={() => setPartner((current) => current === partnerNames[0] ? partnerNames[1] : partnerNames[0])}><Users size={14} />Switch demo partner</button></div>}

      {dialog === "purchase" && <Modal title="Stock-in entry" description="Bulk quantities are automatically converted to each item's base unit." onClose={() => setDialog(null)}><form onSubmit={submitPurchase}><div className="form-group"><label className="form-label">Inventory item</label><select className="form-control" name="item">{data.inventory.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.quantity} {item.unit}</option>)}</select></div><div className="grid-two" style={{ gap: 8 }}><div className="form-group"><label className="form-label">Quantity</label><input className="form-control" type="number" min="0.1" step="0.1" name="quantity" defaultValue="1" required /></div><div className="form-group"><label className="form-label">Bought as</label><select className="form-control" name="unit"><option value="base">Base units</option><option value="tray">Egg tray · 30</option><option value="pack10">Pack · 10 sticks</option><option value="pack20">Pack · 20 sticks</option></select></div></div><div className="grid-two" style={{ gap: 8 }}><div className="form-group"><label className="form-label">Total cost (₹)</label><input className="form-control" type="number" min="1" name="amount" placeholder="0.00" required /></div><div className="form-group"><label className="form-label">Supplier</label><input className="form-control" name="supplier" placeholder="Optional" /></div></div><div className="modal-footer"><button type="button" className="button" onClick={() => setDialog(null)}>Cancel</button><button className="button primary" type="submit"><PackagePlus size={13} /> Save purchase</button></div></form></Modal>}

      {dialog === "wastage" && <Modal title="Log broken or wasted stock" description="Wastage is deducted from stock and counted as a shop loss." onClose={() => setDialog(null)}><form onSubmit={submitWastage}><div className="form-group"><label className="form-label">Item</label><select className="form-control" name="item">{data.inventory.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.quantity} {item.unit} available</option>)}</select></div><div className="form-group"><label className="form-label">Quantity</label><input className="form-control" type="number" min="1" name="quantity" defaultValue="1" required /></div><div className="form-group"><label className="form-label">Reason</label><select className="form-control" name="reason"><option>Broken / damaged</option><option>Expired</option><option>Preparation loss</option><option>Other</option></select></div><div className="modal-footer"><button type="button" className="button" onClick={() => setDialog(null)}>Cancel</button><button type="submit" className="button primary"><AlertTriangle size={13} /> Record wastage</button></div></form></Modal>}

      {dialog === "new-stock" && <Modal title="Add inventory item" description="Add a tracked consumable with its starting stock and reorder threshold." onClose={() => setDialog(null)}><form onSubmit={submitInventoryItem}><div className="form-group"><label className="form-label">Item name</label><input className="form-control" name="name" placeholder="e.g. Butter" required /></div><div className="grid-two" style={{ gap: 8 }}><div className="form-group"><label className="form-label">Base unit</label><select className="form-control" name="unit">{["pieces", "packs", "bottles", "sticks", "litres", "grams", "kilograms", "cylinders"].map((unit) => <option key={unit}>{unit}</option>)}</select></div><div className="form-group"><label className="form-label">Reorder at</label><input className="form-control" type="number" min="0" name="minimum" defaultValue="5" required /></div></div><div className="grid-two" style={{ gap: 8 }}><div className="form-group"><label className="form-label">Opening quantity</label><input className="form-control" type="number" min="0" step=".1" name="quantity" defaultValue="0" required /></div><div className="form-group"><label className="form-label">Unit cost (₹)</label><input className="form-control" type="number" min="0" step=".01" name="unitCost" defaultValue="0" required /></div></div><div className="modal-footer"><button type="button" className="button" onClick={() => setDialog(null)}>Cancel</button><button type="submit" className="button primary"><PackagePlus size={13} /> Add inventory</button></div></form></Modal>}

      {dialog === "expense" && <Modal title="Add shop expense" description="For shop costs that are not recorded as inventory purchases." onClose={() => setDialog(null)}><form onSubmit={submitExpense}><div className="form-group"><label className="form-label">Expense title</label><input className="form-control" name="title" placeholder="e.g. Electricity bill" required /></div><div className="grid-two" style={{ gap: 8 }}><div className="form-group"><label className="form-label">Category</label><select className="form-control" name="category">{["Rent", "Electricity", "Gas Cylinder", "Supplies", "Cleaning", "Misc"].map((item) => <option key={item}>{item}</option>)}</select></div><div className="form-group"><label className="form-label">Amount (₹)</label><input className="form-control" name="amount" type="number" min="1" placeholder="0" required /></div></div><div className="form-group"><label className="form-label">Payment mode</label><select className="form-control" name="mode"><option>Cash</option><option>UPI</option></select></div><div className="modal-footer"><button type="button" className="button" onClick={() => setDialog(null)}>Cancel</button><button className="button primary" type="submit"><Plus size={13} /> Save expense</button></div></form></Modal>}

      {dialog === "customer" && <Modal title="Add a customer" description="Keep credit records linked to the right customer." onClose={() => setDialog(null)}><form onSubmit={submitCustomer}><div className="form-group"><label className="form-label">Customer name</label><input className="form-control" name="name" placeholder="Full name" required /></div><div className="form-group"><label className="form-label">Phone number</label><input className="form-control" name="phone" type="tel" inputMode="numeric" placeholder="10-digit mobile number" required /></div><div className="form-group"><label className="form-label">Tag / note</label><input className="form-control" name="tag" placeholder="Regular, Gym, Local..." /></div><div className="modal-footer"><button type="button" className="button" onClick={() => setDialog(null)}>Cancel</button><button type="submit" className="button primary"><Users size={13} /> Add customer</button></div></form></Modal>}

      {dialog === "payment" && <Modal title="Record a payment" description={`${data.customers.find((customer) => customer.id === selectedCustomer)?.name} · pending ${inr(data.customers.find((customer) => customer.id === selectedCustomer)?.due ?? 0)}`} onClose={() => setDialog(null)}><form onSubmit={submitPayment}><div className="form-group"><label className="form-label">Amount received (₹)</label><input className="form-control" name="amount" type="number" min="1" max={data.customers.find((customer) => customer.id === selectedCustomer)?.due} defaultValue={data.customers.find((customer) => customer.id === selectedCustomer)?.due} required /></div><div className="form-group"><label className="form-label">Payment mode</label><select className="form-control" name="mode"><option>Cash</option><option>UPI</option></select></div><div className="modal-footer"><button type="button" className="button" onClick={() => setDialog(null)}>Cancel</button><button type="submit" className="button primary"><Check size={13} /> Record payment</button></div></form></Modal>}

      {dialog === "menu" && <Modal title={selectedMenu ? "Edit menu item" : "Add menu item"} description="Configure price, category, cover photo, and the stock recipe." onClose={() => { setDialog(null); setSelectedMenu(null); setNewMenuPhoto(undefined); }} wide><form onSubmit={submitMenuItem}><div className="grid-two" style={{ gap: 8 }}><div className="form-group"><label className="form-label">Item name</label><input className="form-control" name="name" defaultValue={selectedMenu?.name} placeholder="e.g. Masala Omelette" required /></div><div className="form-group"><label className="form-label">Category</label><select className="form-control" name="category" defaultValue={selectedMenu?.category ?? "Eggs"}>{categoryFilters.slice(1).map((category) => <option key={category}>{category}</option>)}</select></div></div><div className="grid-two" style={{ gap: 8 }}><div className="form-group"><label className="form-label">Selling price (₹)</label><input className="form-control" name="price" type="number" min="1" defaultValue={selectedMenu?.price} required /></div><div className="form-group"><label className="form-label">Cost price (₹)</label><input className="form-control" name="cost" type="number" min="0" step=".01" defaultValue={selectedMenu?.cost} required /></div></div><div className="grid-two" style={{ gap: 8 }}><div className="form-group"><label className="form-label">Deduct from inventory</label><select className="form-control" name="stockId" defaultValue={selectedMenu?.stockId}>{data.inventory.map((item) => <option key={item.id} value={item.id}>{item.name} ({item.unit})</option>)}</select></div><div className="form-group"><label className="form-label">Units per sale</label><input className="form-control" name="recipeQty" type="number" min="1" defaultValue={selectedMenu?.recipeQty ?? 1} required /></div></div><div className="form-group"><label className="form-label">Cover photo</label><div style={{ display: "flex", alignItems: "center", gap: 11 }}>{(selectedMenu?.photo ?? newMenuPhoto) && <Image src={selectedMenu?.photo ?? newMenuPhoto ?? ""} alt="Menu item preview" width={45} height={45} unoptimized style={{ width: 45, height: 45, objectFit: "cover", borderRadius: 10 }} />}<input className="form-control" type="file" accept="image/*" onChange={(event) => void compressPhoto(event)} style={{ paddingTop: 8 }} /></div><div className="table-sub">Images are compressed in this demo browser. Connect Supabase Storage for shared partner uploads.</div></div><div className="modal-footer"><button type="button" className="button" onClick={() => { setDialog(null); setSelectedMenu(null); setNewMenuPhoto(undefined); }}>Cancel</button><button type="submit" className="button primary"><Check size={13} /> {selectedMenu ? "Save changes" : "Add to menu"}</button></div></form></Modal>}

      {dialog === "change-request" && selectedSale && <Modal title={`Request change · ${selectedSale.id}`} description="Your partner must review this proposal before the saved sale changes." onClose={() => { setDialog(null); setSelectedSale(null); }}><form onSubmit={submitSaleChangeRequest}><div className="notice" style={{ marginBottom: 13 }}><History size={13} />Current total {inr(selectedSale.total)} · {selectedSale.lines[0]?.quantity} × {selectedSale.lines[0]?.name}</div><div className="form-group"><label className="form-label">Correct first-line quantity</label><input className="form-control" type="number" name="quantity" min="1" defaultValue={selectedSale.lines[0]?.quantity} required /></div><div className="form-group"><label className="form-label">Reason for change</label><input className="form-control" name="reason" placeholder="Explain what needs correcting" required /></div><div className="modal-footer"><button type="button" className="button" onClick={() => { setDialog(null); setSelectedSale(null); }}>Cancel</button><button type="submit" className="button primary"><History size={13} /> Send for approval</button></div></form></Modal>}

      {dialog === "chutti" && <Modal title="Mark full-day chutti" description="Record a full-day holiday with a short reason for the attendance log." onClose={() => setDialog(null)}><form onSubmit={submitChutti}><div className="form-group"><label className="form-label">Reason</label><select className="form-control" name="reason"><option value="">Choose a reason</option><option>Festival</option><option>Personal</option><option>Maintenance</option><option>Weather</option><option>Other</option></select></div><div className="modal-footer"><button type="button" className="button" onClick={() => setDialog(null)}>Cancel</button><button type="submit" className="button primary">Confirm chutti</button></div></form></Modal>}

      <AnimatePresence>{toast && <motion.div className="toast" initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 12, opacity: 0 }}><CircleCheck size={15} style={{ color: "#63d889" }} />{toast}</motion.div>}</AnimatePresence>
    </div>
  );
}

function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  URL.revokeObjectURL(url);
}
