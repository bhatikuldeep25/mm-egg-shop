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

export function createInitialData(): ShopData {
  return {
    menu: [],
    inventory: [],
    sales: [],
    customers: [],
    creditEntries: [],
    expenses: [],
    purchases: [],
    shopStatus: "Closed",
    editRequests: [],
  };
}

export const chartWeek = [
  { day: "Mon", revenue: 0, expenses: 0, profit: 0 },
  { day: "Tue", revenue: 0, expenses: 0, profit: 0 },
  { day: "Wed", revenue: 0, expenses: 0, profit: 0 },
  { day: "Thu", revenue: 0, expenses: 0, profit: 0 },
  { day: "Fri", revenue: 0, expenses: 0, profit: 0 },
  { day: "Sat", revenue: 0, expenses: 0, profit: 0 },
  { day: "Sun", revenue: 0, expenses: 0, profit: 0 },
];
