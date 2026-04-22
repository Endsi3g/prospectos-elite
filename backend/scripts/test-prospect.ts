import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const prospect = await prisma.prospect.create({
    data: {
      companyName: "Clinique Dentaire de la Gare",
      websiteUrl: "https://dentairegare.ca", // Exemple réel à Montréal
      industry: "Dentiste",
      location: "Montréal, QC",
      status: "PENDING"
    }
  });
  console.log(`Prospect test créé: ${prospect.id}`);
}

main();
