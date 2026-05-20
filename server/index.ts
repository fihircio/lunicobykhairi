import crypto from "node:crypto";
import express, { type Request, type Response } from "express";
import { fileURLToPath } from "node:url";
import { createDatabase, type Batch, type Order } from "./db";

const app = express();
const db = await createDatabase();
const port = Number(process.env.PORT ?? 4000);
const nodeEnv = process.env.NODE_ENV ?? "development";
const isDevelopment = nodeEnv !== "production";
const frontendUrl = process.env.FRONTEND_URL ?? "http://127.0.0.1:3000";
const billplzBaseUrl = process.env.BILLPLZ_BASE_URL ?? "https://www.billplz.com/api/v3";

app.use((req, res, next) => {
  const allowedOrigin = process.env.CORS_ORIGIN ?? "*";

  res.header("Access-Control-Allow-Origin", allowedOrigin);
  res.header("Vary", "Origin");
  res.header("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type,Authorization");

  if (req.method === "OPTIONS") {
    res.sendStatus(204);
    return;
  }

  next();
});

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: false }));

type BillplzBill = {
  id: string;
  url: string;
  paid: boolean;
  state: "due" | "paid" | "deleted";
  amount: number;
};

const nowIso = () => new Date().toISOString();

const getPublicStateFromBatch = (batch: Batch) => {
  const reservedPercent = Math.round((batch.reservedUnits / batch.plannedUnits) * 100);
  const availableUnits = Math.max(batch.plannedUnits - batch.reservedUnits, 0);
  const publicStatus = availableUnits <= 0 ? "fully_booked" : reservedPercent >= 90 ? "nearly_full" : "open";

  return {
    batch: {
      id: batch.id,
      name: batch.name,
      status: batch.status,
      plannedUnits: batch.plannedUnits,
      reservedUnits: batch.reservedUnits,
      paidUnits: batch.paidUnits,
      packedUnits: batch.packedUnits,
      availableUnits,
      reservedPercent,
      priceMyr: batch.priceMyr,
      opensAt: batch.opensAt,
      closesAt: batch.closesAt,
      nextOpensAt: batch.nextOpensAt,
      pickupWindow: batch.pickupWindow,
    },
    allocation: {
      unitNumber: Math.min(batch.reservedUnits + 1, batch.plannedUnits),
      expiresAt: batch.closesAt,
      status: publicStatus,
    },
    ticker: [
      `ALLOCATION SECURED: 1 Box (${batch.id})`,
      `${batch.id}: ${reservedPercent}% Reserved`,
      `INTEGRITY RADIUS: ${availableUnits} allocation${availableUnits === 1 ? "" : "s"} under review`,
      `PRIVATE COURIER: Next dispatch ${batch.pickupWindow}`,
    ],
  };
};

const buildXSignature = (payload: Record<string, unknown>, secret: string) => {
  const source = Object.entries(payload)
    .filter(([key]) => key !== "x_signature" && key !== "billplz[x_signature]")
    .map(([key, value]) => `${key.replace(/^billplz\[(.+)\]$/, "billplz$1")}${value ?? ""}`)
    .sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))
    .join("|");

  return crypto.createHmac("sha256", secret).update(source).digest("hex");
};

const isBillplzSignatureValid = (payload: Record<string, unknown>) => {
  const secret = process.env.BILLPLZ_X_SIGNATURE_KEY;
  const signature = String(payload.x_signature ?? payload["billplz[x_signature]"] ?? "");

  if (!secret || !signature) return false;

  const expected = buildXSignature(payload, secret);
  if (expected.length !== signature.length) return false;

  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
};

const createAdminDashboardData = async () => {
  const [orders, waitlist, batch] = await Promise.all([db.getOrders(), db.getWaitlist(), db.getActiveBatch()]);
  const today = new Date().toISOString().slice(0, 10);
  const paidOrders = orders.filter((order) => order.status !== "pending_payment" && order.status !== "cancelled" && order.status !== "failed");
  const pendingOrders = orders.filter((order) => order.status === "pending_payment");
  const revenueMyr = paidOrders.reduce((sum, order) => sum + order.totalMyr, 0);
  const conversion = orders.length + waitlist.length > 0 ? Math.round((paidOrders.length / (orders.length + waitlist.length)) * 1000) / 10 : 0;

  return {
    metrics: [
      { label: "Today's Orders", value: String(orders.filter((order) => order.createdAt.startsWith(today)).length), detail: `${db.mode} database`, tone: "gold" },
      { label: "Paid", value: String(paidOrders.length), detail: `RM ${revenueMyr.toLocaleString("en-MY")} captured`, tone: "green" },
      { label: "Pending", value: String(pendingOrders.length), detail: "Awaiting Billplz callback", tone: "yellow" },
      { label: "Revenue", value: `RM ${revenueMyr.toLocaleString("en-MY")}`, detail: "Paid allocations only", tone: "gold" },
      { label: "Conversion", value: `${conversion}%`, detail: "Waitlist/order to paid", tone: "neutral" },
    ],
    batch: {
      batchId: batch.id,
      capacity: batch.plannedUnits,
      reserved: batch.reservedUnits,
      paid: batch.paidUnits,
      packed: batch.packedUnits,
      integrityRadiusKm: 15,
      radiusPassRate: 91,
      nextDispatchWindow: batch.pickupWindow,
    },
    orders: orders.map((order) => ({
      id: order.id,
      customer: order.customerName,
      postcode: order.postcode,
      source: order.source,
      amount: order.totalMyr,
      status: order.status === "pending_payment" ? "pending" : order.status === "failed" || order.status === "cancelled" ? "failed" : order.status === "ready" ? "packed" : "paid",
      batch: batch.id,
      placedAt: new Date(order.createdAt).toLocaleTimeString("en-MY", { hour: "2-digit", minute: "2-digit" }),
      billplzId: order.billId,
    })),
    waitlist: waitlist.map((lead) => ({
      id: lead.id,
      name: lead.name,
      postcode: lead.postcode,
      source: lead.source,
      request: lead.requestType,
      status: lead.status === "contacted" || lead.status === "converted" ? "qualified" : lead.status,
      referralCode: lead.referralCode,
      createdAt: new Date(lead.createdAt).toLocaleTimeString("en-MY", { hour: "2-digit", minute: "2-digit" }),
    })),
    sourceMix: [
      { label: "Registry", value: 42, detail: "High intent" },
      { label: "Instagram", value: 31, detail: "DM assisted" },
      { label: "Referral", value: 19, detail: "Inner circle" },
      { label: "Search", value: 8, detail: "Discovery" },
    ],
    postcodeDemand: [
      { postcode: "50480", area: "Bukit Tunku", demand: 14, integrity: "inside" },
      { postcode: "59000", area: "Bangsar", demand: 11, integrity: "inside" },
      { postcode: "60000", area: "Damansara", demand: 9, integrity: "inside" },
      { postcode: "40150", area: "Shah Alam", demand: 5, integrity: "watch" },
    ],
    funnel: [
      { label: "Visitors", value: 1240, detail: "100%" },
      { label: "Waitlist starts", value: 188, detail: "15.2%" },
      { label: "Qualified leads", value: 112, detail: "59.5%" },
      { label: "Paid orders", value: paidOrders.length, detail: `${conversion}%` },
    ],
  };
};

const createBillplzBill = async (order: Order, batch: Batch): Promise<BillplzBill> => {
  const apiKey = process.env.BILLPLZ_API_KEY;
  const collectionId = process.env.BILLPLZ_COLLECTION_ID;

  if (!apiKey || !collectionId) {
    throw new Error("Billplz is not configured. Set BILLPLZ_API_KEY and BILLPLZ_COLLECTION_ID.");
  }

  if (!process.env.API_PUBLIC_URL) {
    throw new Error("API_PUBLIC_URL is required so Billplz can reach /api/billplz/callback.");
  }

  const amount = Math.round(order.totalMyr * 100);
  const body = new URLSearchParams({
    collection_id: collectionId,
    description: `${order.sku} (${order.id})`,
    email: order.customerEmail,
    name: order.customerName,
    amount: String(amount),
    callback_url: `${process.env.API_PUBLIC_URL}/api/billplz/callback`,
    redirect_url: `${frontendUrl}/payment/return?order_id=${encodeURIComponent(order.id)}`,
    reference_1_label: "Order",
    reference_1: order.id,
    reference_2_label: "Batch",
    reference_2: batch.id,
    deliver: "false",
  });

  const response = await fetch(`${billplzBaseUrl}/bills`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${apiKey}:`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });

  const data = (await response.json()) as Partial<BillplzBill> & { error?: unknown };

  if (!response.ok || !data.id || !data.url) {
    throw new Error(`Billplz bill creation failed: ${JSON.stringify(data)}`);
  }

  return {
    id: data.id,
    url: data.url,
    paid: Boolean(data.paid),
    state: data.state ?? "due",
    amount: Number(data.amount ?? amount),
  };
};

app.get("/api/health", (_req: Request, res: Response) => {
  res.json({
    ok: true,
    service: "lunico-admin-api",
    environment: nodeEnv,
    database: db.mode,
    billplzConfigured: Boolean(process.env.BILLPLZ_API_KEY && process.env.BILLPLZ_COLLECTION_ID),
    timestamp: nowIso(),
  });
});

app.get("/api/public/state", async (_req: Request, res: Response) => {
  res.json(getPublicStateFromBatch(await db.getActiveBatch()));
});

app.get("/api/admin/dashboard", async (_req: Request, res: Response) => {
  res.json(await createAdminDashboardData());
});

app.get("/api/admin/overview", async (_req: Request, res: Response) => {
  res.json({
    analytics: (await createAdminDashboardData()).metrics,
    recentOrders: (await db.getOrders()).slice(0, 10),
    latestWaitlistLeads: (await db.getWaitlist()).slice(0, 10),
    activeBatches: await db.getBatches(),
  });
});

app.get("/api/admin/orders", async (_req: Request, res: Response) => {
  res.json({ orders: await db.getOrders() });
});

app.get("/api/admin/waitlist", async (_req: Request, res: Response) => {
  res.json({ waitlist: await db.getWaitlist() });
});

app.get("/api/admin/batches", async (_req: Request, res: Response) => {
  res.json({ batches: await db.getBatches() });
});

app.get("/api/checkout/status", async (req: Request, res: Response) => {
  const orderId = String(req.query.order_id ?? "");
  const billId = String(req.query.bill_id ?? req.query["billplz[id]"] ?? "");
  const order = await db.findOrderByOrderOrBillId(orderId, billId);

  if (!order) {
    res.status(404).json({ error: "Order not found." });
    return;
  }

  res.json({
    orderId: order.id,
    billId: order.billId,
    status: order.status,
    paid: order.status === "paid" || order.status === "in_production" || order.status === "ready" || order.status === "fulfilled",
    paidAt: order.paidAt,
    amountMyr: order.totalMyr,
  });
});

app.post("/api/checkout/create-bill", async (req: Request, res: Response) => {
  const batch = await db.getActiveBatch();
  const { customerName, customerEmail, phone, postcode, amountMyr = batch.priceMyr } = req.body ?? {};

  if (!customerName || !customerEmail || typeof amountMyr !== "number") {
    res.status(400).json({
      error: "customerName, customerEmail, and numeric amountMyr are required.",
    });
    return;
  }

  const order: Order = {
    id: `UN-${Date.now().toString().slice(-6)}`,
    customerName: String(customerName),
    customerEmail: String(customerEmail),
    phone: String(phone ?? ""),
    postcode: String(postcode ?? "50480"),
    source: "Registry checkout",
    sku: batch.name,
    quantity: 1,
    status: "pending_payment",
    paymentProvider: "billplz",
    totalMyr: batch.priceMyr,
    fulfillmentSlot: batch.pickupWindow,
    createdAt: nowIso(),
  };

  await db.createOrder(order);

  if (isDevelopment && (!process.env.BILLPLZ_API_KEY || !process.env.BILLPLZ_COLLECTION_ID)) {
    order.billId = `dev_bill_${order.id.toLowerCase()}`;
    order.billUrl = `${frontendUrl}/payment/return?order_id=${encodeURIComponent(order.id)}&bill_id=${encodeURIComponent(order.billId)}&dev_pending=true`;
    await db.updateOrder(order);

    res.status(202).json({
      mode: "development",
      orderId: order.id,
      billId: order.billId,
      hostedUrl: order.billUrl,
      message: "Development placeholder only. Payment remains pending until a verified callback is received.",
    });
    return;
  }

  try {
    const bill = await createBillplzBill(order, batch);
    order.billId = bill.id;
    order.billUrl = bill.url;
    await db.updateOrder(order);

    res.status(201).json({
      mode: nodeEnv,
      orderId: order.id,
      billId: bill.id,
      hostedUrl: bill.url,
    });
  } catch (error) {
    order.status = "failed";
    await db.updateOrder(order);
    res.status(502).json({
      error: error instanceof Error ? error.message : "Unable to create Billplz bill.",
    });
  }
});

app.post("/api/billplz/callback", async (req: Request, res: Response) => {
  const payload = req.body as Record<string, unknown>;
  const verified = isBillplzSignatureValid(payload);

  if (!verified) {
    res.status(400).json({
      received: true,
      verified: false,
      paymentRecorded: false,
      message: "Invalid or missing Billplz x_signature.",
    });
    return;
  }

  const billId = String(payload.id ?? "");
  const paid = String(payload.paid) === "true" || payload.paid === true || String(payload.state) === "paid";
  const order = await db.updateOrderByBillId(billId, {
    status: paid ? "paid" : "pending_payment",
    paidAt: paid ? String(payload.paid_at ?? nowIso()) : undefined,
  });

  if (!order) {
    res.status(200).json({
      received: true,
      verified: true,
      paymentRecorded: false,
      message: "Valid callback, but no local order matched this bill ID.",
    });
    return;
  }

  res.status(200).json({
    received: true,
    verified: true,
    paymentRecorded: paid,
    orderId: order.id,
  });
});

const isDirectRun = process.argv[1] === fileURLToPath(import.meta.url);

if (isDirectRun) {
  app.listen(port, "0.0.0.0", () => {
    console.log(`L'Unico admin API listening on http://0.0.0.0:${port} (${db.mode} DB)`);
  });
}

export default app;
