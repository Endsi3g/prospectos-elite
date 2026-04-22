'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth0 } from "@auth0/auth0-react";
import { toast } from "sonner";
import { MoreHorizontal, Zap, Globe, Eye, Trash2, Send, Loader2, Search } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

const STATUS_TABS = [
  { value: 'all', label: 'Tous' },
  { value: 'PENDING', label: 'En attente' },
  { value: 'READY', label: 'Prêts' },
  { value: 'SENT', label: 'Envoyés' },
  { value: 'REPLIED', label: 'Réponses' },
  { value: 'FAILED', label: 'Échoués' },
];

export default function ProspectsPage() {
  const { isAuthenticated } = useAuth0();
  const [prospects, setProspects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [selected, setSelected] = useState<any>(null);
  const [sendingEmail, setSendingEmail] = useState<string | null>(null);

  const fetchProspects = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await fetch(`${API_URL}/prospects`);
      setProspects(await res.json());
    } catch {
      toast.error('Impossible de charger les prospects');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) fetchProspects();
  }, [isAuthenticated, fetchProspects]);

  const handleProcess = async (id: string, name: string) => {
    toast.info(`Analyse IA lancée pour ${name}`);
    await fetch(`${API_URL}/prospects/${id}/process`, { method: 'POST' });
  };

  const handleDelete = async (id: string, name: string) => {
    await fetch(`${API_URL}/prospects/${id}`, { method: 'DELETE' });
    setProspects((p) => p.filter((x) => x.id !== id));
    toast.success(`${name} supprimé`);
  };

  const handleSendEmail = async (id: string) => {
    setSendingEmail(id);
    try {
      const res = await fetch(`${API_URL}/prospects/${id}/send-email`, { method: 'POST' });
      const data = await res.json();
      if (data.error) toast.error(data.error);
      else {
        toast.success('Email envoyé');
        fetchProspects();
      }
    } catch {
      toast.error('Erreur envoi');
    } finally {
      setSendingEmail(null);
    }
  };

  const filtered = prospects.filter((p) => {
    const matchSearch = p.companyName.toLowerCase().includes(search.toLowerCase());
    const matchTab = activeTab === 'all' || p.status === activeTab;
    return matchSearch && matchTab;
  });

  const countByStatus = (status: string) =>
    status === 'all' ? prospects.length : prospects.filter((p) => p.status === status).length;

  return (
    <div className="p-8 space-y-6 animate-in fade-in duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-black tracking-tight bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
            Prospects
          </h1>
          <p className="text-muted-foreground">{prospects.length} entreprises dans la base</p>
        </div>
        <div className="relative max-w-xs w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="h-10">
          {STATUS_TABS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value} className="gap-2 text-xs">
              {tab.label}
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4 font-mono">
                {countByStatus(tab.value)}
              </Badge>
            </TabsTrigger>
          ))}
        </TabsList>

        {STATUS_TABS.map((tab) => (
          <TabsContent key={tab.value} value={tab.value} className="mt-4">
            <Card className="border-none shadow-xl shadow-black/5 bg-card/50">
              <CardContent className="p-0">
                <Table>
                  <TableHeader className="bg-muted/30">
                    <TableRow>
                      <TableHead className="font-bold">Entreprise</TableHead>
                      <TableHead className="font-bold">Décideur</TableHead>
                      <TableHead className="font-bold">Status</TableHead>
                      <TableHead className="text-center font-bold">Fit</TableHead>
                      <TableHead className="text-center font-bold">Web</TableHead>
                      <TableHead className="text-center font-bold">SEO</TableHead>
                      <TableHead className="text-center font-bold">Clics</TableHead>
                      <TableHead className="text-right font-bold">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      Array.from({ length: 6 }).map((_, i) => (
                        <TableRow key={i}>
                          {Array.from({ length: 8 }).map((__, j) => (
                            <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>
                          ))}
                        </TableRow>
                      ))
                    ) : filtered.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-16 text-muted-foreground">
                          Aucun prospect trouvé.
                        </TableCell>
                      </TableRow>
                    ) : (
                      filtered.map((p) => (
                        <TableRow key={p.id} className="hover:bg-muted/40 transition-colors group cursor-pointer" onClick={() => setSelected(p)}>
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="font-bold text-sm group-hover:text-primary transition-colors">{p.companyName}</span>
                              <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                                <Globe className="h-3 w-3" />{p.websiteUrl?.replace(/https?:\/\//, '')}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="text-sm font-medium">{p.decisionMakerName || '--'}</span>
                              <span className="text-[10px] text-muted-foreground uppercase">{p.decisionMakerTitle || ''}</span>
                            </div>
                          </TableCell>
                          <TableCell onClick={(e) => e.stopPropagation()}>
                            <Badge variant={p.status === 'READY' ? 'default' : p.status === 'FAILED' ? 'destructive' : 'secondary'}
                              className={`font-bold text-[10px] ${p.status === 'READY' ? 'bg-green-500' : ''} ${p.status === 'SENT' ? 'bg-blue-500 text-white' : ''} ${p.status === 'REPLIED' ? 'bg-purple-500 text-white' : ''}`}>
                              {p.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center font-black text-primary">{p.fitScore ?? '--'}</TableCell>
                          <TableCell className="text-center font-bold text-blue-500">{p.webGapScore ?? '--'}</TableCell>
                          <TableCell className="text-center font-bold text-purple-500">{p.seoGapScore ?? '--'}</TableCell>
                          <TableCell className="text-center">
                            <span className={`font-bold text-sm ${p.clickCount > 0 ? 'text-orange-500' : 'text-muted-foreground'}`}>
                              {p.clickCount || 0}
                            </span>
                          </TableCell>
                          <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                            <DropdownMenu>
                              <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="rounded-full h-8 w-8 hover:bg-primary/10" />}>
                                <MoreHorizontal className="h-4 w-4" />
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-52">
                                <DropdownMenuItem onClick={() => setSelected(p)}>
                                  <Eye className="mr-2 h-4 w-4" /> Voir Détails
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleProcess(p.id, p.companyName)} className="font-bold">
                                  <Zap className="mr-2 h-4 w-4 text-yellow-500" /> Lancer Analyse IA
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleSendEmail(p.id)} disabled={!!sendingEmail || p.status === 'SENT'}>
                                  {sendingEmail === p.id
                                    ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Envoi...</>
                                    : <><Send className="mr-2 h-4 w-4 text-blue-500" /> Envoyer Email</>}
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleDelete(p.id, p.companyName)} className="text-destructive font-bold">
                                  <Trash2 className="mr-2 h-4 w-4" /> Supprimer
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>

      {/* Detail Dialog */}
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="sm:max-w-[680px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black">{selected?.companyName}</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-5 py-2">
              <div className="grid grid-cols-4 gap-3">
                <ScoreBox label="Fit" value={selected.fitScore} color="text-primary" />
                <ScoreBox label="Urgence" value={selected.urgencyScore} color="text-orange-500" />
                <ScoreBox label="Web" value={selected.webGapScore} color="text-blue-500" />
                <ScoreBox label="SEO" value={selected.seoGapScore} color="text-purple-500" />
              </div>

              {selected.mirroringBrief && (
                <Card className="bg-primary/5 border-primary/20">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-black uppercase text-primary flex items-center gap-2">
                      <Zap className="h-4 w-4 fill-primary" /> Brief de Combat
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-[10px] font-bold uppercase text-muted-foreground">Ton</p>
                        <p>{selected.mirroringBrief.toneToAdopt}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase text-muted-foreground">1ère phrase</p>
                        <p className="italic">"{selected.mirroringBrief.firstSentence}"</p>
                      </div>
                    </div>
                    {selected.mirroringBrief.mirroringKeywords?.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {selected.mirroringBrief.mirroringKeywords.map((kw: string, i: number) => (
                          <Badge key={i} variant="outline" className="text-[10px]">{kw}</Badge>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {selected.emailDraft && (
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase text-muted-foreground">Email Draft</p>
                  <pre className="p-4 bg-muted rounded-lg text-xs font-mono whitespace-pre-wrap border leading-relaxed">
                    {selected.emailDraft}
                  </pre>
                  <Button
                    onClick={() => handleSendEmail(selected.id)}
                    disabled={!!sendingEmail || selected.status === 'SENT'}
                    className="w-full"
                  >
                    {sendingEmail === selected.id
                      ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Envoi...</>
                      : selected.status === 'SENT' ? 'Email déjà envoyé'
                      : <><Send className="mr-2 h-4 w-4" />Envoyer</>}
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ScoreBox({ label, value, color }: { label: string; value?: number; color: string }) {
  return (
    <div className="p-3 bg-muted/50 rounded-xl border text-center">
      <p className="text-[10px] font-bold uppercase text-muted-foreground">{label}</p>
      <p className={`text-xl font-black ${color}`}>{value ?? '--'}</p>
    </div>
  );
}
