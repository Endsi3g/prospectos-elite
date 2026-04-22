import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { CompanyKnowledgeService } from '../ecosystem/company-knowledge.service';

@Injectable()
export class AiService {
  private readonly ollamaUrl = process.env.OLLAMA_URL || 'http://localhost:11434';
  private readonly model = process.env.OLLAMA_MODEL || 'mistral';

  constructor(private readonly companyKnowledge: CompanyKnowledgeService) {}

  async analyzeProspect(prospectData: any) {
    const knowledge = this.companyKnowledge.getKnowledge();
    const prompt = `
      Tu es l'IA de prospection d'élite ProspectOS. Ton analyse doit être CHIRURGICALE.
      
      NOTRE AGENCE :
      ${knowledge}
      
      PROSPECT À ANALYSER :
      ${JSON.stringify(prospectData, null, 2)}
      
      MISSION : Évaluer la maturité digitale et le besoin de ce prospect selon 4 axes précis.
      
      CONSIGNES DE SCORING (0-100) :
      1. fitScore : Adéquation avec notre niche et localisation Québec.
      2. urgencyScore : Besoin immédiat (site lent, bugs visibles, manque de conversion).
      3. webGapScore : Écart entre leur site actuel et un standard premium moderne.
      4. seoGapScore : Faiblesse visible du référencement local et on-page.
      
      FORMAT DE SORTIE (JSON UNIQUEMENT) :
      {
        "fitScore": number,
        "urgencyScore": number,
        "webGapScore": number,
        "seoGapScore": number,
        "scoresEvidence": {
          "webGap": "Pourquoi cette note ? (ex: pas de mobile responsive, design 2010)",
          "seoGap": "Preuve de faiblesse SEO (ex: balises titres manquantes, pas de mots-clés locaux)",
          "urgency": "Facteur déclencheur de l'urgence"
        },
        "authorityStatement": "Déclaration de posture d'autorité",
        "frontEndOffer": {
          "title": string,
          "description": string,
          "valueProposition": string
        },
        "primaryAngle": "L'angle d'approche prioritaire choisi",
        "curiosityTrigger": "Phrase pour susciter la curiosité",
        "objectionHandling": {
          "mostLikelyObjection": string,
          "deactivationScript": string
        },
        "riskFlags": ["GMAIL_QUOTA_RISK", "LOW_CONFIDENCE_CONTACT", etc.],
        "requiresHumanReview": boolean
      }
    `;

    return this.generate(prompt);
  }

  async generateEmail(analysis: any, prospectData: any) {
    const prompt = `
      Basé sur l'analyse d'élite suivante:
      ${JSON.stringify(analysis, null, 2)}
      
      Et les données de l'entreprise:
      ${JSON.stringify(prospectData, null, 2)}
      
      Rédige un email de prospection d'élite (Cold Email / Loom Script style).
      
      STRUCTURE DE L'EMAIL (Elite Strategy):
      1. ACCROCHE (Curiosité/Réciprocité) : Pas de "J'espère que vous allez bien". Mentionne un fait spécifique observé.
      2. OPPORTUNITÉ (Pas un pitch) : Présente ton message comme une opportunité de croissance.
      3. AUTORITÉ : Utilise la "authorityStatement" de l'analyse.
      4. OFFRE D'ENTRÉE : Propose l'offre "frontEndOffer" (faible friction).
      5. ATTENTE D'IDENTITÉ (Identity Expectation) : Utilise une formulation qui rendrait le prospect "stupide" de refuser (ex: "C'est une évidence pour ceux qui veulent dominer [Marché]").
      6. CTA ASSUMÉ : Ne demande pas la permission. Assume l'intérêt.

      CONTRAINTES :
      - Ton : Professionnel chevronné, autoritaire mais humain, direct.
      - Ne mentionne JAMAIS le processus technique (ex: pas de "on fait du SEO"). Focus sur le RÉSULTAT.
      - Longueur : 80-150 mots.
      - Langue : ${this.detectLanguage(prospectData)} (Québec Local).
    `;

    return this.generate(prompt);
  }

  private detectLanguage(data: any): string {
    // Simple detection based on common French words in content
    const content = (data.content || '').toLowerCase();
    const frenchWords = ['le', 'la', 'les', 'et', 'est', 'pour', 'dans'];
    const count = frenchWords.filter(word => content.includes(word)).length;
    return count > 3 ? 'français' : 'anglais';
  }

  async classifyEmailResponse(content: string) {
    const prompt = `
      Analyse cette réponse d'un prospect et classifie-la.
      
      CONTENU DU MESSAGE :
      "${content}"
      
      CLASSIFICATION POSSIBLE :
      - INTERESTED : Le prospect veut en savoir plus ou propose un RDV.
      - REJECTED : Le prospect dit non, pas intéressé, ou demande de ne plus écrire.
      - QUESTION : Le prospect pose une question technique ou demande des précisions.
      - OUT_OF_OFFICE : Réponse automatique d'absence.
      - AMBIGUOUS : Difficile à déterminer.
      
      FORMAT DE SORTIE (JSON UNIQUEMENT) :
      {
        "category": "INTERESTED" | "REJECTED" | "QUESTION" | "OUT_OF_OFFICE" | "AMBIGUOUS",
        "reasoning": "Brève explication",
        "suggestedAction": "Quelle est la meilleure suite à donner ?"
      }
    `;

    return this.generate(prompt);
  }

  async generateMirroringBrief(analysis: any, prospectData: any) {
    const prompt = `
      Tu es un expert en psychologie de vente et en mirroring. Prépare un "Brief de Combat" pour un appel téléphonique.
      
      DONNÉES PROSPECT :
      ${JSON.stringify(prospectData, null, 2)}
      
      ANALYSE PRÉCÉDENTE :
      ${JSON.stringify(analysis, null, 2)}
      
      FORMAT DE SORTIE (JSON UNIQUEMENT) :
      {
        "toneToAdopt": "Description du ton (ex: Formel, Innovateur, Empathique)",
        "mirroringKeywords": ["Liste", "de", "mots-clés", "du", "prospect"],
        "competitorGaps": "L'avantage injuste que nous avons sur leurs concurrents locaux",
        "firstSentence": "La première phrase d'accroche pour l'appel",
        "confidenceBoost": "Un conseil pour le commercial"
      }
    `;

    return this.generate(prompt);
  }

  async chat(message: string): Promise<string> {
    const prompt = `
      Tu es l'assistant IA de ProspectOS Elite, spécialisé en prospection B2B au Québec.
      Tu es expert en stratégie de vente, analyse de prospects, cold email, et psychologie de vente.

      MESSAGE :
      "${message}"

      Réponds de façon concise, professionnelle et actionnable. Langue : français québécois.
    `;
    try {
      const response = await axios.post(`${this.ollamaUrl}/api/generate`, {
        model: this.model,
        prompt,
        stream: false,
      });
      return response.data.response as string;
    } catch (error) {
      console.error('Ollama chat error:', error.message);
      return "Je suis temporairement indisponible. Vérifiez la connexion Ollama.";
    }
  }

  private async generate(prompt: string) {
    try {
      const response = await axios.post(`${this.ollamaUrl}/api/generate`, {
        model: this.model,
        prompt,
        stream: false,
        format: 'json',
      });
      return JSON.parse(response.data.response);
    } catch (error) {
      console.error('Ollama generation error:', error.message);
      return null;
    }
  }
}
