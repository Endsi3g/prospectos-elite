const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const prospect = await prisma.prospect.findFirst({
    orderBy: { createdAt: 'desc' }
  });

  console.log('--- ÉTAT DU PROSPECT TEST ---');
  console.log(JSON.stringify(prospect, null, 2));
  process.exit(0);
}

main();
