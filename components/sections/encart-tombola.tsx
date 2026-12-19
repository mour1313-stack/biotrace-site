"use client";

import {
  CalendarDays,
  Clapperboard,
  Cookie,
  ExternalLink,
  Fish,
  Gift,
  MapPin,
  Music,
  Plane,
  Shirt,
  Sparkles,
  Ticket,
  Trophy,
} from "lucide-react";
import { tombola } from "@/content/tombola";
import { ImageZoom } from "@/components/site/lightbox";
import {
  RetainerSolutionShowcase,
  type ShowcaseCard,
} from "@/components/ui/retainer-solution-showcase";
import { cn } from "@/lib/utils";
import CrmHero from "@/components/sections/crm-hero/App";
import "@/components/sections/crm-hero/style.css";

const icones: Record<string, React.ElementType> = {
  l2b: Music,
  mhsc: Shirt,
  mhr: Trophy,
  cinema: Clapperboard,
  manucure: Sparkles,
  "planet-ocean": Fish,
  cookiz: Cookie,
};

const fondsNoeuds = [
  "bg-pole-rose",
  "bg-pole-violet",
  "bg-pole-orange",
  "bg-pole-jaune",
];

function Affiche({ index, className }: { index: number; className?: string }) {
  const a = tombola.affiches[index];
  if (!a) return null;
  return (
    <ImageZoom
      src={a.src}
      alt={a.alt}
      legende={a.legende}
      width={1052}
      height={1318}
      sizes="120px"
      className={cn(
        "w-24 shrink-0 rounded-lg border-[1.5px] border-ink bg-[#fffdf7] shadow-[2px_2px_0_0_var(--ink)]",
        className,
      )}
      imageClassName="h-auto w-full"
      label="Voir"
    />
  );
}

function BoutonParticiper({ className }: { className?: string }) {
  return (
    <a
      href={tombola.lienParticipation}
      target="_blank"
      rel="noopener noreferrer"
      className={cn("bouton bouton-noir", className)}
    >
      Je participe à la tombola <ExternalLink aria-hidden className="size-4" />
      <span className="sr-only">(formulaire, nouvel onglet)</span>
    </a>
  );
}

/** Nouveauté des fêtes : la tombola Biotrace, juste sous l'ouverture de la page d'accueil. */
export function EncartTombola() {
  if (!tombola.afficher) return null;

  const enVedette = tombola.lots.slice(0, 4);

  const cartes = (actif: string | null): ShowcaseCard[] => {
    const lot = tombola.lots.find((l) => l.id === actif) ?? tombola.lots[0];
    const IconeLot = icones[lot.id] ?? Gift;
    return [
      {
        id: "gros-lot",
        title: "Le gros lot",
        description: "Le premier prix qui donne des ailes.",
        icon: <Plane aria-hidden className="size-5 text-lab-blue" />,
        className: "bg-lab-lime/60",
        children: (
          <div className="flex items-end gap-3 rounded-xl border-[1.5px] border-ink bg-[#fffdf7] p-3">
            <div className="min-w-0 flex-1">
              <p className="text-lg leading-tight font-bold">
                {tombola.grosLot.nom}
              </p>
              <p className="mt-1 text-sm text-ink-soft">
                {tombola.grosLot.detail}
              </p>
            </div>
            <Affiche index={2} className="rotate-[2deg]" />
          </div>
        ),
      },
      {
        id: "lots",
        title: "De nombreux lots",
        description: "Choisissez un lot dans le schéma pour le découvrir.",
        icon: <Gift aria-hidden className="size-5 text-lab-blue" />,
        children: (
          <div className="space-y-3">
            <div
              aria-live="polite"
              className="flex items-end gap-3 rounded-xl border-[1.5px] border-ink bg-[#fffdf7] p-3"
            >
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 font-bold">
                  <IconeLot aria-hidden className="size-4 shrink-0" /> {lot.nom}
                </p>
                <p className="mt-1 text-sm text-ink-soft">{lot.detail}</p>
                {lot.valeur && (
                  <p className="etiquette mt-1.5 text-[0.65rem]">
                    Valeur : {lot.valeur}
                  </p>
                )}
              </div>
              <Affiche index={1} className="rotate-[-2deg]" />
            </div>
            <ul className="flex flex-wrap gap-1.5 text-xs font-semibold">
              {tombola.lots.map((l) => (
                <li
                  key={l.id}
                  className={cn(
                    "rounded-full border-[1.5px] border-ink px-2 py-0.5",
                    l.id === lot.id ? "bg-ink text-[#f7f2e6]" : "bg-[#fffdf7]",
                  )}
                >
                  {l.nom}
                </li>
              ))}
              <li className="rounded-full border-[1.5px] border-dashed border-ink px-2 py-0.5">
                + surprises
              </li>
            </ul>
          </div>
        ),
      },
      {
        id: "participer",
        title: "Comment participer",
        description:
          "Remplissez le formulaire en ligne ou scannez le QR code de l’affiche.",
        icon: <Ticket aria-hidden className="size-5 text-lab-blue" />,
        className: "bg-pole-violet",
        children: (
          <div className="rounded-xl border-[1.5px] border-ink bg-[#fffdf7] p-3">
            <div className="flex items-start gap-3">
              <ul className="min-w-0 flex-1 space-y-2 text-sm">
                <li className="flex items-start gap-2 font-bold">
                  <Ticket
                    aria-hidden
                    className="mt-0.5 size-4 shrink-0 text-lab-blue"
                  />{" "}
                  {tombola.prixTicket}
                </li>
                <li className="flex items-start gap-2">
                  <CalendarDays
                    aria-hidden
                    className="mt-0.5 size-4 shrink-0 text-lab-blue"
                  />
                  <span>
                    Jusqu’au <strong>{tombola.finParticipation}</strong>, tirage
                    le {tombola.tirage}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <MapPin
                    aria-hidden
                    className="mt-0.5 size-4 shrink-0 text-lab-blue"
                  />{" "}
                  {tombola.lieu}
                </li>
              </ul>
              <Affiche index={0} className="rotate-[2deg]" />
            </div>
            <BoutonParticiper className="mt-3 w-full justify-center !min-h-10 !py-2 text-sm" />
          </div>
        ),
      },
    ];
  };

  return (
    <div id="tombola" className="scroll-mt-20 border-y-[1.5px] border-ink">
      <div className="crm-hero-root">
        <CrmHero />
      </div>
      <div
        id="lots-tombola"
        className="relative scroll-mt-20 overflow-hidden border-t-[1.5px] border-ink bg-[#fffdf7] py-16 sm:py-20"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-60 [background-image:linear-gradient(rgb(37_99_235/0.08)_1px,transparent_1px),linear-gradient(90deg,rgb(37_99_235/0.08)_1px,transparent_1px)] [background-size:22px_22px]"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <RetainerSolutionShowcase
            headingId="titre-tombola"
            heading={
              <>
                Tous les <span className="surligne">lots à gagner</span>
              </>
            }
            subtitle="Choisissez un lot dans le schéma pour le découvrir."
            hubLabel="Tombola"
            hubSublabel={`Tirage le ${tombola.tirage}`}
            hubIcon={
              <Ticket aria-hidden className="size-6 shrink-0 text-lab-lime" />
            }
            nodes={enVedette.map((l, i) => {
              const Icone = icones[l.id] ?? Gift;
              return {
                id: l.id,
                label: l.nom,
                sublabel: l.valeur ? `Valeur : ${l.valeur}` : "À gagner",
                icon: <Icone aria-hidden className="size-5" />,
                className: fondsNoeuds[i],
              };
            })}
            cards={cartes}
          />
        </div>
      </div>
    </div>
  );
}
