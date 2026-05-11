import 'dotenv/config';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { config } from './config.js';
import { createHttpServer } from './server/http.js';
import { createMcpServer } from './server/mcp.js';

const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
const mcpServer = createMcpServer();
await mcpServer.connect(transport);

const httpServer = createHttpServer(transport);
httpServer.listen(config.PORT, () => {
  process.stderr.write(`mcp.twilio on :${config.PORT}\n`);
});
