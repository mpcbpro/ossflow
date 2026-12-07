import Fastify from 'fastify';
import { registerProbotApp } from './webhooks/probotApp.js';

export { registerProbotApp };

async function startServer() {
  const server = Fastify({ logger: true });

  server.get('/health', async () => {
    return { status: 'ok', service: 'ossflow-github-app', version: '0.1.0' };
  });

  const port = Number(process.env.PORT ?? 3000);
  await server.listen({ port, host: '0.0.0.0' });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  startServer().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
