'use client';

import React from 'react';
import { motion } from 'framer-motion';

export const DiaTextReveal = ({ text }: { text: string }) => {
  const words = text.split(' ');

  return (
    <div className="flex flex-wrap gap-x-3 gap-y-1 overflow-hidden py-2">
      {words.map((word, i) => (
        <motion.span
          key={i}
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{
            duration: 0.8,
            delay: i * 0.1,
            ease: [0.2, 0.65, 0.3, 0.9],
          }}
          className="relative inline-block text-4xl md:text-6xl font-bold tracking-tight"
        >
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary via-purple-500 to-primary animate-gradient-sweep bg-[length:200%_auto]">
            {word}
          </span>
        </motion.span>
      ))}
    </div>
  );
};
