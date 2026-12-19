"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Adaptation de « ShuffleHero » (21st.dev) : un texte à gauche et une grille
 * d'images qui se mélangent toutes les quelques secondes à droite.
 */

export type ShuffleTile = {
  id: string;
  /** Texte lu par les lecteurs d'écran et affiché en légende. */
  label: string;
  src?: string;
  /** Image affichée en entier (logo) plutôt que recadrée. */
  contain?: boolean;
  /** Contenu à la place d'une image (case de couleur, par exemple). */
  content?: ReactNode;
  className?: string;
};

function melanger<T>(liste: T[]): T[] {
  const copie = [...liste];
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return copie;
}

export function ShuffleGrid({
  tiles,
  interval = 3000,
  className,
}: {
  tiles: ShuffleTile[];
  interval?: number;
  className?: string;
}) {
  // Ordre fixe au premier rendu (identique serveur / navigateur), puis mélange.
  const [ordre, setOrdre] = useState(tiles);
  const reduit = useReducedMotion();

  useEffect(() => {
    if (reduit) return;
    const id = setInterval(() => setOrdre((o) => melanger(o)), interval);
    return () => clearInterval(id);
  }, [reduit, interval]);

  return (
    <ul
      className={cn(
        "grid aspect-square w-full grid-cols-3 grid-rows-3 gap-1.5",
        className,
      )}
    >
      {ordre.map((t) => (
        <motion.li
          key={t.id}
          layout
          transition={{ duration: 1.5, type: "spring" }}
          className={cn(
            "group relative overflow-hidden rounded-md border-[1.5px] border-ink bg-[#fffdf7]",
            t.className,
          )}
        >
          {t.src ? (
            <>
              <Image
                src={t.src}
                alt={t.label}
                fill
                sizes="(min-width: 768px) 170px, 30vw"
                className={t.contain ? "object-contain p-3" : "object-cover"}
              />
              <span className="absolute inset-x-1 bottom-1 line-clamp-3 rounded-sm bg-ink/80 px-1.5 py-0.5 text-[0.6rem] leading-tight font-semibold text-[#f7f2e6] sm:text-xs">
                {t.label}
              </span>
            </>
          ) : (
            t.content
          )}
        </motion.li>
      ))}
    </ul>
  );
}

export function ShuffleHero({
  eyebrow,
  title,
  description,
  actions,
  tiles,
  titleId,
}: {
  eyebrow: ReactNode;
  title: ReactNode;
  description: ReactNode;
  actions?: ReactNode;
  tiles: ShuffleTile[];
  titleId?: string;
}) {
  return (
    <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-5 md:grid-cols-2 md:px-8">
      <div>
        <span className="etiquette mb-4 block">{eyebrow}</span>
        <h2 id={titleId} className="titre-affiche text-5xl leading-[0.95] md:text-7xl">
          {title}
        </h2>
        <div className="my-5 text-base text-ink/80 md:my-6 md:text-lg">
          {description}
        </div>
        {actions}
      </div>
      <ShuffleGrid tiles={tiles} className="mx-auto max-w-[480px]" />
    </div>
  );
}
