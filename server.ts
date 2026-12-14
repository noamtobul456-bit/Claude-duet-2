import Fastify from "fastify";
import cors from "@fastify/cors";
import sensible from "@fastify/sensible";
import { randomUUID } from "node:crypto";
import { runAgent } from "@duet/agent";
import { evaluateAction } from "@duet/policy";
import { ActionProposalSchema, MessageSchema } from "@duet/contracts";
import { SandboxConnector, connectorNames } from "@duet/connectors";

const app = Fastify({ logger: true });
await app.register(cors, { origin: true });
await app.register(sensible);

const approvals = new Map<string, { proposal: unknown; status: string; createdAt: string }>();
const audit: Array<{ id: string; action: string; targetId: string; at: string }> = [];

app.get("/health", async () => ({ ok: true, service: "duet-api", mode: process.env.ANTHROPIC_API_KEY ? "anthropic" : "offline" }));

app.post("/v1/agent/run", async (request, reply) => {
  const parsed = MessageSchema.safeParse(request.body);
  if (!parsed.success) return reply.badRequest(parsed.error.message);
  const taskId = randomUUID();
  const result = await runAgent(parsed.data.content);
  return { taskId, status: "completed", ...result };
});

app.post("/v1/actions/propose", async (request, reply) => {
  const parsed = ActionProposalSchema.safeParse(request.body);
  if (!parsed.success) return reply.badRequest(parsed.error.message);
  const decision = evaluateAction(parsed.data);
  const id = randomUUID();
  audit.push({ id: randomUUID(), action: `proposal.${decision.status}`, targetId: id, at: new Date().toISOString() });
  if (decision.status === "blocked") return reply.code(403).send({ id, ...decision });
  if (decision.status === "approval_required") {
    approvals.set(id, { proposal: parsed.data, status: "pending", createdAt: new Date().toISOString() });
    return reply.code(202).send({ id, ...decision, status: "pending", proposal: parsed.data });
  }
  return { id, ...decision };
});

app.get("/v1/approvals", async () => [...approvals.entries()].map(([id, value]) => ({ id, ...value })));

app.post<{ Params: { id: string }; Body: { decision: "approve" | "reject" } }>("/v1/approvals/:id/decision", async (request, reply) => {
  const item = approvals.get(request.params.id);
  if (!item) return reply.notFound("Approval not found");
  if (item.status !== "pending") return reply.conflict("Approval already decided");
  item.status = request.body.decision === "approve" ? "approved" : "rejected";
  audit.push({ id: randomUUID(), action: `approval.${item.status}`, targetId: request.params.id, at: new Date().toISOString() });
  // Intentionally no external action executor in this scaffold.
  return { id: request.params.id, status: item.status, note: "Decision recorded; no external side effect is wired in this starter." };
});

app.get("/v1/audit", async () => audit);

app.get("/v1/connectors", async () => connectorNames.map((name) => new SandboxConnector(name).status()));
app.post<{ Params: { name: string }; Body: { event: string } }>("/v1/connectors/:name/simulate", async (request, reply) => {
  if (!connectorNames.includes(request.params.name as typeof connectorNames[number])) return reply.notFound("Unknown connector");
  const connector = new SandboxConnector(request.params.name as typeof connectorNames[number]);
  return connector.simulateWebhook(request.body.event || "sample.event");
});

app.get("/v1/events", async (_request, reply) => {
  reply.raw.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" });
  reply.raw.write(`event: connected\ndata: ${JSON.stringify({ at: new Date().toISOString() })}\n\n`);
  const heartbeat = setInterval(() => reply.raw.write(`: heartbeat ${Date.now()}\n\n`), 15000);
  reply.raw.on("close", () => clearInterval(heartbeat));
});

const port = Number(process.env.PORT || 4100);
await app.listen({ port, host: "0.0.0.0" });
