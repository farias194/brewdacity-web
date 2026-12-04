const { spawn } = require('child_process');
const fs = require('fs');

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9333;
const [,, widthArg, url, out, mobileArg] = process.argv;
const width = Number(widthArg);
const mobile = mobileArg === 'mobile';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForDebugger() {
  for (let i = 0; i < 80; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      if (res.ok) return await res.json();
    } catch (e) {}
    await sleep(150);
  }
  throw new Error('DevTools not ready');
}

(async () => {
  const chrome = spawn(CHROME, [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
    `--remote-debugging-port=${PORT}`,
    '--user-data-dir=/tmp/chrome-cdp-brewdacity',
    'about:blank'
  ], { stdio: 'ignore' });

  try {
    const targets = await waitForDebugger();
    const page = targets.find((t) => t.type === 'page');
    if (!page) throw new Error('No page target');
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      ws.addEventListener('open', resolve, { once: true });
      ws.addEventListener('error', reject, { once: true });
    });

    let id = 0;
    const pending = new Map();
    const events = new Map();
    ws.addEventListener('message', (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && pending.has(msg.id)) {
        const { resolve, reject } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
      }
      if (msg.method && events.has(msg.method)) {
        events.get(msg.method).forEach((fn) => fn(msg.params));
        events.delete(msg.method);
      }
    });
    const send = (method, params = {}) => new Promise((resolve, reject) => {
      const current = ++id;
      pending.set(current, { resolve, reject });
      ws.send(JSON.stringify({ id: current, method, params }));
    });
    const once = (method) => new Promise((resolve) => {
      const list = events.get(method) || [];
      list.push(resolve);
      events.set(method, list);
    });

    await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', {
      width,
      height: 900,
      deviceScaleFactor: 1,
      mobile,
      screenWidth: width,
      screenHeight: 900,
    });

    const loaded = once('Page.loadEventFired');
    await send('Page.navigate', { url });
    await Promise.race([loaded, sleep(8000)]);
    await sleep(1400);

    const metrics = await send('Runtime.evaluate', {
      expression: `JSON.stringify({vw:innerWidth, docW:document.documentElement.scrollWidth, bodyW:document.body.scrollWidth, h:document.documentElement.scrollHeight})`,
      returnByValue: true,
    });
    console.log(out, metrics.result.value);

    const layout = await send('Page.getLayoutMetrics');
    const content = layout.cssContentSize || layout.contentSize;
    const height = Math.ceil(content.height);
    const shot = await send('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: true,
      clip: { x: 0, y: 0, width, height, scale: 1 },
    });
    fs.writeFileSync(out, Buffer.from(shot.data, 'base64'));
    console.log('saved', out, width, height);
    const scrollCheck = await send('Runtime.evaluate', {
      expression: `window.scrollTo(600,0); JSON.stringify({x:window.scrollX,y:window.scrollY,bodyOverflow:getComputedStyle(document.body).overflowX,htmlOverflow:getComputedStyle(document.documentElement).overflowX})`,
      returnByValue: true,
    });
    console.log('scroll', scrollCheck.result.value);
    ws.close();
  } finally {
    chrome.kill('SIGKILL');
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
