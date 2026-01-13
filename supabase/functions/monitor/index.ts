// Follow this setup guide to integrate the Deno runtime into your project:
// https://deno.land/manual/getting_started/setup_your_environment
// This code is designed for Supabase Edge Functions.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const TELEGRAM_BOT_TOKEN = Deno.env.get('TELEGRAM_BOT_TOKEN')!;
const CHAT_ID = Deno.env.get('TELEGRAM_CHAT_ID')!;

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
)

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const alertsSent = [];

    // ==================================================================
    // 1. CHECK FOR STUCK ORDERS (> 15 mins, < 24 hours)
    // ==================================================================
    const fifteenMinsAgo = new Date(Date.now() - 15 * 60 * 1000).toISOString();
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

    const { data: stuckOrders, error: stuckError } = await supabase
      .from('orders')
      .select('id, table_number, status, total, restaurant_id, restaurants(name)')
      .in('status', ['pending', 'preparing'])
      .lt('created_at', fifteenMinsAgo)
      .gt('created_at', twentyFourHoursAgo);

    if (stuckError) throw stuckError;

    if (stuckOrders && stuckOrders.length > 0) {
      for (const order of stuckOrders) {
        // Prevent duplicate alerts for the same order (Alert once only)
        // Check if we already alerted for this order_stuck
        const { data: history } = await supabase
          .from('alert_history')
          .select('id')
          .eq('alert_type', 'order_stuck')
          .eq('reference_id', order.id)
          .single();

        if (!history) {
          const message = `⚠️ <b>ORDER STUCK</b>\n\n` +
            `Restaurant: ${order.restaurants?.name || 'Unknown'}\n` +
            `Table: ${order.table_number}\n` +
            `Total: ${order.total}\n` +
            `Status: <b>${order.status}</b>\n` +
            `ID: <code>${order.id}</code>`;

          await sendTelegram(message);
          await logAlert('order_stuck', order.id);
          alertsSent.push({ type: 'order_stuck', id: order.id });
        }
      }
    }

    // ==================================================================
    // 2. CHECK FOR FAILED ORDERS (Last 5 mins)
    // ==================================================================
    const fiveMinsAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
    
    // Find log entries for "order_creation_failed" or "payment_failed"
    const { data: failedLogs, error: logError } = await supabase
      .from('activity_logs')
      .select('id, action, details, restaurant_id')
      .in('severity', ['error', 'critical'])
      .in('action', ['order_creation_failed', 'order_failed'])
      .gt('created_at', fiveMinsAgo);

    if (logError) throw logError;

    if (failedLogs && failedLogs.length > 0) {
      for (const log of failedLogs) {
        // Debounce: Ensure we haven't alerted for this specific log ID
        const { data: history } = await supabase
          .from('alert_history')
          .select('id')
          .eq('alert_type', 'order_failed')
          .eq('reference_id', log.id)
          .single();

        if (!history) {
           const message = `🚨 <b>ORDER FAILED</b>\n\n` +
            `Action: ${log.action}\n` +
            `Details: ${JSON.stringify(log.details).slice(0, 100)}\n` +
            `Log ID: <code>${log.id}</code>`;

          await sendTelegram(message);
          await logAlert('order_failed', log.id);
          alertsSent.push({ type: 'order_failed', id: log.id });
        }
      }
    }
    
    // ==================================================================
    // 3. RETURN SUMMARY
    // ==================================================================
    return new Response(
      JSON.stringify({ success: true, alerts_sent: alertsSent }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    )
  }
})

// Helper: Send to Telegram
async function sendTelegram(text: string) {
  if (!TELEGRAM_BOT_TOKEN || !CHAT_ID) {
    console.error("Missing Telegram Config");
    return;
  }
  
  const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
  const body = {
    chat_id: CHAT_ID,
    text: text,
    parse_mode: 'HTML'
  };

  await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
}

// Helper: Log to Alert History
async function logAlert(type: string, refId: string) {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  );
  
  await supabase.from('alert_history').insert({
    alert_type: type,
    reference_id: refId
  });
}
