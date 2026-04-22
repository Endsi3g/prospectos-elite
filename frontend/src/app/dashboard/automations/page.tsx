'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Clock, Mail, Search, Zap, RefreshCw } from "lucide-react";

interface AutomationJob {
  id: string;
  name: string;
  description: string;
  schedule: string;
  status: 'active' | 'paused';
  lastRun: string;
  icon: React.ComponentType<{ className?: string }>;
}

const JOBS: AutomationJob[] = [
  {
    id: 'daily-sourcing',
    name: 'Sourcing Automatique Quotidien',
    description: 'Recherche de nouveaux prospects sur Google Places chaque nuit à minuit selon une niche aléatoire.',
    schedule: 'Chaque jour à 00h00',
    status: 'active',
    lastRun: 'Il y a 8 heures',
    icon: Search,
  },
  {
    id: 'email-followup',
    name: 'Vérification des Réponses Email',
    description: 'Lit les emails entrants via Gmail et classifie les réponses en temps réel (INTERESTED, REJECTED, etc.).',
    schedule: 'Toutes les 30 minutes',
    status: 'active',
    lastRun: 'Il y a 12 minutes',
    icon: Mail,
  },
  {
    id: 'sequence-job',
    name: 'Séquences de Relance',
    description: 'Génère automatiquement les emails de suivi pour les prospects envoyés depuis plus de 3 jours sans réponse.',
    schedule: 'Toutes les 12 heures',
    status: 'active',
    lastRun: 'Il y a 2 heures',
    icon: RefreshCw,
  },
  {
    id: 'ai-analysis',
    name: 'File d\'Analyse IA (BullMQ)',
    description: 'Traitement asynchrone des analyses par Ollama/mistral. Génère les scores d\'élite, emails et briefs.',
    schedule: 'À la demande (queue)',
    status: 'active',
    lastRun: 'En continu',
    icon: Zap,
  },
];

export default function AutomationsPage() {
  const [jobs, setJobs] = useState(JOBS);

  const toggleJob = (id: string) => {
    setJobs((prev) =>
      prev.map((j) =>
        j.id === id
          ? { ...j, status: j.status === 'active' ? 'paused' : 'active' }
          : j
      )
    );
  };

  const activeCount = jobs.filter((j) => j.status === 'active').length;

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-700 max-w-4xl mx-auto">
      <div className="space-y-1">
        <h1 className="text-4xl font-black tracking-tight bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
          Automations
        </h1>
        <p className="text-muted-foreground">
          {activeCount} automatisation{activeCount !== 1 ? 's' : ''} active{activeCount !== 1 ? 's' : ''} sur {jobs.length}
        </p>
      </div>

      <div className="space-y-4">
        {jobs.map((job, i) => (
          <React.Fragment key={job.id}>
            <Card className="border-none shadow-xl shadow-black/5 bg-card/50 backdrop-blur-sm hover:ring-1 hover:ring-primary/20 transition-all">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <job.icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-base font-bold">{job.name}</CardTitle>
                      <div className="flex items-center gap-2 mt-1">
                        <Clock className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground font-mono">{job.schedule}</span>
                        <span className="text-xs text-muted-foreground">·</span>
                        <span className="text-xs text-muted-foreground">Dernière exécution : {job.lastRun}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <Badge
                      variant={job.status === 'active' ? 'default' : 'secondary'}
                      className={job.status === 'active' ? 'bg-green-500 hover:bg-green-600' : ''}
                    >
                      {job.status === 'active' ? 'Actif' : 'Pausé'}
                    </Badge>
                    <Switch
                      checked={job.status === 'active'}
                      onCheckedChange={() => toggleJob(job.id)}
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-sm text-muted-foreground">{job.description}</p>
              </CardContent>
            </Card>
            {i < jobs.length - 1 && <Separator className="opacity-0" />}
          </React.Fragment>
        ))}
      </div>

      <Card className="border-none shadow-xl shadow-black/5 bg-primary/5 border-primary/20">
        <CardContent className="p-6">
          <p className="text-xs text-muted-foreground leading-relaxed">
            <span className="font-bold text-primary">Note :</span> Les automatisations s'exécutent dans le backend NestJS.
            Les changements de statut ici sont locaux et redémarrent à chaque rechargement.
            Pour désactiver définitivement une automatisation, modifiez le fichier{' '}
            <code className="bg-muted px-1 py-0.5 rounded text-[10px]">automation.service.ts</code>.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
