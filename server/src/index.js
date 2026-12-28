import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import pg from 'pg';
import { z } from 'zod';

const app = express();
const port = Number(process.env.PORT || 3000);
const pool = process.env.DATABASE_URL ? new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.DATABASE_SSL === 'false' ? false : { rejectUnauthorized: false } }) : null;
app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: (process.env.ALLOWED_ORIGINS || '').split(',').filter(Boolean), methods: ['GET','POST'], allowedHeaders: ['Content-Type','X-Telegram-Bot-Api-Secret-Token'] }));
app.use(rateLimit({ windowMs: 60_000, limit: 90, standardHeaders: 'draft-7', legacyHeaders: false }));
app.use(express.json({ limit: '32kb' }));

app.get('/health', async (_req,res) => {
  let database = 'not_configured';
  if (pool) { try { await pool.query('SELECT 1'); database = 'connected'; } catch { database = 'unavailable'; } }
  res.status(database === 'unavailable' ? 503 : 200).json({ ok: database !== 'unavailable', service: 'RAMURE API', database });
});

app.get('/api/categories', (_req,res) => res.json([
  { id:'gifts', title:'Gifts' }, { id:'usernames', title:'Usernames' },
  { id:'numbers', title:'Numbers' }, { id:'collections', title:'Collections' }, { id:'nft', title:'NFT' }
]));

app.get('/api/listings', async (req,res) => {
  if (!pool) return res.status(503).json({ error:'database_not_configured' });
  const category = z.enum(['gifts','usernames','numbers','collections','nft']).safeParse(req.query.category);
  if (req.query.category && !category.success) return res.status(400).json({ error:'invalid_category' });
  try {
    const values = [];
    let where = "status = 'active'";
    if (category.success) { values.push(category.data); where += ' AND category = $1'; }
    const result = await pool.query(`SELECT id, category, title, description, price_amount, price_currency, asset_reference, created_at FROM listings WHERE ${where} ORDER BY created_at DESC LIMIT 50`, values);
    res.json({ items: result.rows });
  } catch { res.status(500).json({ error:'listings_unavailable' }); }
});

// Telegram sends successful payment updates here. A verified webhook is still not
// sufficient to deliver an asset: fulfillment must be implemented per asset provider.
app.post('/api/telegram/webhook', async (req,res) => {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!secret || req.get('X-Telegram-Bot-Api-Secret-Token') !== secret) return res.sendStatus(401);
  const update = req.body;
  if (update?.pre_checkout_query) {
    // Reject until a server-side order and its price have been verified.
    return res.json({ ok:true, action:'pre_checkout_requires_order_verification' });
  }
  if (update?.message?.successful_payment) {
    // Record/fulfill only after order lookup and duplicate-charge protection are configured.
    return res.json({ ok:true, action:'payment_received_pending_order_verification' });
  }
  res.json({ ok:true });
});

app.listen(port, () => console.log(`RAMURE API listening on ${port}`));
