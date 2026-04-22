'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Send, User, Bot, Sparkles, Paperclip, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

interface Message {
  role: 'user' | 'bot';
  content: string;
}

const WELCOME: Message = {
  role: 'bot',
  content: 'Bonjour ! Je suis votre assistant ProspectOS Elite. Posez-moi une question sur vos prospects, vos emails, ou vos stratégies de prospection.',
};

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([WELCOME]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || isLoading) return;

    const userMsg: Message = { role: 'user', content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch(`${API_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });

      if (!res.ok) throw new Error('Erreur réseau');
      const data = await res.json();
      const botMsg: Message = {
        role: 'bot',
        content: data.response || "Je n'ai pas pu générer de réponse.",
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'bot', content: "Erreur de connexion. Vérifiez qu'Ollama est actif sur le backend." },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-64px)]">
      <ScrollArea className="flex-1 p-8">
        <div className="max-w-3xl mx-auto space-y-6">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={cn(
                "flex items-start gap-4 animate-in fade-in slide-in-from-bottom-2 duration-500",
                msg.role === 'user' ? "flex-row-reverse" : "flex-row"
              )}
            >
              <Avatar className={cn("h-8 w-8 border flex items-center justify-center", msg.role === 'bot' ? "bg-primary" : "bg-muted")}>
                {msg.role === 'bot'
                  ? <Bot className="h-5 w-5 text-primary-foreground p-1" />
                  : <User className="h-5 w-5 p-1" />}
              </Avatar>
              <div className={cn(
                "rounded-2xl px-4 py-2.5 text-sm max-w-[80%] shadow-sm",
                msg.role === 'bot' ? "bg-card border" : "bg-primary text-primary-foreground"
              )}>
                {msg.content}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-start gap-4">
              <Avatar className="h-8 w-8 border bg-primary flex items-center justify-center">
                <Bot className="h-5 w-5 text-primary-foreground p-1" />
              </Avatar>
              <div className="rounded-2xl px-4 py-3 bg-card border shadow-sm flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Analyse en cours...</span>
              </div>
            </div>
          )}

          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      <div className="p-8 pt-0">
        <div className="max-w-3xl mx-auto relative">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
              <Paperclip className="h-4 w-4" />
            </Button>
          </div>
          <Input
            placeholder="Posez une question à l'IA..."
            className="pl-12 pr-24 py-6 rounded-2xl bg-card border-2 focus-visible:ring-primary shadow-lg"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
            disabled={isLoading}
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
            <Button
              size="icon"
              className="h-9 w-9 rounded-xl shadow-lg shadow-primary/20"
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
        </div>
        <p className="text-center text-[10px] text-muted-foreground mt-4 uppercase tracking-widest font-bold">
          <Sparkles className="inline h-3 w-3 mr-1 text-primary" />
          Propulsé par ProspectOS AGI Engine (Ollama · mistral)
        </p>
      </div>
    </div>
  );
}
