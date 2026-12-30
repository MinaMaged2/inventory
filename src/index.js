const app = require('./app');
import { httpServerHandler } from "cloudflare:node";

const port = process.env.PORT || 8080;

app.listen(port, () => {
  console.log('server is running ' + port);
});

export default httpServerHandler({ port });