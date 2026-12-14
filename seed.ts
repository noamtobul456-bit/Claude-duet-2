import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
async function main() {
  await prisma.user.upsert({
    where: { email: "demo@claude-duet.local" },
    update: {},
    create: { email: "demo@claude-duet.local", threads: { create: { title: "Welcome to Duet", messages: { create: [{ role: "assistant", content: "Welcome. Your workspace is running in safe demo mode." }] } } } }
  });
}
main().finally(() => prisma.$disconnect());
