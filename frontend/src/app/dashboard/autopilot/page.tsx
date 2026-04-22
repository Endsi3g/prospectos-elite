'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { toast } from 'sonner';
import {
  Bot, Zap, Search, Mail, RefreshCw, Play, Activity,
  Brain, Target, TrendingUp, Clock
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

interface JobStatus {
  id: string;
  active: boolean;
}

interface AutopilotStatus {
  autopilot: boolean;
  jobs: JobStatus[];
}

const JOB_META: Record<string, { name: string; icon: React.ComponentType<{ className?: string }>; description: string }> = {
  'daily-sourcing': {
    name: 'Sourcing Quotidien',
    icon: Search,
    description: 'Google Places → prospects B2B Québec chaque nuit à minuit',
  },
  'email-followup': {
    name: 'Suivi Email',
    icon: Mail,
    description: 'Lecture Gmail + classification IA des réponses (toutes les 30 min)',
  },
  'sequence-job': {
    name: 'Séquences de Relance',
    icon: RefreshCw,
    description: 'Emails de suivi automatiques après 3 jours sans réponse',
  },
  'ai-analysis': {
    name: 'File Analyse IA',
    icon: Brain,
    description: 'Queue BullMQ Ollama/mistral — scoring et génération d\'emails',
  },
};

const METRICS: Array<{ icon: React.ComponentType<{ className?: string }>; label: string; value: string; key: string }> = [
  { icon: Target,     label: 'Prospects sourcés',  value: '–', key: 'sourced' },
  { icon: Brain,      label: 'Analyses IA',         value: '–', key: 'analyzed' },
  { icon: Mail,       label: 'Emails envoyés',      value: '–', key: 'sent' },
  { icon: TrendingUp, label: 'Taux de réponse',     value: '–', key: 'reply_rate' },
];

export default function AutopilotPage() {
  const [status, setStatus] = useState<AutopilotStatus | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/automation/status`);
      if (res.ok) setStatus(await res.json());
    } catch {
      // backend may not be running — keep null
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchStatus(); }, [fetchStatus]);

  const toggleAutopilot = async () => {
    if (!status) return;
    try {
      const res = await fetch(`${API_URL}/automation/autopilot`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: !status.autopilot }),
      });
      if (res.ok) {
        const data = await res.json();
        setStatus((prev) => prev ? { ...prev, autopilot: data.autopilot } : prev);
        toast.success(data.autopilot ? 'Pilote automatique activé' : 'Mode manuel activé');
      }
    } catch {
      toast.error('Impossible de joindre le backend');
    }
  };

  const toggleJob = async (jobId: string) => {
    try {
      const res = await fetch(`${API_URL}/automation/toggle/${jobId}`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setStatus((prev) =>
          prev
            ? { ...prev, jobs: prev.jobs.map((j) => (j.id === jobId ? { ...j, active: data.active } : j)) }
            : prev,
        );
        toast.success(`${JOB_META[jobId]?.name ?? jobId} ${data.active ? 'activé' : 'mis en pause'}`);
      }
    } catch {
      toast.error('Impossible de joindre le backend');
    }
  };

  const triggerNow = async (jobId: string) => {
    try {
      const res = await fetch(`${API_URL}/automation/trigger/${jobId}`, { method: 'POST' });
      const data = await res.json();
      if (data.error) { toast.error(data.error); return; }
      toast.success(`${JOB_META[jobId]?.name ?? jobId} lancé maintenant`);
    } catch {
      toast.error('Impossible de joindre le backend');
    }
  };

  const autopilotOn = status?.autopilot ?? false;

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-700 max-w-4xl mx-auto">
      <div className="space-y-1">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Bot className="h-5 w-5 text-primary" />
          </div>
          <h1 className="text-4xl font-black tracking-tight">Autopilot AGI</h1>
        </div>
        <p className="text-muted-foreground text-sm pl-14">
          Contrôle centralisé du pipeline d'automatisation autonome.
        </p>
      </div>

      {/* Master switch */}
      <Card className={`border-none shadow-xl shadow-black/5 transition-all ${autopilotOn ? 'bg-primary/5 ring-1 ring-primary/30' : 'bg-card/60'}`}>
        <CardContent className="p-6">
          <div className="flex items-center justify-between gap-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Activity className={`h-5 w-5 ${autopilotOn ? 'text-primary animate-pulse' : 'text-muted-foreground'}`} />
                <h2 className="text-lg font-bold">Pilote Automatique</h2>
                {autopilotOn
                  ? <Badge className="bg-green-500 text-white text-xs">EN LIGNE</Badge>
                  : <Badge variant="secondary" className="text-xs">HORS LIGNE</Badge>}
              </div>
              <p className="text-sm text-muted-foreground">
                {autopilotOn
                  ? 'Le système tourne en mode AGI complet — sourcing, analyse, envoi, relance sans intervention humaine.'
                  : 'Mode manuel actif — les automations sont suspendues, vous gardez le contrôle total.'}
              </p>
            </div>
            <Switch
              checked={autopilotOn}
              onCheckedChange={toggleAutopilot}
              className="scale-125"
            />
          </div>
        </CardContent>
      </Card>

      {/* Metrics row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {METRICS.map((m) => (
          <Card key={m.key} className="border-none shadow-lg shadow-black/5 bg-card/60">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 rounded-lg bg-muted shrink-0">
                <m.icon className="h-4 w-4 text-muted-foreground" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{m.label}</p>
                <p className="text-xl font-black">{m.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Jobs */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-widest pl-1">
          Tâches autonomes
        </h2>
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-20 rounded-xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : (
          Object.entries(JOB_META).map(([id, meta]) => {
            const jobState = status?.jobs.find((j) => j.id === id);
            const active = jobState?.active ?? false;
            const Icon = meta.icon;
            return (
              <Card key={id} className="border-none shadow-lg shadow-black/5 bg-card/60 hover:ring-1 hover:ring-primary/20 transition-all">
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-lg bg-primary/10 shrink-0">
                      <Icon className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold">{meta.name}</p>
                        <Badge
                          variant={active ? 'default' : 'secondary'}
                          className={`text-[10px] ${active ? 'bg-green-500 hover:bg-green-600' : ''}`}
                        >
                          {active ? 'Actif' : 'Pausé'}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5 truncate">{meta.description}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {(id === 'daily-sourcing' || id === 'sequence-job') && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => triggerNow(id)}
                          title="Lancer maintenant"
                        >
                          <Play className="h-3.5 w-3.5" />
                        </Button>
                      )}
                      <Switch
                        checked={active}
                        onCheckedChange={() => toggleJob(id)}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      <Card className="border-none shadow-lg shadow-black/5 bg-muted/30">
        <CardContent className="p-4 flex items-start gap-3">
          <Clock className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
          <p className="text-xs text-muted-foreground leading-relaxed">
            Les états de jobs sont persistés en mémoire backend et réinitialisés au redémarrage.
            Pour une persistance durable, connectez un endpoint <code className="bg-muted px-1 rounded">PATCH /automation/config</code> à votre base de données.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
