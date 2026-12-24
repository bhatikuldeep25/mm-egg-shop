export type Category = "Eggs" | "Beverages" | "Cigarettes" | "Snacks";
export type PaymentMode = "Cash" | "UPI" | "Udhar";
export type Section =
  | "overview"
  | "sale"
  | "inventory"
  | "menu"
  | "customers"
  | "expenses"
  | "analytics"
  | "reports"
  | "approvals";

export type MenuItem = {
  id: string;
  name: string;
  category: Category;
  price: number;
  cost: number;
  emoji: string;
  stockId: string;
  recipeQty: number;
  active: boolean;
  photo?: string;
};

export type InventoryItem = {
  id: string;
  name: string;
  unit: string;
  quantity: number;
  minimum: number;
  unitCost: number;
  emoji: string;
};

export type SaleLine = { itemId: string; name: string; quantity: number; price: number; cost: number };
export type Sale = {
  id: string;
  date: string;
  partner: string;
  payment: PaymentMode;
  customerId?: string;
  lines: SaleLine[];
  total: number;
};
export type Customer = { id: string; name: string; phone: string; tag: string; due: number; oldestDays: number };
export type Expense = { id: string; title: string; category: string; amount: number; mode: "Cash" | "UPI"; date: string; partner: string };
export type Purchase = { id: string; item: string; quantity: number; unit: string; total: number; supplier: string; date: string };
export type ShopLog = { date: string; status: "Open" | "Chutti" | "Partial"; opening: string; closing?: string; partner: string; reason?: string };
export type EditRequest = {
  id: string;
  title: string;
  detail: string;
  requester: string;
  date: string;
  amount: number;
  status: "pending" | "approved" | "rejected";
  action?: "edit" | "delete";
  oldSale?: Sale;
  newSale?: Sale;
};
export type CreditEntry = { id: string; customerId: string; date: string; type: "Sale" | "Payment"; description: string; amount: number; mode?: "Cash" | "UPI"; partner: string; saleId?: string };

export type ShopData = {
  menu: MenuItem[];
  inventory: InventoryItem[];
  sales: Sale[];
  customers: Customer[];
  creditEntries: CreditEntry[];
  expenses: Expense[];
  purchases: Purchase[];
  shopStatus: "Open" | "Closed";
  editRequests: EditRequest[];
};

const today = new Date();
const day = (offset: number, hour = 12) => {
  const date = new Date(today);
  date.setDate(date.getDate() - offset);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
};

export const initialMenu: MenuItem[] = [
  { id: "raw-egg", name: "Raw Egg", category: "Eggs", price: 8, cost: 5.2, emoji: "🥚", stockId: "raw-eggs", recipeQty: 1, active: true },
  { id: "omelette", name: "Omelette (2 Eggs)", category: "Eggs", price: 40, cost: 15, emoji: "🍳", stockId: "raw-eggs", recipeQty: 2, active: true },
  { id: "fried-egg", name: "Fried Egg", category: "Eggs", price: 15, cost: 7.5, emoji: "🍳", stockId: "raw-eggs", recipeQty: 1, active: true },
  { id: "boiled-egg", name: "Boiled Egg", category: "Eggs", price: 12, cost: 5.8, emoji: "🥚", stockId: "raw-eggs", recipeQty: 1, active: true },
  { id: "water", name: "Water Bottle (Pani)", category: "Beverages", price: 20, cost: 12, emoji: "💧", stockId: "water", recipeQty: 1, active: true },
  { id: "advance", name: "Advance", category: "Cigarettes", price: 15, cost: 10, emoji: "🚬", stockId: "advance", recipeQty: 1, active: true },
  { id: "goldflake", name: "Goldflake", category: "Cigarettes", price: 15, cost: 10, emoji: "🚬", stockId: "goldflake", recipeQty: 1, active: true },
  { id: "liberty", name: "Liberty", category: "Cigarettes", price: 7, cost: 4, emoji: "🚬", stockId: "liberty", recipeQty: 1, active: true },
  { id: "soya", name: "Soya Stick", category: "Snacks", price: 10, cost: 5, emoji: "🥨", stockId: "soya", recipeQty: 1, active: true },
  { id: "peanuts", name: "Peanuts", category: "Snacks", price: 10, cost: 5, emoji: "🥜", stockId: "peanuts", recipeQty: 1, active: true },
];
export const initialInventory: InventoryItem[] = [
  { id: "raw-eggs", name: "Raw Eggs", unit: "pieces", quantity: 186, minimum: 60, unitCost: 5.2, emoji: "🥚" },
  { id: "water", name: "Water Bottles", unit: "bottles", quantity: 28, minimum: 12, unitCost: 12, emoji: "💧" },
  { id: "advance", name: "Advance", unit: "sticks", quantity: 22, minimum: 10, unitCost: 10, emoji: "🚬" },
  { id: "goldflake", name: "Goldflake", unit: "sticks", quantity: 34, minimum: 10, unitCost: 10, emoji: "🚬" },
  { id: "liberty", name: "Liberty", unit: "sticks", quantity: 8, minimum: 10, unitCost: 4, emoji: "🚬" },
  { id: "soya", name: "Soya Sticks", unit: "pieces", quantity: 31, minimum: 12, unitCost: 5, emoji: "🥨" },
  { id: "peanuts", name: "Peanuts Packs", unit: "packs", quantity: 17, minimum: 10, unitCost: 5, emoji: "🥜" },
  { id: "oil", name: "Cooking Oil", unit: "litres", quantity: 4, minimum: 2, unitCost: 145, emoji: "🫗" },
  { id: "masala", name: "Masala", unit: "packs", quantity: 6, minimum: 3, unitCost: 24, emoji: "🌶️" },
  { id: "gas", name: "Gas Cylinder", unit: "cylinders", quantity: 1, minimum: 1, unitCost: 950, emoji: "🔥" },
];

export function createInitialData(): ShopData {
  const customers: Customer[] = [
    { id: "c1", name: "Rahul Sharma", phone: "9876543210", tag: "Regular", due: 240, oldestDays: 3 },
    { id: "c2", name: "Aman Verma", phone: "9812345678", tag: "Gym", due: 120, oldestDays: 1 },
    { id: "c3", name: "Suresh Kumar", phone: "9898765432", tag: "Local", due: 0, oldestDays: 0 },
    { id: "c4", name: "Karan Singh", phone: "9123456780", tag: "Regular", due: 85, oldestDays: 6 },
  ];
  const sales: Sale[] = [
    { id: "MM-2418", date: day(0, 9), partner: "Kuldeep", payment: "UPI", lines: [{ itemId: "omelette", name: "Omelette (2 Eggs)", quantity: 2, price: 40, cost: 15 }, { itemId: "water", name: "Water Bottle (Pani)", quantity: 1, price: 20, cost: 12 }], total: 100 },
    { id: "MM-2417", date: day(0, 8), partner: "Manish", payment: "Cash", lines: [{ itemId: "raw-egg", name: "Raw Egg", quantity: 4, price: 8, cost: 5.2 }], total: 32 },
    { id: "MM-2416", date: day(0, 7), partner: "Kuldeep", payment: "Udhar", customerId: "c1", lines: [{ itemId: "fried-egg", name: "Fried Egg", quantity: 4, price: 15, cost: 7.5 }], total: 60 },
    { id: "MM-2415", date: day(0, 7), partner: "Manish", payment: "UPI", lines: [{ itemId: "boiled-egg", name: "Boiled Egg", quantity: 3, price: 12, cost: 5.8 }, { itemId: "soya", name: "Soya Stick", quantity: 2, price: 10, cost: 5 }], total: 56 },
    { id: "MM-2414", date: day(1, 18), partner: "Kuldeep", payment: "Cash", lines: [{ itemId: "goldflake", name: "Goldflake", quantity: 2, price: 15, cost: 10 }, { itemId: "peanuts", name: "Peanuts", quantity: 1, price: 10, cost: 5 }], total: 40 },
    { id: "MM-2413", date: day(1, 15), partner: "Manish", payment: "Udhar", customerId: "c2", lines: [{ itemId: "omelette", name: "Omelette (2 Eggs)", quantity: 3, price: 40, cost: 15 }], total: 120 },
    { id: "MM-2412", date: day(1, 12), partner: "Kuldeep", payment: "UPI", lines: [{ itemId: "raw-egg", name: "Raw Egg", quantity: 6, price: 8, cost: 5.2 }], total: 48 },
    { id: "MM-2411", date: day(2, 19), partner: "Manish", payment: "Cash", lines: [{ itemId: "water", name: "Water Bottle (Pani)", quantity: 2, price: 20, cost: 12 }], total: 40 },
    { id: "MM-2410", date: day(3, 10), partner: "Kuldeep", payment: "Cash", lines: [{ itemId: "omelette", name: "Omelette (2 Eggs)", quantity: 2, price: 40, cost: 15 }, { itemId: "fried-egg", name: "Fried Egg", quantity: 1, price: 15, cost: 7.5 }], total: 95 },
    { id: "MM-2409", date: day(4, 17), partner: "Manish", payment: "UPI", lines: [{ itemId: "soya", name: "Soya Stick", quantity: 3, price: 10, cost: 5 }], total: 30 },
    { id: "MM-2408", date: day(5, 11), partner: "Kuldeep", payment: "Cash", lines: [{ itemId: "boiled-egg", name: "Boiled Egg", quantity: 8, price: 12, cost: 5.8 }], total: 96 },
    { id: "MM-2407", date: day(6, 14), partner: "Manish", payment: "Udhar", customerId: "c4", lines: [{ itemId: "raw-egg", name: "Raw Egg", quantity: 5, price: 8, cost: 5.2 }, { itemId: "peanuts", name: "Peanuts", quantity: 1, price: 10, cost: 5 }], total: 50 },
  ];
  return {
    menu: initialMenu.map((item) => ({ ...item })),
    inventory: initialInventory.map((item) => ({ ...item })),
    sales,
    customers,
    creditEntries: [
      { id: "l1", customerId: "c1", date: day(0, 7), type: "Sale", description: "4 × Fried Egg", amount: 60, partner: "Kuldeep", saleId: "MM-2416" },
      { id: "l2", customerId: "c1", date: day(0, 7), type: "Payment", description: "UPI payment received", amount: 100, mode: "UPI", partner: "Manish" },
      { id: "l3", customerId: "c1", date: day(3, 10), type: "Sale", description: "6 × Omelette", amount: 240, partner: "Manish" },
      { id: "l4", customerId: "c2", date: day(1, 15), type: "Sale", description: "3 × Omelette (2 Eggs)", amount: 120, partner: "Manish", saleId: "MM-2413" },
      { id: "l5", customerId: "c3", date: day(2, 11), type: "Sale", description: "2 × Water Bottle", amount: 40, partner: "Kuldeep" },
      { id: "l6", customerId: "c3", date: day(1, 17), type: "Payment", description: "Cash payment received", amount: 40, mode: "Cash", partner: "Kuldeep" },
      { id: "l7", customerId: "c4", date: day(6, 14), type: "Sale", description: "5 × Raw Egg · 1 × Peanuts", amount: 50, partner: "Manish", saleId: "MM-2407" },
      { id: "l8", customerId: "c4", date: day(2, 9), type: "Sale", description: "Top-up", amount: 35, partner: "Kuldeep" },
    ],
    expenses: [
      { id: "e1", title: "Morning milk & masala", category: "Supplies", amount: 180, mode: "Cash", date: day(0, 8), partner: "Kuldeep" },
      { id: "e2", title: "Electricity bill", category: "Utilities", amount: 850, mode: "UPI", date: day(1, 13), partner: "Manish" },
      { id: "e3", title: "Gas cylinder", category: "Utilities", amount: 950, mode: "Cash", date: day(3, 10), partner: "Kuldeep" },
    ],
    purchases: [
      { id: "p1", item: "Raw Eggs", quantity: 120, unit: "pieces", total: 624, supplier: "Sharma Poultry", date: day(0, 6) },
      { id: "p2", item: "Water Bottles", quantity: 24, unit: "bottles", total: 288, supplier: "City Beverages", date: day(1, 7) },
    ],
    shopStatus: "Open",
    editRequests: [
      {
        id: "r1",
        title: `Sale #${sales[5].id}`,
        detail: "Quantity correction · Omelette 3 → 4",
        requester: sales[5].partner,
        date: day(0, 8),
        amount: 160,
        status: "pending",
        action: "edit",
        oldSale: structuredClone(sales[5]),
        newSale: { ...structuredClone(sales[5]), total: 160, lines: [{ ...sales[5].lines[0], quantity: 4 }] },
      },
      { id: "r2", title: "Stock purchase", detail: "Review purchase correction · Sharma Poultry", requester: "Kuldeep", date: day(1, 9), amount: 620, status: "pending" },
    ],
  };
}

export const chartWeek = [
  { day: "Mon", revenue: 2240, expenses: 680, profit: 1032 },
  { day: "Tue", revenue: 1890, expenses: 420, profit: 912 },
  { day: "Wed", revenue: 2760, expenses: 810, profit: 1184 },
  { day: "Thu", revenue: 2480, expenses: 510, profit: 1190 },
  { day: "Fri", revenue: 3210, expenses: 920, profit: 1466 },
  { day: "Sat", revenue: 2860, expenses: 740, profit: 1340 },
  { day: "Sun", revenue: 3140, expenses: 620, profit: 1572 },
];
