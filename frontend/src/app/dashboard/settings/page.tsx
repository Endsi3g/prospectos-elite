'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Building2, Zap, Bell, Palette, CheckCircle2, XCircle, Loader2, Save } from "lucide-react";

export default function SettingsPage() {
  const [saving, setSaving] = useState(false);
  const [general, setGeneral] = useState({
    agencyName: 'ProspectOS Elite Agency',
    agencyUrl: '',
    defaultNiche: 'Dentistes à Montréal',
    language: 'fr',
    agencyDescription: "Agence d'élite en growth digital et prospection automatisée au Québec.",
  });
  const [notifications, setNotifications] = useState({
    telegramEnabled: true,
    smsEnabled: false,
    emailAlerts: true,
    fitScoreThreshold: 80,
    onlyElite: true,
  });

  const handleSave = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 800));
    setSaving(false);
    toast.success('Paramètres sauvegardés');
  };

  return (
    <div className="p-8 space-y-6 animate-in fade-in duration-700 max-w-3xl mx-auto">
      <div className="space-y-1">
        <h1 className="text-4xl font-black tracking-tight bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
          Paramètres
        </h1>
        <p className="text-muted-foreground">Configuration de votre instance ProspectOS Elite.</p>
      </div>

      <Tabs defaultValue="general">
        <TabsList className="grid w-full grid-cols-4 h-12">
          <TabsTrigger value="general" className="gap-2 text-xs sm:text-sm">
            <Building2 className="h-4 w-4" /> Agence
          </TabsTrigger>
          <TabsTrigger value="integrations" className="gap-2 text-xs sm:text-sm">
            <Zap className="h-4 w-4" /> Intégrations
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-2 text-xs sm:text-sm">
            <Bell className="h-4 w-4" /> Alertes
          </TabsTrigger>
          <TabsTrigger value="appearance" className="gap-2 text-xs sm:text-sm">
            <Palette className="h-4 w-4" /> Thème
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6 mt-6">
          <Card className="border-none shadow-xl shadow-black/5 bg-card/50">
            <CardHeader>
              <CardTitle>Profil de l'Agence</CardTitle>
              <CardDescription>Ces informations sont injectées dans tous les prompts IA.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="agencyName">Nom de l'agence</Label>
                  <Input id="agencyName" value={general.agencyName}
                    onChange={(e) => setGeneral((p) => ({ ...p, agencyName: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="agencyUrl">Site web</Label>
                  <Input id="agencyUrl" placeholder="https://monagence.com" value={general.agencyUrl}
                    onChange={(e) => setGeneral((p) => ({ ...p, agencyUrl: e.target.value }))} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="agencyDesc">Description (contexte IA)</Label>
                <Textarea id="agencyDesc" rows={3} value={general.agencyDescription}
                  onChange={(e) => setGeneral((p) => ({ ...p, agencyDescription: e.target.value }))}
                  className="resize-none" />
              </div>
              <Separator />
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="defaultNiche">Niche par défaut (cron)</Label>
                  <Input id="defaultNiche" value={general.defaultNiche}
                    onChange={(e) => setGeneral((p) => ({ ...p, defaultNiche: e.target.value }))}
                    placeholder="ex: Dentistes à Montréal" />
                </div>
                <div className="space-y-2">
                  <Label>Langue principale</Label>
                  <Select value={general.language} onValueChange={(v) => setGeneral((p) => ({ ...p, language: v ?? p.language }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="fr">Français (Québec)</SelectItem>
                      <SelectItem value="en">English (Canada)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
          <div className="flex justify-end">
            <Button onClick={handleSave} disabled={saving} className="px-8">
              {saving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Sauvegarde...</> : <><Save className="mr-2 h-4 w-4" />Sauvegarder</>}
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="integrations" className="space-y-4 mt-6">
          <IntegrationCard title="Ollama (IA Locale)" description="Modèle LLM local pour analyses et emails."
            status="connected" badge="mistral"
            fields={[
              { label: 'URL Ollama', value: 'http://localhost:11434', placeholder: 'http://localhost:11434' },
              { label: 'Modèle', value: 'mistral', placeholder: 'mistral / llama3' },
            ]} />
          <IntegrationCard title="Gmail (OAuth2)" description="Lecture emails + envoi séquences."
            status="warning" badge="Non configuré"
            fields={[
              { label: 'Client ID', value: '', placeholder: 'your-client-id.apps.googleusercontent.com' },
              { label: 'Refresh Token', value: '', placeholder: 'OAuth Playground token', type: 'password' },
            ]} />
          <IntegrationCard title="Google Places API" description="Sourcing automatique via Google Maps."
            status="warning" badge="Clé requise"
            fields={[{ label: 'API Key', value: '', placeholder: 'AIza...', type: 'password' }]} />
          <IntegrationCard title="Telegram Bot" description="Notifications prospects élite."
            status="warning" badge="Non configuré"
            fields={[
              { label: 'Bot Token', value: '', placeholder: '123456:ABC...', type: 'password' },
              { label: 'Chat ID', value: '', placeholder: '-100...' },
            ]} />
          <IntegrationCard title="ElevenLabs (Voice)" description="Mémos vocaux pour prospects élite."
            status="disconnected" badge="Optionnel"
            fields={[
              { label: 'API Key', value: '', placeholder: 'el_...', type: 'password' },
              { label: 'Voice ID', value: '', placeholder: 'ID de la voix' },
            ]} />
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6 mt-6">
          <Card className="border-none shadow-xl shadow-black/5 bg-card/50">
            <CardHeader>
              <CardTitle>Alertes & Notifications</CardTitle>
              <CardDescription>Configurer quand et comment vous êtes notifié.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <NotificationRow title="Alertes Telegram" description="Prospects élite + réponses email"
                checked={notifications.telegramEnabled}
                onCheckedChange={(v) => setNotifications((p) => ({ ...p, telegramEnabled: v }))} />
              <Separator />
              <NotificationRow title="SMS (Twilio)" description="Alertes haute priorité"
                checked={notifications.smsEnabled}
                onCheckedChange={(v) => setNotifications((p) => ({ ...p, smsEnabled: v }))} />
              <Separator />
              <NotificationRow title="Alertes Email" description="Résumé quotidien"
                checked={notifications.emailAlerts}
                onCheckedChange={(v) => setNotifications((p) => ({ ...p, emailAlerts: v }))} />
              <Separator />
              <NotificationRow title={`Seulement Prospects Élite (≥ ${notifications.fitScoreThreshold})`}
                description="Ignorer les prospects sous le seuil"
                checked={notifications.onlyElite}
                onCheckedChange={(v) => setNotifications((p) => ({ ...p, onlyElite: v }))} />
              <div className="space-y-2 pt-1">
                <Label>Seuil Élite : <span className="font-black text-primary">{notifications.fitScoreThreshold}</span></Label>
                <input type="range" min="50" max="95" step="5" value={notifications.fitScoreThreshold}
                  onChange={(e) => setNotifications((p) => ({ ...p, fitScoreThreshold: Number(e.target.value) }))}
                  className="w-full accent-primary" />
              </div>
            </CardContent>
          </Card>
          <div className="flex justify-end">
            <Button onClick={handleSave} disabled={saving} className="px-8">
              {saving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Sauvegarde...</> : <><Save className="mr-2 h-4 w-4" />Sauvegarder</>}
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="appearance" className="space-y-6 mt-6">
          <Card className="border-none shadow-xl shadow-black/5 bg-card/50">
            <CardHeader>
              <CardTitle>Apparence</CardTitle>
              <CardDescription>Utilisez le bouton lune/soleil dans le header pour basculer le thème.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: '☀️ Clair', cls: 'bg-white text-black border-2 border-border' },
                  { label: '🌙 Sombre', cls: 'bg-zinc-900 text-white border-2 border-border' },
                  { label: '⚙️ Système', cls: 'bg-gradient-to-br from-white to-zinc-800 border-2 border-border' },
                ].map(({ label, cls }) => (
                  <div key={label} className={`${cls} p-5 rounded-xl cursor-pointer hover:ring-2 hover:ring-primary transition-all text-center text-sm font-bold`}>
                    {label}
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground pt-2">
                Stack : OKLch · Geist Sans · Tailwind v4 · ShadCN base-nova · React 19
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function IntegrationCard({ title, description, status, badge, fields }: {
  title: string; description: string; status: 'connected' | 'warning' | 'disconnected';
  badge: string; fields: { label: string; value: string; placeholder: string; type?: string }[];
}) {
  const [expanded, setExpanded] = useState(false);
  return (
    <Card className="border-none shadow-xl shadow-black/5 bg-card/50">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {status === 'connected'
              ? <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0" />
              : <XCircle className={`h-5 w-5 shrink-0 ${status === 'warning' ? 'text-yellow-500' : 'text-muted-foreground'}`} />}
            <div>
              <p className="font-bold text-sm">{title}</p>
              <p className="text-xs text-muted-foreground">{description}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Badge variant={status === 'connected' ? 'default' : 'secondary'}
              className={status === 'connected' ? 'bg-green-500' : ''}>{badge}</Badge>
            <Button variant="ghost" size="sm" onClick={() => setExpanded(!expanded)}>
              {expanded ? 'Réduire' : 'Configurer'}
            </Button>
          </div>
        </div>
      </CardHeader>
      {expanded && (
        <CardContent className="border-t pt-4 space-y-3">
          {fields.map((f) => (
            <div key={f.label} className="space-y-1.5">
              <Label className="text-xs">{f.label}</Label>
              <Input type={f.type || 'text'} defaultValue={f.value} placeholder={f.placeholder} className="font-mono text-xs" />
            </div>
          ))}
          <div className="flex justify-end">
            <Button size="sm" onClick={() => toast.info('Modifiez les vraies valeurs dans backend/.env')}>
              Sauvegarder dans .env
            </Button>
          </div>
        </CardContent>
      )}
    </Card>
  );
}

function NotificationRow({ title, description, checked, onCheckedChange }: {
  title: string; description: string; checked: boolean; onCheckedChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-bold">{title}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}
