import { PrismaClient } from '@prisma/client';
import axios from 'axios';

const prisma = new PrismaClient();

async function main() {
  const lastProspect = await prisma.prospect.findFirst({
    orderBy: { createdAt: 'desc' }
  });

  if (lastProspect) {
    console.log(`Traitement du prospect: ${lastProspect.companyName} (${lastProspect.id})`);
    try {
      const res = await axios.post(`http://localhost:3000/prospects/${lastProspect.id}/process`);
      console.log('Traitement lancé avec succès:', res.data);
    } catch (err) {
      console.error('Erreur lors du lancement du traitement:', err.message);
    }
  }
}

main();
