'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { DiaTextReveal } from "@/components/ui/dia-text-reveal";
import { useRouter } from 'next/navigation';
import { Shader3 } from "@/components/shader3";

export default function WelcomePage() {
  const [useShader, setUseShader] = useState(true);
  const router = useRouter();

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-background">
      {/* Background Shader */}
      {useShader && (
        <div className="absolute inset-0 z-0">
          <Shader3 />
        </div>
      )}

      <div className="relative z-10 text-center space-y-8 p-6">
        <div className="flex flex-col items-center gap-2">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1 }}
          >
            <DiaTextReveal text="Bienvenue sur ProspectOS Elite" />
          </motion.div>
          <p className="text-muted-foreground text-lg max-w-md">
            L'écosystème AGI qui transforme votre prospection B2B en une machine de guerre autonome.
          </p>
        </div>

        <div className="flex flex-col items-center gap-6">
          <Button 
            size="lg" 
            className="rounded-full px-12 py-8 text-xl font-bold shadow-2xl shadow-primary/20 hover:scale-105 transition-transform"
            onClick={() => router.push('/onboarding')}
          >
            Démarrer l'Onboarding
          </Button>

          <div className="flex items-center space-x-2 bg-muted/50 px-4 py-2 rounded-full border">
            <Switch 
              id="shader-mode" 
              checked={useShader}
              onCheckedChange={setUseShader}
            />
            <Label htmlFor="shader-mode" className="text-xs font-bold uppercase tracking-wider">
              Effets Visuels Avancés {useShader ? 'Activés' : 'Désactivés'}
            </Label>
          </div>
        </div>
      </div>

      <div className="absolute bottom-8 text-[10px] text-muted-foreground uppercase tracking-[0.2em] font-black">
        Propulsé par Onyx AGI Engine
      </div>
    </div>
  );
}
