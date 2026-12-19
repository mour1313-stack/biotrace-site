"use client";

import Image from "next/image";
import { ArrowDown, CalendarDays, Cookie, ExternalLink, MapPin, Ticket } from "lucide-react";
import { tombola } from "@/content/tombola";
import { ImageZoom } from "@/components/site/lightbox";
import { ShuffleHero, type ShuffleTile } from "@/components/ui/shuffle-grid";
import {
  AdmitOneTicketResponsive,
  TICKET_LAYOUT,
} from "@/components/ui/admit-one-ticket";

/** Couleurs du ticket : le vert fluo et le bleu de l'affiche de la tombola. */
const TEXTURE_TICKET = {
  colorBack: "#b8ec4a",
  colorFront: "#e4ffa6",
  shape: "warp",
  type: "random",
  size: 0.6,
  scale: 1,
  rotation: 0,
  offsetX: 0,
  offsetY: 0,
  speed: 0.35,
};
const MISE_EN_PAGE_TICKET = { ...TICKET_LAYOUT, inkColor: "#1b3cc4" };

const CASES: ShuffleTile[] = [
  { id: "gros-lot", label: "Gros lot : tour d’avion", src: tombola.grosLot.photo },
  ...tombola.lots
    .filter((l) => l.photo)
    .map((l) => ({ id: l.id, label: l.nom, src: l.photo, contain: l.logo })),
  {
    id: "cookiz",
    label: "Cookies Cookiz",
    className: "bg-pole-jaune",
    content: (
      <div className="flex h-full flex-col items-center justify-center gap-1 p-2 text-center">
        <Cookie aria-hidden className="size-8 sm:size-10" />
        <span className="text-xs font-bold sm:text-sm">Cookies Cookiz</span>
      </div>
    ),
  },
  {
    id: "ticket",
    label: tombola.prixTicket,
    className: "bg-lab-lime",
    content: (
      <div className="flex h-full flex-col items-center justify-center gap-1 p-2 text-center">
        <Ticket aria-hidden className="size-8 text-lab-blue sm:size-10" />
        <span className="text-xs font-bold text-lab-blue sm:text-sm">{tombola.prixTicket}</span>
      </div>
    ),
  },
];

/** Talon du ticket : le QR code du formulaire et le prix. */
function TalonQr() {
  return (
    <a
      href={tombola.lienParticipation}
      target="_blank"
      rel="noopener noreferrer"
      className="flex h-full w-full flex-col items-center justify-center gap-[5%] px-[12%] normal-case"
    >
      <span className="block w-full rounded-[8%] border-[1.5px] border-lab-blue bg-white p-[6%]">
        <Image
          src="/images/tombola/qr-tombola.svg"
          alt="QR code pour participer à la tombola"
          width={200}
          height={200}
          unoptimized
          className="h-auto w-full"
        />
      </span>
      <span className="text-center text-[clamp(1.1rem,5vw,2.6rem)] font-bold leading-none text-lab-blue">
        2 €
      </span>
      <span className="text-center text-[clamp(0.5rem,1.6vw,0.8rem)] font-semibold uppercase tracking-wide text-ink">
        Scanne-moi
      </span>
      <span className="sr-only">(ouvre le formulaire de participation dans un nouvel onglet)</span>
    </a>
  );
}

/** Nouveauté des fêtes : la tombola Biotrace, juste sous l'ouverture de la page d'accueil. */
export function EncartTombola() {
  if (!tombola.afficher) return null;

  return (
    <section
      id="tombola"
      aria-labelledby="titre-tombola"
      className="relative scroll-mt-20 overflow-hidden border-y-[1.5px] border-ink bg-[#fffdf7] py-16 sm:py-20"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-60 [background-image:linear-gradient(rgb(37_99_235/0.08)_1px,transparent_1px),linear-gradient(90deg,rgb(37_99_235/0.08)_1px,transparent_1px)] [background-size:22px_22px]"
      />

      <div className="relative">
        <ShuffleHero
          titleId="titre-tombola"
          eyebrow="Nouveau pour les fêtes"
          title={
            <>
              La tombola <span className="surligne">Biotrace</span> est ouverte !
            </>
          }
          description={
            <>
              <p>
                Pour financer ses projets, Biotrace organise une grande tombola. Gros lot :{" "}
                <strong>un tour d’avion au départ de Cuers (Var)</strong>, et de nombreux autres
                lots : concert de L2B, maillot du MHSC, match du MHR, cinéma, Planet Ocean…
              </p>
              <ul className="mt-4 space-y-1.5 text-base">
                <li className="flex items-start gap-2">
                  <Ticket aria-hidden className="mt-1 size-4 shrink-0 text-lab-blue" />
                  <span>
                    <strong>{tombola.prixTicket}</strong>, à prendre en ligne
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CalendarDays aria-hidden className="mt-1 size-4 shrink-0 text-lab-blue" />
                  <span>
                    Participation jusqu’au <strong>{tombola.finParticipation}</strong>, tirage au
                    sort le <strong>{tombola.tirage}</strong>
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <MapPin aria-hidden className="mt-1 size-4 shrink-0 text-lab-blue" />
                  <span>{tombola.lieu}</span>
                </li>
              </ul>
            </>
          }
          actions={
            <div className="flex flex-wrap gap-3">
              <a
                href={tombola.lienParticipation}
                target="_blank"
                rel="noopener noreferrer"
                className="bouton bouton-noir"
              >
                Je participe <ExternalLink aria-hidden className="size-4" />
                <span className="sr-only">(formulaire, nouvel onglet)</span>
              </a>
              <a href="#affiches-tombola" className="bouton bouton-clair">
                Voir les affiches <ArrowDown aria-hidden className="size-4" />
              </a>
            </div>
          }
          tiles={CASES}
        />

        <div className="mx-auto mt-16 flex max-w-6xl flex-col items-center gap-4 px-5 text-center md:px-8">
          <h3 className="titre-affiche text-3xl md:text-4xl">
            Ton ticket : <span className="surligne">2 €</span>
          </h3>
          <p className="max-w-xl text-ink/75">
            Scanne le QR code avec ton téléphone, ou clique dessus, pour prendre ton ticket.
          </p>
          <AdmitOneTicketResponsive
            maxWidth={680}
            className="mx-auto mt-2 drop-shadow-[4px_5px_0_var(--ink)]"
            presenter="Biotrace présente"
            event="La tombola des fêtes"
            lines={["TENTE", "TA CHANCE !"]}
            venue="Faculté des Sciences"
            dates={`Tirage le ${tombola.tirage}`}
            stub={<TalonQr />}
            texture={TEXTURE_TICKET}
            layout={MISE_EN_PAGE_TICKET}
          />
        </div>

        <div id="affiches-tombola" className="mx-auto mt-16 max-w-6xl scroll-mt-24 px-5 md:px-8">
          <h3 className="titre-affiche text-center text-3xl md:text-4xl">
            Les <span className="surligne">3 affiches</span>
          </h3>
          <p className="mt-3 text-center text-ink/75">Clique sur une affiche pour l’agrandir.</p>
          <ul className="mt-8 grid gap-6 sm:grid-cols-3">
            {tombola.affiches.map((a) => (
              <li key={a.src}>
                <ImageZoom
                  src={a.src}
                  alt={a.alt}
                  legende={a.legende}
                  width={1052}
                  height={1318}
                  sizes="(min-width: 640px) 33vw, 100vw"
                  className="block w-full overflow-hidden rounded-xl border-[1.5px] border-ink bg-[#fffdf7] shadow-[4px_4px_0_0_var(--ink)]"
                  imageClassName="h-auto w-full"
                />
                <p className="etiquette mt-3 text-center">
                  {a.legende.replace("Tombola Biotrace — ", "")}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
