/**
 * ws 8.23 compares the `Sec-WebSocket-Version` header with the string '13', but `@fastify/websocket`'s
 * `injectWS` test helper (11.3.x) sends the number 13, so every injected socket was refused with a 400.
 * Browsers and real clients send a string, so this only touches the tests: the header is made a string
 * before the handshake is checked. Drop it once the helper sends a string.
 */
import { createRequire } from 'node:module';
import type { WebSocketServer as WsServer } from 'ws';

// `ws` is not a direct dependency: load the copy `@fastify/websocket` uses, so the patch reaches it
const { WebSocketServer } = createRequire(
  createRequire(import.meta.url).resolve('@fastify/websocket')
)('ws') as { WebSocketServer: typeof WsServer };

const handleUpgrade = WebSocketServer.prototype.handleUpgrade;
WebSocketServer.prototype.handleUpgrade = function (req, socket, head, cb) {
  const version = req.headers['sec-websocket-version'];
  if (typeof version === 'number') req.headers['sec-websocket-version'] = String(version);
  return handleUpgrade.call(this, req, socket, head, cb);
};
