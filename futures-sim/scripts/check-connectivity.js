// 测试币安公开行情地址能否连通（不需要 key）
const WebSocket = require('ws');

async function checkRest() {
  const url = 'https://fapi.binance.com/fapi/v1/klines?symbol=BTCUSDT&interval=1m&limit=3';
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(10000) });
    const body = await r.text();
    console.log(`[REST] klines HTTP ${r.status}`, r.ok ? 'OK 前100字符: ' + body.slice(0, 100) : body.slice(0, 200));
    return r.ok;
  } catch (e) { console.log('[REST] klines 失败:', e.message, e.cause ? e.cause.message : ''); return false; }
}

function checkWs(stream) {
  return new Promise((resolve) => {
    const url = `wss://fstream.binance.com/ws/${stream}`;
    const ws = new WebSocket(url);
    const timer = setTimeout(() => { console.log(`[WS] ${stream} 超时(10s)无数据`); ws.terminate(); resolve(false); }, 10000);
    ws.on('message', (d) => { clearTimeout(timer); console.log(`[WS] ${stream} OK: ${d.toString().slice(0, 120)}`); ws.close(); resolve(true); });
    ws.on('error', (e) => { clearTimeout(timer); console.log(`[WS] ${stream} 失败:`, e.message); resolve(false); });
  });
}

(async () => {
  const results = [await checkRest()];
  for (const s of ['btcusdt@aggTrade', 'btcusdt@depth20@100ms', 'btcusdt@bookTicker', 'btcusdt@markPrice@1s']) results.push(await checkWs(s));
  console.log(results.every(Boolean) ? '\n全部连通' : '\n存在连不上的地址');
  process.exit(results.every(Boolean) ? 0 : 1);
})();
