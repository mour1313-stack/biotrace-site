import { CalendarDays, ExternalLink, Gift, MapPin, Plane, Ticket } from "lucide-react"
import { tombola } from "@/content/tombola"
import { ImageZoom } from "@/components/site/lightbox"
import { Reveal } from "@/components/site/motion-provider"

const inclinaisons = ["rotate-[-3deg]", "rotate-[2deg]", "rotate-[-1deg]"]

/** Nouveauté des fêtes : la tombola Biotrace, juste sous l'ouverture de la page d'accueil. */
export function EncartTombola() {
  if (!tombola.afficher) return null
  return (
    <section
      id="tombola"
      aria-labelledby="titre-tombola"
      className="relative overflow-hidden border-y-[1.5px] border-ink bg-[#fffdf7] py-16 sm:py-20"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-60 [background-image:linear-gradient(rgb(37_99_235/0.08)_1px,transparent_1px),linear-gradient(90deg,rgb(37_99_235/0.08)_1px,transparent_1px)] [background-size:22px_22px]"
      />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1.1fr_1fr]">
        <Reveal>
          <p className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border-[1.5px] border-ink bg-lab-lime px-3 py-1 text-sm font-bold tracking-wide uppercase">
              Nouveau
            </span>
            <span className="etiquette text-lab-blue">Spécial fêtes de fin d’année</span>
          </p>
          <h2 id="titre-tombola" className="titre-affiche mt-4 text-5xl sm:text-6xl">
            La <span className="surligne">{tombola.titre}</span> est ouverte !
          </h2>
          <p className="mt-4 max-w-xl text-lg text-ink-soft">
            Pour les fêtes, tentez votre chance et aidez-nous à{" "}
            <strong className="text-ink">{tombola.objectif.charAt(0).toLowerCase() + tombola.objectif.slice(1)}</strong>. De nombreux lots à gagner, dont
            un gros lot qui donne des ailes.
          </p>

          <div className="mt-6 flex items-start gap-4 rounded-2xl border-[1.5px] border-ink bg-lab-lime/70 p-4 shadow-[4px_4px_0_0_var(--ink)]">
            <Plane aria-hidden className="mt-1 size-7 shrink-0 text-lab-blue" />
            <p>
              <span className="etiquette block">Le gros lot</span>
              <span className="text-xl font-bold">{tombola.grosLot.nom}</span>
              <span className="block text-sm text-ink-soft">{tombola.grosLot.detail}</span>
            </p>
          </div>

          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            <li className="flex items-start gap-3 rounded-2xl border-[1.5px] border-ink bg-[#fffdf7] p-4">
              <Ticket aria-hidden className="mt-0.5 size-5 shrink-0 text-lab-blue" />
              <span className="font-semibold">{tombola.prixTicket}</span>
            </li>
            <li className="flex items-start gap-3 rounded-2xl border-[1.5px] border-ink bg-[#fffdf7] p-4">
              <CalendarDays aria-hidden className="mt-0.5 size-5 shrink-0 text-lab-blue" />
              <span className="font-semibold">
                Jusqu’au {tombola.finParticipation}
                <span className="block text-sm font-normal text-ink-soft">Tirage au sort le {tombola.tirage}</span>
              </span>
            </li>
            <li className="flex items-start gap-3 rounded-2xl border-[1.5px] border-ink bg-[#fffdf7] p-4 sm:col-span-2">
              <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-lab-blue" />
              <span className="font-semibold">{tombola.lieu}</span>
            </li>
          </ul>

          <details className="group mt-6 rounded-2xl border-[1.5px] border-ink bg-[#fffdf7] p-4">
            <summary className="flex cursor-pointer list-none items-center gap-3 font-semibold">
              <Gift aria-hidden className="size-5 shrink-0 text-lab-blue" />
              Voir les autres lots
              <span aria-hidden className="ml-auto transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <ul className="mt-3 list-disc space-y-1 pl-9 text-ink-soft">
              {tombola.lots.map((l) => (
                <li key={l}>{l}</li>
              ))}
              <li>… et d’autres surprises à venir !</li>
            </ul>
          </details>

          <a
            href={tombola.lienParticipation}
            target="_blank"
            rel="noopener noreferrer"
            className="bouton bouton-noir mt-8 text-lg"
          >
            Je participe à la tombola <ExternalLink aria-hidden className="size-4" />
            <span className="sr-only">(formulaire, nouvel onglet)</span>
          </a>
        </Reveal>

        <Reveal className="grid grid-cols-3 gap-3 sm:gap-5 lg:grid-cols-2">
          {tombola.affiches.map((a, i) => (
            <ImageZoom
              key={a.src}
              src={a.src}
              alt={a.alt}
              legende={a.legende}
              width={1052}
              height={1318}
              sizes="(min-width: 1024px) 260px, 31vw"
              className={`rounded-xl border-[1.5px] border-ink bg-[#fffdf7] shadow-[4px_4px_0_0_var(--ink)] ${inclinaisons[i % 3]} ${i === 0 ? "lg:col-span-2 lg:mx-auto lg:w-2/3" : ""}`}
              imageClassName="h-auto w-full"
              label="Agrandir"
            />
          ))}
        </Reveal>
      </div>
    </section>
  )
}
