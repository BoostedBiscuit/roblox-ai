// tools/evalpage.js: evaluate a JS expression inside an episode page (debugging)
//   node diplomat-hotel/tools/evalpage.js once "<expression using window.__clip>"
import { startServer, openPage } from './browser.js';
const name = process.argv[2] || 'once', expr = process.argv[3] || '1';
const server = await startServer();
const { browser, page } = await openPage(server, `diplomat-hotel/episodes/${name}.html?render=1`, { width: 540, height: 960 });
console.log(JSON.stringify(await page.evaluate(new Function('return (' + expr + ')')), null, 0));
await browser.close(); server.close();
