"use client"

// Adapté pour Biotrace à partir de « RetainerSolutionShowcase » : un élément central relié
// par des lignes animées à 4 nœuds (2 à gauche, 2 à droite), puis à 3 cartes en dessous.
// Contenu entièrement passé en props (plus de logos de marques ni de données de démo),
// styles alignés sur la charte du site (encre, papier, ombres décalées), animations
// désactivées si l'utilisateur préfère réduire les mouvements.

import React, { useId, useState } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { cn } from "@/lib/utils"

export type ShowcaseNode = {
  id: string
  label: string
  /** Petite ligne sous le libellé. */
  sublabel?: string
  icon?: React.ReactNode
  /** Classe de fond du nœud (ex. « bg-pole-violet »). */
  className?: string
}

export type ShowcaseCard = {
  id: string
  title: string
  description?: string
  icon?: React.ReactNode
  /** Classe de fond de la carte. */
  className?: string
  children?: React.ReactNode
}

export interface RetainerSolutionShowcaseProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  eyebrow?: React.ReactNode
  heading?: React.ReactNode
  subtitle?: React.ReactNode
  hubLabel?: string
  hubSublabel?: string
  hubIcon?: React.ReactNode
  /** Exactement 4 nœuds : les deux premiers à gauche, les deux suivants à droite. */
  nodes: ShowcaseNode[]
  /** 3 cartes, ou une fonction qui reçoit le nœud actif (survolé ou sélectionné). */
  cards: ShowcaseCard[] | ((activeNodeId: string | null) => ShowcaseCard[])
  animateBeams?: boolean
  /** Nœud sélectionné (contrôlé). */
  activeNode?: string | null
  defaultActiveNode?: string | null
  onNodeSelect?: (id: string | null) => void
  headingId?: string
  /** Niveau du titre principal (h2 par défaut). */
  headingLevel?: "h1" | "h2"
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

// Tracés pour une largeur de 948 px : nœuds de 184 px de chaque côté, pastille centrale
// de 224 px (x 362 → 586), cartes en 3 colonnes à partir de y = 214.
const PATHS = {
  in: [
    "M 184 27 L 250 27 Q 264 27 264 41 L 264 68",
    "M 184 109 L 250 109 Q 264 109 264 95 L 264 68",
    "M 764 27 L 698 27 Q 684 27 684 41 L 684 68",
    "M 764 109 L 698 109 Q 684 109 684 95 L 684 68",
  ],
  inBeams: [
    "M 184 27 L 250 27 Q 264 27 264 41 L 264 68 L 362 68",
    "M 184 109 L 250 109 Q 264 109 264 95 L 264 68 L 362 68",
    "M 764 27 L 698 27 Q 684 27 684 41 L 684 68 L 586 68",
    "M 764 109 L 698 109 Q 684 109 684 95 L 684 68 L 586 68",
  ],
  junctionLeft: "M 264 68 L 362 68",
  junctionRight: "M 684 68 L 586 68",
  hubDown: "M 474 106 L 474 166",
  out: [
    "M 474 166 L 166 166 Q 152 166 152 180 L 152 214",
    "M 474 166 L 474 214",
    "M 474 166 L 782 166 Q 796 166 796 180 L 796 214",
  ],
  outBeams: [
    "M 474 106 L 474 166 L 166 166 Q 152 166 152 180 L 152 214",
    "M 474 106 L 474 214",
    "M 474 106 L 474 166 L 782 166 Q 796 166 796 180 L 796 214",
  ],
}

export const RetainerSolutionShowcase = React.forwardRef<HTMLElement, RetainerSolutionShowcaseProps>(
  function RetainerSolutionShowcase(
    {
      eyebrow,
      heading,
      subtitle,
      hubLabel = "Hub",
      hubSublabel,
      hubIcon,
      nodes,
      cards,
      animateBeams = true,
      activeNode: controlled,
      defaultActiveNode = null,
      onNodeSelect,
      headingId,
      headingLevel = "h2",
      className,
      ...rest
    },
    ref,
  ) {
    const uid = useId().replace(/:/g, "")
    const titleId = headingId ?? `${uid}-heading`
    const reduce = useReducedMotion()
    const animate = animateBeams && !reduce

    const [internal, setInternal] = useState<string | null>(defaultActiveNode)
    const [hoveredNode, setHoveredNode] = useState<string | null>(null)
    const [hoveredCard, setHoveredCard] = useState<string | null>(null)

    const selected = controlled !== undefined ? controlled : internal
    const highlight = hoveredNode ?? selected
    const cardList = typeof cards === "function" ? cards(highlight) : cards

    const select = (id: string) => {
      const next = selected === id ? null : id
      if (controlled === undefined) setInternal(next)
      onNodeSelect?.(next)
    }

    const ligne = (on: boolean) => ({
      className: cn("transition-colors duration-200", on ? "stroke-ink" : "stroke-ink/25"),
      strokeWidth: on ? 1.6 : 1.15,
    })
    const reveal = (delay: number, y = 16, x = 0) => ({
      initial: reduce ? false : { opacity: 0, y, x },
      whileInView: { opacity: 1, y: 0, x: 0 },
      viewport: { once: true, margin: "-60px" },
      transition: { duration: 0.5, delay, ease: EASE },
    })
    const trace = (delay: number) => ({
      initial: reduce ? false : { pathLength: 0, opacity: 0 },
      whileInView: { pathLength: 1, opacity: 1 },
      viewport: { once: true },
      transition: { duration: 0.55, delay, ease: EASE },
    })

    const ids = nodes.map((n) => n.id)
    const gaucheActif = highlight !== null && ids.slice(0, 2).includes(highlight)
    const droiteActif = highlight !== null && ids.slice(2, 4).includes(highlight)
    const Titre = headingLevel === "h1" ? motion.h1 : motion.h2

    // Fonction de rendu (et non composant) : évite de remonter les boutons à chaque survol.
    const noeud = (node: ShowcaseNode, index: number) => (
      <motion.div key={node.id} {...reveal(0.3 + (index % 2) * 0.08, 0, index < 2 ? -18 : 18)}>
        <button
          type="button"
          aria-pressed={selected === node.id}
          onClick={() => select(node.id)}
          onMouseEnter={() => setHoveredNode(node.id)}
          onMouseLeave={() => setHoveredNode(null)}
          onFocus={() => setHoveredNode(node.id)}
          onBlur={() => setHoveredNode(null)}
          className={cn(
            "flex min-h-[54px] w-full items-center gap-2.5 rounded-xl border-[1.5px] border-ink bg-[#fffdf7] px-3 py-2 text-left transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lab-blue",
            selected === node.id ? "shadow-[4px_4px_0_0_var(--ink)]" : "shadow-[2px_2px_0_0_var(--ink)]",
            node.className,
          )}
        >
          {node.icon && <span className="shrink-0">{node.icon}</span>}
          <span className="min-w-0">
            <span className="block leading-tight font-bold">{node.label}</span>
            {node.sublabel && <span className="etiquette block text-[0.65rem] text-ink-soft">{node.sublabel}</span>}
          </span>
        </button>
      </motion.div>
    )

    return (
      <section ref={ref} aria-labelledby={titleId} className={cn("relative w-full", className)} {...rest}>
        {/* En-tête */}
        <header className="mx-auto flex max-w-2xl flex-col items-center text-center">
          {eyebrow && <motion.div {...reveal(0, 10)}>{eyebrow}</motion.div>}
          {heading && (
            <Titre {...reveal(0.08)} id={titleId} className="titre-affiche mt-4 text-4xl sm:text-6xl">
              {heading}
            </Titre>
          )}
          {subtitle && (
            <motion.div {...reveal(0.18, 12)} className="mt-4 max-w-xl text-lg text-ink-soft">
              {subtitle}
            </motion.div>
          )}
        </header>

        {/* Schéma : 948 px de large sur grand écran pour que les tracés tombent juste */}
        <div className="relative mx-auto mt-10 w-full max-w-[948px] sm:mt-12">
          <svg
            aria-hidden="true"
            viewBox="0 0 948 214"
            fill="none"
            className="pointer-events-none absolute inset-x-0 top-0 hidden h-[214px] w-full lg:block"
          >
            {PATHS.in.map((d, i) => (
              <motion.path key={d} d={d} {...trace(0.36 + (i % 2) * 0.06)} {...ligne(highlight === ids[i])} />
            ))}
            <motion.path d={PATHS.junctionLeft} {...trace(0.5)} {...ligne(gaucheActif)} />
            <motion.path d={PATHS.junctionRight} {...trace(0.5)} {...ligne(droiteActif)} />
            <motion.path d={PATHS.hubDown} {...trace(0.52)} {...ligne(!!(hoveredCard || highlight))} />
            {PATHS.out.map((d, i) => (
              <motion.path key={d} d={d} {...trace(0.6 + i * 0.02)} {...ligne(hoveredCard === cardList[i]?.id)} />
            ))}

            {animate && (
              <>
                {PATHS.inBeams.map((d, i) => (
                  <motion.path
                    key={`b-${d}`}
                    d={d}
                    stroke="var(--lab-blue)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    initial={{ pathLength: 0.16, pathOffset: 0, opacity: 0 }}
                    animate={{ pathOffset: [0, 1], opacity: [0, 0.9, 0.9, 0] }}
                    transition={{
                      duration: 2.8,
                      delay: 1.1 + i * 0.45,
                      repeat: Infinity,
                      repeatDelay: 1.4,
                      ease: "easeInOut",
                    }}
                  />
                ))}
                {PATHS.outBeams.map((d, i) => (
                  <motion.path
                    key={`o-${d}`}
                    d={d}
                    stroke="var(--lab-green)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    initial={{ pathLength: i === 1 ? 0.24 : 0.14, pathOffset: 0, opacity: 0 }}
                    animate={{ pathOffset: [0, 1], opacity: [0, 0.85, 0.85, 0] }}
                    transition={{
                      duration: i === 1 ? 1.8 : 2.4,
                      delay: 2.9 + i * 0.2,
                      repeat: Infinity,
                      repeatDelay: i === 1 ? 2.4 : 1.8,
                      ease: "easeInOut",
                    }}
                  />
                ))}
              </>
            )}

            {[
              [264, 68],
              [684, 68],
              [474, 166],
            ].map(([cx, cy]) => (
              <motion.circle
                key={`${cx}-${cy}`}
                cx={cx}
                cy={cy}
                r="3.5"
                initial={reduce ? false : { opacity: 0, scale: 0 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: 0.6, ease: EASE }}
                className="fill-[#fffdf7] stroke-ink"
                strokeWidth="1.4"
              />
            ))}
          </svg>

          {/* Rangée du haut : 2 nœuds, le centre, 2 nœuds */}
          <div className="relative z-10 grid grid-cols-1 items-center gap-4 lg:h-[136px] lg:grid-cols-[184px_1fr_184px] lg:gap-0">
            <div className="order-2 grid grid-cols-2 gap-3 lg:order-none lg:flex lg:h-full lg:flex-col lg:justify-between lg:gap-0">
              {nodes.slice(0, 2).map((n, i) => noeud(n, i))}
            </div>

            <div className="order-1 flex items-center justify-center lg:order-none">
              <motion.div
                initial={reduce ? false : { opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.24, ease: EASE }}
              >
                <motion.div
                  animate={highlight && !reduce ? { scale: 1.03 } : { scale: 1 }}
                  transition={{ duration: 0.22, ease: EASE }}
                  className="rounded-full border-[1.5px] border-ink bg-[#fffdf7] p-1.5 shadow-[4px_4px_0_0_var(--ink)]"
                >
                  <div className="flex w-[224px] max-w-full items-center justify-center gap-3 rounded-full bg-ink px-6 py-3 text-[#f7f2e6]">
                    {hubIcon}
                    <span className="leading-none">
                      <span className="titre-affiche block text-2xl !text-[#f7f2e6]">{hubLabel}</span>
                      {hubSublabel && (
                        <span className="etiquette mt-1 block text-[0.62rem] text-lab-lime">{hubSublabel}</span>
                      )}
                    </span>
                  </div>
                </motion.div>
              </motion.div>
            </div>

            <div className="order-3 grid grid-cols-2 gap-3 lg:order-none lg:flex lg:h-full lg:flex-col lg:justify-between lg:gap-0">
              {nodes.slice(2, 4).map((n, i) => noeud(n, i + 2))}
            </div>
          </div>

          {/* Les 3 cartes */}
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3 lg:mt-[78px]">
            {cardList.slice(0, 3).map((card, i) => (
              <motion.article
                key={card.id}
                {...reveal(0.5 + i * 0.1, 26)}
                onMouseEnter={() => setHoveredCard(card.id)}
                onMouseLeave={() => setHoveredCard(null)}
                className={cn(
                  "relative flex flex-col md:min-h-[340px] overflow-hidden rounded-[1.25rem] border-[1.5px] border-ink bg-[#fffdf7] shadow-[3px_3px_0_0_var(--ink)] transition-shadow duration-300 hover:shadow-[5px_5px_0_0_var(--ink)]",
                  card.className,
                )}
              >
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 opacity-50 [background-image:linear-gradient(rgb(22_22_22/0.06)_1px,transparent_1px),linear-gradient(90deg,rgb(22_22_22/0.06)_1px,transparent_1px)] [background-size:6px_6px] [mask-image:linear-gradient(to_bottom,transparent,black)]"
                />
                <div className="relative px-5 pt-5">
                  <div className="flex items-center gap-2">
                    {card.icon}
                    <h3 className="text-lg font-bold">{card.title}</h3>
                  </div>
                  {card.description && <p className="mt-1.5 text-sm text-ink-soft">{card.description}</p>}
                </div>
                <div className="relative mt-auto p-5">{card.children}</div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
    )
  },
)

RetainerSolutionShowcase.displayName = "RetainerSolutionShowcase"

export default RetainerSolutionShowcase
