import { randomUUID } from 'node:crypto';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';

type Email = {
  to: string | string[];
  subject: string;
  html?: string;
  tags?: { name: string; value: string }[];
};

const PORT = Number(process.env.FAKE_RESEND_PORT || 3459);

const sent: Email[] = [];
const answers = new Map<string, unknown>();

const readBody = async (request: IncomingMessage) => {
  const chunks: Buffer[] = [];
  for await (const chunk of request) {
    chunks.push(chunk as Buffer);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
};

const reply = (response: ServerResponse, status: number, body: unknown) => {
  response.writeHead(status, { 'Content-Type': 'application/json' });
  response.end(JSON.stringify(body));
};

const keep = (email: Email) => {
  sent.push(email);
  return { id: randomUUID() };
};

const accept = (path: string, body: Email | Email[]) =>
  path === '/emails/batch' ? { data: (body as Email[]).map(keep) } : keep(body as Email);

const server = createServer(async (request, response) => {
  const { pathname, searchParams } = new URL(request.url!, `http://localhost:${PORT}`);

  if (request.method === 'GET' && pathname === '/sent') {
    const address = searchParams.get('to')!;
    const emails = sent.filter(({ to }) => [to].flat().includes(address));
    return reply(
      response,
      200,
      emails.map(({ subject, html, tags }) => ({ subject, body: html ?? '', tags: tags ?? [] })),
    );
  }

  if (request.method === 'POST' && ['/emails', '/emails/batch'].includes(pathname)) {
    const key = (request.headers['idempotency-key'] as string) ?? randomUUID();
    const body = await readBody(request);
    if (!answers.has(key)) {
      answers.set(key, accept(pathname, body));
    }
    return reply(response, 200, answers.get(key));
  }

  return reply(response, 404, { statusCode: 404, name: 'not_found', message: 'Not found' });
});

server.listen(PORT, () => console.log(`Fake Resend listening on http://localhost:${PORT}`));
