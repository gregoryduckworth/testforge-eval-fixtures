import { createApp } from '../../src/app.js';

/** Starts the API on a port the OS picks; resolves with the server and its base URL. */
export async function startServer() {
  const server = createApp();
  await new Promise((resolve) => server.listen(0, resolve));
  return { server, base: `http://localhost:${server.address().port}` };
}

/** Stops a server started by startServer(). */
export function stopServer(server) {
  return new Promise((resolve) => server.close(resolve));
}
