import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export type OrderStatus = "pending_payment" | "paid" | "in_production" | "ready" | "fulfilled" | "cancelled" | "failed";
export type BatchStatus = "planned" | "mixing" | "setting" | "packing" | "ready";
export type WaitlistStatus = "new" | "contacted" | "converted" | "qualified" | "invited" | "outside-radius";

export type Order = {
  id: string;
  customerName: string;
  customerEmail: string;
  phone: string;
  postcode: string;
  source: string;
  sku: string;
  quantity: number;
  status: OrderStatus;
  paymentProvider: "billplz";
  billId?: string;
  billUrl?: string;
  paidAt?: string;
  totalMyr: number;
  fulfillmentSlot: string;
  createdAt: string;
};

export type WaitlistLead = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  postcode: string;
  requestType: string;
  source: "instagram" | "site" | "referral" | "event" | "search";
  status: WaitlistStatus;
  referralCode?: string;
  createdAt: string;
};

export type Batch = {
  id: string;
  name: string;
  status: BatchStatus;
  plannedUnits: number;
  reservedUnits: number;
  paidUnits: number;
  packedUnits: number;
  priceMyr: number;
  opensAt: string;
  closesAt: string;
  nextOpensAt: string;
  productionDate: string;
  pickupWindow: string;
};

export type DatabaseSnapshot = {
  orders: Order[];
  waitlist: WaitlistLead[];
  batches: Batch[];
};

export interface Database {
  mode: "json" | "postgres";
  getOrders(): Promise<Order[]>;
  getWaitlist(): Promise<WaitlistLead[]>;
  getBatches(): Promise<Batch[]>;
  getActiveBatch(): Promise<Batch>;
  createOrder(order: Order): Promise<Order>;
  updateOrder(order: Order): Promise<Order>;
  findOrderByOrderOrBillId(orderId?: string, billId?: string): Promise<Order | undefined>;
  updateOrderByBillId(billId: string, patch: Partial<Order>): Promise<Order | undefined>;
}

export const seedData: DatabaseSnapshot = {
  orders: [
    {
      id: "UN-1842",
      customerName: "Aisha Rahman",
      customerEmail: "aisha@example.com",
      phone: "+60125550198",
      postcode: "50480",
      source: "Registry key",
      sku: "Batch #007 Signature Tiramisù",
      quantity: 1,
      status: "paid",
      paymentProvider: "billplz",
      billId: "BPZ-77A9",
      paidAt: "2026-05-07T01:18:00.000Z",
      totalMyr: 170,
      fulfillmentSlot: "2026-05-07 17:00-19:00",
      createdAt: "2026-05-07T01:18:00.000Z",
    },
    {
      id: "UN-1843",
      customerName: "Marcus Lim",
      customerEmail: "marcus@example.com",
      phone: "+60175550140",
      postcode: "59000",
      source: "Instagram DM",
      sku: "Batch #007 Signature Tiramisù",
      quantity: 1,
      status: "ready",
      paymentProvider: "billplz",
      billId: "BPZ-77B1",
      paidAt: "2026-05-07T02:06:00.000Z",
      totalMyr: 170,
      fulfillmentSlot: "2026-05-07 17:00-19:00",
      createdAt: "2026-05-07T02:06:00.000Z",
    },
    {
      id: "UN-1844",
      customerName: "Nadia Azlan",
      customerEmail: "nadia@example.com",
      phone: "+60195550171",
      postcode: "60000",
      source: "Referral",
      sku: "Batch #007 Signature Tiramisù",
      quantity: 1,
      status: "pending_payment",
      paymentProvider: "billplz",
      billId: "BPZ-77C2",
      totalMyr: 170,
      fulfillmentSlot: "2026-05-08 11:00-13:00",
      createdAt: "2026-05-07T03:42:00.000Z",
    },
  ],
  waitlist: [
    {
      id: "WL-920",
      name: "Priya Menon",
      email: "priya@example.com",
      phone: "+60125550111",
      postcode: "59200",
      requestType: "Private batch",
      source: "instagram",
      status: "qualified",
      referralCode: "UNICO_INNER",
      createdAt: "2026-05-07T00:54:00.000Z",
    },
    {
      id: "WL-921",
      name: "Tengku Haris",
      email: "haris@example.com",
      postcode: "50480",
      requestType: "Corporate 8-box",
      source: "referral",
      status: "new",
      referralCode: "KHAIRI_007",
      createdAt: "2026-05-07T02:27:00.000Z",
    },
    {
      id: "WL-922",
      name: "Chloe Ong",
      email: "chloe@example.com",
      postcode: "47100",
      requestType: "Private batch",
      source: "search",
      status: "outside-radius",
      createdAt: "2026-05-07T03:11:00.000Z",
    },
  ],
  batches: [
    {
      id: "#007",
      name: "Batch #007 Signature Tiramisù",
      status: "packing",
      plannedUnits: 42,
      reservedUnits: 36,
      paidUnits: 31,
      packedUnits: 18,
      priceMyr: 170,
      opensAt: "2026-05-07T00:00:00.000Z",
      closesAt: "2026-05-07T13:30:00.000Z",
      nextOpensAt: "2026-05-11T02:00:00.000Z",
      productionDate: "2026-05-07",
      pickupWindow: "2026-05-07 17:00-19:00",
    },
  ],
};

const cloneSeed = (): DatabaseSnapshot => JSON.parse(JSON.stringify(seedData));

class JsonDatabase implements Database {
  mode = "json" as const;
  private data: DatabaseSnapshot | null = null;

  constructor(private readonly filePath: string) {}

  private async read() {
    if (this.data) return this.data;

    try {
      this.data = JSON.parse(await readFile(this.filePath, "utf8")) as DatabaseSnapshot;
    } catch {
      this.data = cloneSeed();
      await this.write();
    }

    return this.data;
  }

  private async write() {
    if (!this.data) return;
    await mkdir(path.dirname(this.filePath), { recursive: true });
    await writeFile(this.filePath, `${JSON.stringify(this.data, null, 2)}\n`);
  }

  async getOrders() {
    return (await this.read()).orders;
  }

  async getWaitlist() {
    return (await this.read()).waitlist;
  }

  async getBatches() {
    return (await this.read()).batches;
  }

  async getActiveBatch() {
    const batch = (await this.getBatches())[0];
    if (!batch) throw new Error("No active batch configured.");
    return batch;
  }

  async createOrder(order: Order) {
    const data = await this.read();
    data.orders.unshift(order);
    await this.write();
    return order;
  }

  async updateOrder(order: Order) {
    const data = await this.read();
    const index = data.orders.findIndex((item) => item.id === order.id);
    if (index === -1) data.orders.unshift(order);
    else data.orders[index] = order;
    await this.write();
    return order;
  }

  async findOrderByOrderOrBillId(orderId?: string, billId?: string) {
    const orders = await this.getOrders();
    return orders.find((order) => Boolean(orderId && order.id === orderId) || Boolean(billId && order.billId === billId));
  }

  async updateOrderByBillId(billId: string, patch: Partial<Order>) {
    const order = await this.findOrderByOrderOrBillId(undefined, billId);
    if (!order) return undefined;
    return this.updateOrder({ ...order, ...patch });
  }
}

class PostgresDatabase implements Database {
  mode = "postgres" as const;
  private pool: any;

  constructor(pool: any) {
    this.pool = pool;
  }

  static async create(databaseUrl: string) {
    const importer = new Function("specifier", "return import(specifier)") as (specifier: string) => Promise<any>;
    const pg = await importer("pg");
    const pool = new pg.Pool({
      connectionString: databaseUrl,
      ssl: databaseUrl.includes("localhost") || databaseUrl.includes("127.0.0.1") ? false : { rejectUnauthorized: false },
    });
    const db = new PostgresDatabase(pool);
    await db.init();
    return db;
  }

  private async init() {
    await this.pool.query(`
      create table if not exists batches (
        id text primary key,
        name text not null,
        status text not null,
        planned_units integer not null,
        reserved_units integer not null,
        paid_units integer not null,
        packed_units integer not null,
        price_myr numeric not null,
        opens_at timestamptz not null,
        closes_at timestamptz not null,
        next_opens_at timestamptz not null,
        production_date text not null,
        pickup_window text not null,
        active boolean not null default false
      );

      create table if not exists orders (
        id text primary key,
        customer_name text not null,
        customer_email text not null,
        phone text not null,
        postcode text not null,
        source text not null,
        sku text not null,
        quantity integer not null,
        status text not null,
        payment_provider text not null,
        bill_id text,
        bill_url text,
        paid_at timestamptz,
        total_myr numeric not null,
        fulfillment_slot text not null,
        created_at timestamptz not null
      );

      create table if not exists waitlist_leads (
        id text primary key,
        name text not null,
        email text not null,
        phone text,
        postcode text not null,
        request_type text not null,
        source text not null,
        status text not null,
        referral_code text,
        created_at timestamptz not null
      );
    `);

    const count = await this.pool.query("select count(*)::int as count from batches");
    if (count.rows[0]?.count === 0) {
      for (const batch of seedData.batches) await this.insertBatch(batch, true);
      for (const order of seedData.orders) await this.createOrder(order);
      for (const lead of seedData.waitlist) await this.insertWaitlistLead(lead);
    }
  }

  private rowToOrder(row: any): Order {
    return {
      id: row.id,
      customerName: row.customer_name,
      customerEmail: row.customer_email,
      phone: row.phone,
      postcode: row.postcode,
      source: row.source,
      sku: row.sku,
      quantity: Number(row.quantity),
      status: row.status,
      paymentProvider: row.payment_provider,
      billId: row.bill_id ?? undefined,
      billUrl: row.bill_url ?? undefined,
      paidAt: row.paid_at ? new Date(row.paid_at).toISOString() : undefined,
      totalMyr: Number(row.total_myr),
      fulfillmentSlot: row.fulfillment_slot,
      createdAt: new Date(row.created_at).toISOString(),
    };
  }

  private rowToBatch(row: any): Batch {
    return {
      id: row.id,
      name: row.name,
      status: row.status,
      plannedUnits: Number(row.planned_units),
      reservedUnits: Number(row.reserved_units),
      paidUnits: Number(row.paid_units),
      packedUnits: Number(row.packed_units),
      priceMyr: Number(row.price_myr),
      opensAt: new Date(row.opens_at).toISOString(),
      closesAt: new Date(row.closes_at).toISOString(),
      nextOpensAt: new Date(row.next_opens_at).toISOString(),
      productionDate: row.production_date,
      pickupWindow: row.pickup_window,
    };
  }

  private rowToWaitlistLead(row: any): WaitlistLead {
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      phone: row.phone ?? undefined,
      postcode: row.postcode,
      requestType: row.request_type,
      source: row.source,
      status: row.status,
      referralCode: row.referral_code ?? undefined,
      createdAt: new Date(row.created_at).toISOString(),
    };
  }

  private async insertBatch(batch: Batch, active = false) {
    await this.pool.query(
      `insert into batches (id, name, status, planned_units, reserved_units, paid_units, packed_units, price_myr, opens_at, closes_at, next_opens_at, production_date, pickup_window, active)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
       on conflict (id) do update set
        name = excluded.name,
        status = excluded.status,
        planned_units = excluded.planned_units,
        reserved_units = excluded.reserved_units,
        paid_units = excluded.paid_units,
        packed_units = excluded.packed_units,
        price_myr = excluded.price_myr,
        opens_at = excluded.opens_at,
        closes_at = excluded.closes_at,
        next_opens_at = excluded.next_opens_at,
        production_date = excluded.production_date,
        pickup_window = excluded.pickup_window,
        active = excluded.active`,
      [
        batch.id,
        batch.name,
        batch.status,
        batch.plannedUnits,
        batch.reservedUnits,
        batch.paidUnits,
        batch.packedUnits,
        batch.priceMyr,
        batch.opensAt,
        batch.closesAt,
        batch.nextOpensAt,
        batch.productionDate,
        batch.pickupWindow,
        active,
      ],
    );
  }

  private async insertWaitlistLead(lead: WaitlistLead) {
    await this.pool.query(
      `insert into waitlist_leads (id, name, email, phone, postcode, request_type, source, status, referral_code, created_at)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       on conflict (id) do nothing`,
      [lead.id, lead.name, lead.email, lead.phone ?? null, lead.postcode, lead.requestType, lead.source, lead.status, lead.referralCode ?? null, lead.createdAt],
    );
  }

  async getOrders() {
    const result = await this.pool.query("select * from orders order by created_at desc");
    return result.rows.map((row: any) => this.rowToOrder(row));
  }

  async getWaitlist() {
    const result = await this.pool.query("select * from waitlist_leads order by created_at desc");
    return result.rows.map((row: any) => this.rowToWaitlistLead(row));
  }

  async getBatches() {
    const result = await this.pool.query("select * from batches order by active desc, opens_at desc");
    return result.rows.map((row: any) => this.rowToBatch(row));
  }

  async getActiveBatch() {
    const result = await this.pool.query("select * from batches where active = true order by opens_at desc limit 1");
    const row = result.rows[0] ?? (await this.pool.query("select * from batches order by opens_at desc limit 1")).rows[0];
    if (!row) throw new Error("No active batch configured.");
    return this.rowToBatch(row);
  }

  async createOrder(order: Order) {
    await this.pool.query(
      `insert into orders (id, customer_name, customer_email, phone, postcode, source, sku, quantity, status, payment_provider, bill_id, bill_url, paid_at, total_myr, fulfillment_slot, created_at)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
       on conflict (id) do update set
        customer_name = excluded.customer_name,
        customer_email = excluded.customer_email,
        phone = excluded.phone,
        postcode = excluded.postcode,
        source = excluded.source,
        sku = excluded.sku,
        quantity = excluded.quantity,
        status = excluded.status,
        payment_provider = excluded.payment_provider,
        bill_id = excluded.bill_id,
        bill_url = excluded.bill_url,
        paid_at = excluded.paid_at,
        total_myr = excluded.total_myr,
        fulfillment_slot = excluded.fulfillment_slot`,
      [
        order.id,
        order.customerName,
        order.customerEmail,
        order.phone,
        order.postcode,
        order.source,
        order.sku,
        order.quantity,
        order.status,
        order.paymentProvider,
        order.billId ?? null,
        order.billUrl ?? null,
        order.paidAt ?? null,
        order.totalMyr,
        order.fulfillmentSlot,
        order.createdAt,
      ],
    );
    return order;
  }

  async updateOrder(order: Order) {
    return this.createOrder(order);
  }

  async findOrderByOrderOrBillId(orderId?: string, billId?: string) {
    const result = await this.pool.query("select * from orders where id = $1 or bill_id = $2 limit 1", [orderId ?? "", billId ?? ""]);
    return result.rows[0] ? this.rowToOrder(result.rows[0]) : undefined;
  }

  async updateOrderByBillId(billId: string, patch: Partial<Order>) {
    const order = await this.findOrderByOrderOrBillId(undefined, billId);
    if (!order) return undefined;
    return this.updateOrder({ ...order, ...patch });
  }
}

export const createDatabase = async (): Promise<Database> => {
  if (process.env.DATABASE_URL) {
    try {
      return await PostgresDatabase.create(process.env.DATABASE_URL);
    } catch (error) {
      if (process.env.NODE_ENV === "production") throw error;
      console.warn(`Postgres unavailable, falling back to local JSON DB: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  return new JsonDatabase(process.env.LOCAL_DB_PATH ?? path.resolve(".data/lunico-db.json"));
};
