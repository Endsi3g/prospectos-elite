'use client';

import React from 'react';
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { GitMerge, Zap, Bug, Sparkles, Shield, Rocket } from "lucide-react";

interface ChangeEntry {
  type: 'feat' | 'fix' | 'perf' | 'security' | 'breaking';
  text: string;
}

interface Release {
  version: string;
  date: string;
  tag: 'latest' | 'stable' | 'beta';
  title: string;
  changes: ChangeEntry[];
}

const TYPE_CONFIG: Record<ChangeEntry['type'], { label: string; icon: React.ComponentType<{ className?: string }>; color: string }> = {
  feat:     { label: 'Fonctionnalité', icon: Sparkles, color: 'text-blue-500' },
  fix:      { label: 'Correctif',      icon: Bug,      color: 'text-orange-500' },
  perf:     { label: 'Performance',    icon: Zap,      color: 'text-yellow-500' },
  security: { label: 'Sécurité',       icon: Shield,   color: 'text-green-500' },
  breaking: { label: 'Rupture',        icon: GitMerge, color: 'text-red-500' },
};

const RELEASES: Release[] = [
  {
    version: 'v1.1.0',
    date: '2026-04-21',
    tag: 'latest',
    title: 'AGI Autonome — Pilote Automatique',
    changes: [
      { type: 'feat', text: 'Mode Pilote Automatique : pipeline entier sans intervention humaine' },
      { type: 'feat', text: 'Page Changelog avec historique complet des versions' },
      { type: 'feat', text: 'Endpoint API pour activer/désactiver les automations en temps réel' },
      { type: 'feat', text: 'Mission Control Panel dans le dashboard avec statut AGI live' },
      { type: 'feat', text: 'Création automatique du repo GitHub + release v1.0.0' },
      { type: 'fix',  text: 'Hydratation Next.js corrigée dans la page Automations' },
      { type: 'perf', text: 'Pagination côté client — 10 prospects par page, navigation fluide' },
    ],
  },
  {
    version: 'v1.0.0',
    date: '2026-04-20',
    tag: 'stable',
    title: 'Lancement Initial ProspectOS Elite',
    changes: [
      { type: 'feat', text: 'Pipeline AGI complet : PENDING → SCRAPING → ANALYZING → READY → SENT → REPLIED/FAILED' },
      { type: 'feat', text: 'Sourcing Google Places automatisé avec BullMQ + scraping Playwright' },
      { type: 'feat', text: 'Analyse IA par Ollama/mistral : fitScore, urgencyScore, emailDraft, smsDraft' },
      { type: 'feat', text: 'Dashboard temps réel via Socket.IO avec table prospects paginée' },
      { type: 'feat', text: 'Chat IA connecté directement à Ollama (souveraineté des données)' },
      { type: 'feat', text: 'Page Prospects avec filtres par statut (Tous / PENDING / READY / SENT / REPLIED / FAILED)' },
      { type: 'feat', text: 'Page Automations : 4 cron jobs configurables' },
      { type: 'feat', text: 'Page Settings : Agence, Intégrations (Auth0, Gmail, Google Maps), Alertes, Thème' },
      { type: 'feat', text: 'Auth0 — authentification complète côté frontend' },
      { type: 'feat', text: 'Alertes élite automatiques (fitScore ≥ 80) via Telegram' },
      { type: 'feat', text: 'Génération PDF de brief prospect (fitScore ≥ 85)' },
      { type: 'feat', text: 'Tests E2E Playwright — dashboard et chat' },
      { type: 'feat', text: 'Suite ShadCN complète — base-ui/react, Tailwind v4, design minimaliste' },
      { type: 'fix',  text: 'Tailwind v4 : remplacement de @apply border-border par CSS variables direct' },
      { type: 'fix',  text: 'useEffect dashboard : dépendances corrigées pour éviter les appels infinis' },
      { type: 'security', text: 'Variables d\'environnement isolées — aucune clé exposée côté client' },
    ],
  },
];

const TAG_VARIANT: Record<Release['tag'], string> = {
  latest: 'bg-primary text-primary-foreground',
  stable: 'bg-green-500/15 text-green-600 border-green-500/30',
  beta:   'bg-yellow-500/15 text-yellow-600 border-yellow-500/30',
};

export default function ChangelogPage() {
  return (
    <div className="p-8 space-y-10 animate-in fade-in duration-700 max-w-3xl mx-auto">
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Rocket className="h-5 w-5 text-primary" />
          </div>
          <h1 className="text-4xl font-black tracking-tight">Changelog</h1>
        </div>
        <p className="text-muted-foreground text-sm pl-14">
          Historique de toutes les versions de ProspectOS Elite.
        </p>
      </div>

      <div className="relative space-y-8">
        <div className="absolute left-[11px] top-2 bottom-2 w-px bg-border" />

        {RELEASES.map((release, idx) => (
          <div key={release.version} className="relative pl-8">
            <div className="absolute left-0 top-1.5 h-5 w-5 rounded-full border-2 border-primary bg-background flex items-center justify-center">
              <div className="h-2 w-2 rounded-full bg-primary" />
            </div>

            <Card className="border-none shadow-lg shadow-black/5 bg-card/60 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <div className="flex flex-wrap items-center gap-3">
                  <CardTitle className="text-xl font-black font-mono">{release.version}</CardTitle>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${TAG_VARIANT[release.tag]}`}>
                    {release.tag === 'latest' ? 'Dernière version' : release.tag === 'stable' ? 'Stable' : 'Bêta'}
                  </span>
                  <span className="text-xs text-muted-foreground ml-auto">{release.date}</span>
                </div>
                <p className="text-sm font-medium text-muted-foreground">{release.title}</p>
              </CardHeader>
              <CardContent className="pt-0 space-y-2">
                {release.changes.map((change, ci) => {
                  const cfg = TYPE_CONFIG[change.type];
                  const Icon = cfg.icon;
                  return (
                    <div key={ci} className="flex items-start gap-3 py-1">
                      <Icon className={`h-4 w-4 mt-0.5 shrink-0 ${cfg.color}`} />
                      <span className="text-sm text-foreground/80 leading-snug">{change.text}</span>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {idx < RELEASES.length - 1 && <Separator className="opacity-0 my-0" />}
          </div>
        ))}
      </div>
    </div>
  );
}
