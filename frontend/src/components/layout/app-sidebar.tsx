'use client';

import React from 'react';
import {
  LayoutDashboard,
  Users,
  MessageSquare,
  Settings,
  LogOut,
  ShieldCheck,
  Zap,
  ScrollText,
  Bot
} from "lucide-react";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

const navItems = [
  { icon: LayoutDashboard, label: 'Overview', href: '/dashboard' },
  { icon: Users, label: 'Prospects', href: '/dashboard/prospects' },
  { icon: MessageSquare, label: 'AI Chat', href: '/dashboard/chat' },
  { icon: Zap, label: 'Automations', href: '/dashboard/automations' },
  { icon: Bot, label: 'Autopilot', href: '/dashboard/autopilot' },
  { icon: Settings, label: 'Settings', href: '/dashboard/settings' },
  { icon: ScrollText, label: 'Changelog', href: '/dashboard/changelog' },
];

export const AppSidebar = () => {
  const pathname = usePathname();

  return (
    <aside className="w-64 border-r bg-card flex flex-col h-screen sticky top-0">
      <div className="p-6 flex items-center gap-2">
        <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
          <ShieldCheck className="h-5 w-5 text-primary-foreground" />
        </div>
        <span className="font-bold text-xl tracking-tight">ProspectOS</span>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors",
              pathname === item.href 
                ? "bg-primary/10 text-primary" 
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <div className="flex items-center gap-3">
              <item.icon className="h-4 w-4" />
              {item.label}
            </div>
            {pathname === item.href && <div className="h-1.5 w-1.5 rounded-full bg-primary" />}
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t space-y-4">
        <div className="flex items-center gap-3 px-2">
          <Avatar className="h-9 w-9 border">
            <AvatarImage src="/avatar.png" />
            <AvatarFallback>AG</AvatarFallback>
          </Avatar>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-semibold truncate">Elite Agent</p>
            <p className="text-xs text-muted-foreground truncate">agent@prospectos.ai</p>
          </div>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </aside>
  );
};
