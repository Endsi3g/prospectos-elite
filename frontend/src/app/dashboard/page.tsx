'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  MoreHorizontal, TrendingUp, Users, Zap, ShieldCheck, Globe, BarChart3,
  Loader2, Plus, Send, Trash2, Eye,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Pagination, PaginationContent, PaginationItem, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { io } from "socket.io-client";
import { ModeToggle } from "@/components/mode-toggle";
import { useAuth0 } from "@auth0/auth0-react";
import { toast } from "sonner";

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
const ITEMS_PER_PAGE = 10;

export default function DashboardPage() {
  const { loginWithRedirect, logout, isAuthenticated, user, isLoading: authLoading } = useAuth0();

  const [prospects, setProspects] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSourcing, setIsSourcing] = useState(false);
  const [sourceQuery, setSourceQuery] = useState('Dentistes à Montréal');
  const [selectedProspect, setSelectedProspect] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [sendingEmail, setSendingEmail] = useState<string | null>(null);

  const fetchProspects = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await fetch(`${API_URL}/prospects`);
      const data = await res.json();
      setProspects(data);
    } catch (error) {
      console.error('Failed to fetch prospects:', error);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchProspects();
    }
  }, [isAuthenticated, fetchProspects]);

  useEffect(() => {
    const socket = io(API_URL);
    socket.on('activity_log', (log: any) => {
      setLogs((prev) => [log, ...prev].slice(0, 50));
      if (
        log.type === 'SUCCESS' &&
        ['SOURCING_DONE', 'AI_COMPLETE', 'PDF_GEN', 'EMAIL_SENT', 'PROSPECT_DELETED'].includes(log.action)
      ) {
        fetchProspects();
      }
    });
    return () => { socket.disconnect(); };
  }, [fetchProspects]);

  const handleSource = async () => {
    setIsSourcing(true);
    toast.info('Sourcing en cours...');
    try {
      const res = await fetch(`${API_URL}/prospects/source`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: sourceQuery }),
      });
      const data = await res.json();
      toast.success(`${data.length ?? 0} nouveaux prospects détectés`);
      fetchProspects();
    } catch {
      toast.error('Erreur lors du sourcing');
    } finally {
      setIsSourcing(false);
    }
  };

  const handleProcess = async (id: string, name: string) => {
    toast.info(`Analyse IA lancée pour ${name}`);
    try {
      await fetch(`${API_URL}/prospects/${id}/process`, { method: 'POST' });
    } catch {
      toast.error('Erreur lors de l\'analyse');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    try {
      await fetch(`${API_URL}/prospects/${id}`, { method: 'DELETE' });
      setProspects((prev) => prev.filter((p) => p.id !== id));
      toast.success(`${name} supprimé`);
    } catch {
      toast.error('Erreur lors de la suppression');
    }
  };

  const handleSendEmail = async (id: string) => {
    setSendingEmail(id);
    try {
      const res = await fetch(`${API_URL}/prospects/${id}/send-email`, { method: 'POST' });
      const data = await res.json();
      if (data.error) {
        toast.error(data.error);
      } else {
        toast.success('Email envoyé avec succès');
        setSelectedProspect((prev: any) => prev ? { ...prev, status: 'SENT' } : prev);
        fetchProspects();
      }
    } catch {
      toast.error('Erreur lors de l\'envoi');
    } finally {
      setSendingEmail(null);
    }
  };

  const filtered = prospects.filter((p) =>
    p.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (p.location || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const paginatedProspects = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  const eliteCount = prospects.filter((p) => p.fitScore >= 80).length;
  const avgFit = prospects.filter((p) => p.fitScore).length > 0
    ? Math.round(prospects.reduce((acc, p) => acc + (p.fitScore || 0), 0) / prospects.filter((p) => p.fitScore).length)
    : 0;

  if (authLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col h-screen items-center justify-center bg-background p-4 text-center space-y-8 animate-in fade-in zoom-in duration-500">
        <div className="space-y-2">
          <h1 className="text-6xl font-black tracking-tighter bg-gradient-to-b from-primary to-primary/50 bg-clip-text text-transparent">
            PROSPECT OS <span className="text-foreground">ELITE</span>
          </h1>
          <p className="text-xl text-muted-foreground font-medium max-w-md">
            L'intelligence artificielle souveraine au service de votre prospection B2B.
          </p>
        </div>
        <Button
          onClick={() => loginWithRedirect()}
          size="lg"
          className="px-12 py-8 text-xl font-bold shadow-2xl shadow-primary/30 transition-all hover:scale-105 active:scale-95"
        >
          Entrer dans le Système
        </Button>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-700 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-black tracking-tight bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
            PROSPECT OS <span className="text-foreground">ELITE</span>
          </h1>
          <p className="text-muted-foreground mt-1">
            Bonjour {user?.given_name || user?.nickname}, l'AGI est à votre service.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <ModeToggle />

          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" className="relative h-10 w-10 rounded-full border" />}>
              <img src={user?.picture} alt={user?.name} className="h-full w-full rounded-full" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <div className="flex flex-col p-2 border-b">
                <span className="font-bold text-sm">{user?.name}</span>
                <span className="text-xs text-muted-foreground truncate">{user?.email}</span>
              </div>
              <DropdownMenuItem
                onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}
                className="text-destructive font-bold"
              >
                Déconnexion
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Dialog>
            <DialogTrigger render={<Button className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transition-all active:scale-95" />}>
              <Plus className="mr-2 h-4 w-4" /> Nouvelle Campagne
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold">Lancer un Sourcing Réel</DialogTitle>
              </DialogHeader>
              <div className="py-6 space-y-4">
                <p className="text-sm text-muted-foreground">
                  L'IA va scanner Google Maps pour trouver des entreprises répondant à votre niche.
                </p>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Niche & Localisation
                  </label>
                  <Input
                    placeholder="ex: Dentistes à Brossard"
                    value={sourceQuery}
                    onChange={(e) => setSourceQuery(e.target.value)}
                    className="text-lg py-6"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleSource} disabled={isSourcing} className="w-full py-6 text-lg">
                  {isSourcing
                    ? <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Sourcing en cours...</>
                    : 'Lancer la Chasse'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-8">
        {/* Main Content */}
        <div className="col-span-12 lg:col-span-9 space-y-8">
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Total Prospects" value={prospects.length.toString()} icon={Users} />
            <StatCard title="AI Ready" value={prospects.filter((p) => p.status === 'READY').length.toString()} icon={Zap} />
            <StatCard title="Avg Fit Score" value={`${avgFit}%`} icon={ShieldCheck} />
            <StatCard title="Élite (≥80)" value={eliteCount.toString()} icon={TrendingUp} />
          </div>

          {/* Search + Table */}
          <Card className="border-none shadow-xl shadow-black/5 bg-card/50 backdrop-blur-sm overflow-hidden">
            <CardHeader className="border-b bg-muted/20">
              <div className="flex justify-between items-center gap-4">
                <CardTitle className="text-xl font-bold shrink-0">Prospects Détectés</CardTitle>
                <div className="flex items-center gap-3 flex-1 max-w-sm">
                  <Input
                    placeholder="Rechercher une entreprise..."
                    value={searchQuery}
                    onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                    className="h-8"
                  />
                </div>
                <Badge variant="outline" className="font-mono shrink-0">{filtered.length} résultats</Badge>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-muted/30">
                  <TableRow>
                    <TableHead className="w-[250px] font-bold">Entreprise</TableHead>
                    <TableHead className="font-bold">Décideur</TableHead>
                    <TableHead className="font-bold">Status</TableHead>
                    <TableHead className="text-center font-bold">Fit</TableHead>
                    <TableHead className="text-center font-bold">Urgence</TableHead>
                    <TableHead className="text-center font-bold">Étape</TableHead>
                    <TableHead className="text-center font-bold">Clics</TableHead>
                    <TableHead className="text-center font-bold">Web</TableHead>
                    <TableHead className="text-center font-bold">SEO</TableHead>
                    <TableHead className="text-right font-bold">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i}>
                        {Array.from({ length: 10 }).map((__, j) => (
                          <TableCell key={j}>
                            <div className="h-4 w-full bg-muted animate-pulse rounded" />
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : paginatedProspects.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={10} className="text-center py-20 text-muted-foreground">
                        {searchQuery ? 'Aucun résultat pour cette recherche.' : 'Aucun prospect dans le radar.'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedProspects.map((item) => (
                      <TableRow key={item.id} className="hover:bg-muted/50 transition-colors group">
                        <TableCell>
                          <div className="flex flex-col">
                            <div className="flex items-center gap-2">
                              <span className="font-bold group-hover:text-primary transition-colors">
                                {item.companyName}
                              </span>
                              {item.clickCount > 0 && (
                                <Zap className="h-3 w-3 text-yellow-500 fill-yellow-500 animate-pulse" />
                              )}
                            </div>
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Globe className="h-3 w-3" />
                              {item.websiteUrl?.replace('https://', '').replace('http://', '')}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-medium text-sm">{item.decisionMakerName || '--'}</span>
                            <span className="text-[10px] text-muted-foreground uppercase">
                              {item.decisionMakerTitle || ''}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              item.status === 'READY' ? 'default'
                              : item.status === 'FAILED' ? 'destructive'
                              : 'secondary'
                            }
                            className={`font-bold ${item.status === 'READY' ? 'bg-green-500 hover:bg-green-600' : ''} ${item.status === 'SENT' ? 'bg-blue-500 hover:bg-blue-600 text-white' : ''}`}
                          >
                            {item.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center font-black text-primary text-lg">
                          {item.fitScore ?? '--'}
                        </TableCell>
                        <TableCell className="text-center font-bold text-orange-500">
                          {item.urgencyScore ?? '--'}
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge variant="outline" className="font-mono">Step {item.sequenceStep}</Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          <span className={`font-bold ${item.clickCount > 0 ? 'text-orange-500' : ''}`}>
                            {item.clickCount || 0}
                          </span>
                        </TableCell>
                        <TableCell className="text-center font-bold text-blue-500">
                          {item.webGapScore ?? '--'}
                        </TableCell>
                        <TableCell className="text-center font-bold text-purple-500">
                          {item.seoGapScore ?? '--'}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="rounded-full hover:bg-primary/10" />}>
                              <MoreHorizontal className="h-4 w-4" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56">
                              <DropdownMenuItem
                                onClick={() => handleProcess(item.id, item.companyName)}
                                className="font-bold"
                              >
                                <Zap className="mr-2 h-4 w-4 text-yellow-500" /> Lancer Analyse AI
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => setSelectedProspect(item)}>
                                <Eye className="mr-2 h-4 w-4" /> Voir Détails
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleDelete(item.id, item.companyName)}
                                className="text-destructive font-bold"
                              >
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

              {/* Pagination */}
              {!loading && filtered.length > ITEMS_PER_PAGE && (
                <div className="flex items-center justify-between px-6 py-4 border-t bg-muted/10">
                  <span className="text-xs text-muted-foreground font-mono">
                    {((currentPage - 1) * ITEMS_PER_PAGE) + 1}–{Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)} de {filtered.length}
                  </span>
                  <Pagination className="w-auto mx-0">
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious
                          href="#"
                          onClick={(e) => { e.preventDefault(); setCurrentPage((p) => Math.max(1, p - 1)); }}
                          text="Préc."
                          className={currentPage === 1 ? 'pointer-events-none opacity-50' : ''}
                        />
                      </PaginationItem>
                      <PaginationItem>
                        <span className="px-4 py-2 text-sm font-mono font-bold">
                          {currentPage} / {totalPages}
                        </span>
                      </PaginationItem>
                      <PaginationItem>
                        <PaginationNext
                          href="#"
                          onClick={(e) => { e.preventDefault(); setCurrentPage((p) => Math.min(totalPages, p + 1)); }}
                          text="Suiv."
                          className={currentPage === totalPages ? 'pointer-events-none opacity-50' : ''}
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Live Activity Feed */}
        <div className="col-span-12 lg:col-span-3 space-y-6">
          <Card className="border-none shadow-xl shadow-black/5 bg-card/50 backdrop-blur-sm h-[calc(100vh-12rem)] flex flex-col">
            <CardHeader className="border-b bg-muted/20 py-4">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                <CardTitle className="text-lg font-black uppercase tracking-widest">Live Activity</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
              {logs.length === 0 && (
                <p className="text-center text-xs text-muted-foreground mt-10 italic">
                  En attente d'activité...
                </p>
              )}
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-lg border bg-background/50 animate-in slide-in-from-right-4 duration-300"
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className={`text-[10px] font-black uppercase px-1.5 py-0.5 rounded ${
                      log.type === 'SUCCESS' ? 'bg-green-100 text-green-700' :
                      log.type === 'WARNING' ? 'bg-yellow-100 text-yellow-700' :
                      log.type === 'ERROR' ? 'bg-red-100 text-red-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {log.action}
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      {new Date(log.timestamp).toLocaleTimeString([], {
                        hour: '2-digit', minute: '2-digit', second: '2-digit',
                      })}
                    </span>
                  </div>
                  <p className="text-xs font-medium leading-tight">{log.details}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Prospect Details Dialog */}
      <Dialog open={!!selectedProspect} onOpenChange={() => setSelectedProspect(null)}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-3xl font-black">{selectedProspect?.companyName}</DialogTitle>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Mirroring Brief */}
            {selectedProspect?.mirroringBrief && (
              <Card className="bg-primary/5 border-primary/20">
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2 text-primary">
                    <Zap className="h-5 w-5 fill-primary" />
                    <CardTitle className="text-lg uppercase tracking-tight">Brief de Combat (Psychologie)</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold uppercase text-muted-foreground">Ton à adopter</p>
                      <p className="text-sm font-semibold">{selectedProspect.mirroringBrief.toneToAdopt}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold uppercase text-muted-foreground">Accroche Call</p>
                      <p className="text-sm font-semibold italic">
                        "{selectedProspect.mirroringBrief.firstSentence}"
                      </p>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase text-muted-foreground">Mots-clés Mirroring</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedProspect.mirroringBrief.mirroringKeywords?.map((kw: string, i: number) => (
                        <Badge key={i} variant="outline" className="bg-background">{kw}</Badge>
                      ))}
                    </div>
                  </div>
                  <div className="p-3 bg-primary/10 rounded-lg border border-primary/20">
                    <p className="text-[10px] font-bold uppercase text-primary mb-1">Faille Concurrentielle</p>
                    <p className="text-xs font-medium">{selectedProspect.mirroringBrief.competitorGaps}</p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Scores */}
            <div className="grid grid-cols-4 gap-4">
              <ScoreBox label="Fit" value={selectedProspect?.fitScore} color="text-primary" />
              <ScoreBox label="Urgence" value={selectedProspect?.urgencyScore} color="text-orange-500" />
              <ScoreBox label="Web" value={selectedProspect?.webGapScore} color="text-blue-500" />
              <ScoreBox label="SEO" value={selectedProspect?.seoGapScore} color="text-purple-500" />
            </div>

            {/* Decision Maker */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold uppercase text-muted-foreground">
                  Décideur Identifié
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-bold">
                  {selectedProspect?.decisionMakerName || 'Recherche en cours...'}
                </p>
                <p className="text-sm text-muted-foreground">{selectedProspect?.decisionMakerTitle}</p>
                {selectedProspect?.linkedinUrl && (
                  <Button
                    variant="link"
                    className="p-0 h-auto text-blue-600"
                    onClick={() => window.open(selectedProspect.linkedinUrl, '_blank')}
                  >
                    Voir Profil LinkedIn
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Email Draft */}
            {selectedProspect?.emailDraft && (
              <div className="space-y-2">
                <p className="text-sm font-bold uppercase text-muted-foreground">Draft Email d'Élite</p>
                <div className="p-4 bg-muted rounded-lg text-sm font-mono whitespace-pre-wrap border">
                  {selectedProspect.emailDraft}
                </div>
                <Button
                  onClick={() => handleSendEmail(selectedProspect.id)}
                  disabled={!!sendingEmail || selectedProspect.status === 'SENT'}
                  className="w-full"
                >
                  {sendingEmail === selectedProspect?.id
                    ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Envoi...</>
                    : selectedProspect.status === 'SENT'
                      ? 'Email déjà envoyé'
                      : <><Send className="mr-2 h-4 w-4" /> Envoyer l'Email</>}
                </Button>
              </div>
            )}

            {/* SMS Draft */}
            {selectedProspect?.smsDraft && (
              <div className="space-y-2">
                <p className="text-sm font-bold uppercase text-muted-foreground">Draft SMS</p>
                <div className="p-4 bg-muted rounded-lg text-sm whitespace-pre-wrap border">
                  {selectedProspect.smsDraft}
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ScoreBox({ label, value, color }: { label: string; value?: number; color: string }) {
  return (
    <div className="p-4 bg-muted/50 rounded-xl border flex flex-col items-center justify-center space-y-1">
      <p className="text-[10px] font-bold uppercase text-muted-foreground">{label}</p>
      <p className={`text-2xl font-black ${color}`}>{value ?? '--'}</p>
    </div>
  );
}

function StatCard({ title, value, icon: Icon }: { title: string; value: string; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <Card className="border-none shadow-xl shadow-black/5 bg-card/50 backdrop-blur-sm group hover:ring-1 hover:ring-primary/50 transition-all">
      <CardContent className="p-6 space-y-2">
        <div className="flex items-center justify-between">
          <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
            <Icon className="h-5 w-5 text-primary" />
          </div>
        </div>
        <div className="space-y-0.5">
          <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider">{title}</p>
          <p className="text-3xl font-black">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}
