globalThis.__CLOUDFLARE_WORKER__ = true;

import { httpServerHandler } from 'cloudflare:node';
const { default: app } = await import('./app.js');

app.listen(3000);

export default httpServerHandler({ port: 3000 });
