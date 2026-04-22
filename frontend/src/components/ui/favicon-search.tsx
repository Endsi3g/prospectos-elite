'use client';

import React, { useState, useEffect } from 'react';
import { Search, Globe } from 'lucide-react';
import { Input } from './input';
import { motion, AnimatePresence } from 'framer-motion';

export const FaviconSearch = () => {
  const [query, setQuery] = useState('');
  const [favicon, setFavicon] = useState<string | null>(null);

  useEffect(() => {
    const extractDomain = (url: string) => {
      try {
        const domain = url.replace(/^(?:https?:\/\/)?(?:www\.)?/i, "").split('/')[0];
        return domain.includes('.') ? domain : null;
      } catch {
        return null;
      }
    };

    const domain = extractDomain(query);
    if (domain) {
      setFavicon(`https://www.google.com/s2/favicons?domain=${domain}&sz=64`);
    } else {
      setFavicon(null);
    }
  }, [query]);

  return (
    <div className="relative w-full max-w-md group">
      <div className="absolute left-3 top-1/2 -translate-y-1/2 z-10">
        <AnimatePresence mode="wait">
          {favicon ? (
            <motion.img
              key="favicon"
              src={favicon}
              initial={{ scale: 0, rotate: -45, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              exit={{ scale: 0, rotate: 45, opacity: 0 }}
              className="h-5 w-5 rounded-sm object-contain"
              alt="favicon"
            />
          ) : (
            <motion.div
              key="icon"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
            >
              <Globe className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <Input
        placeholder="Entrez une URL (ex: google.com)..."
        className="pl-11 py-6 rounded-2xl border-2 focus-visible:ring-primary shadow-sm"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
    </div>
  );
};
