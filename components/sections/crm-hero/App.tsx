// Section « CRM hero » (21st.dev), adaptée à la tombola Biotrace : même mise en page,
// mêmes couleurs et polices. Les textes parlent de la tombola, et l'illustration
// ordinateur + téléphone est remplacée par les images du gros lot et des lots.
// La fenêtre d'inscription d'origine est retirée : « Je participe » ouvre le formulaire.

import Image from "next/image"
import { tombola } from "@/content/tombola"

const avantages = [
  `${tombola.prixTicket}, à prendre en ligne en deux minutes`,
  "Gros lot : un tour d’avion au départ de Cuers, dans le Var",
  "Concert de L2B, maillot du MHSC, match du MHR et bien d’autres lots",
  `Participation jusqu’au ${tombola.finParticipation}`,
  `Tirage au sort le ${tombola.tirage}, à la Faculté des Sciences`,
]

function Check() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m4 12 5 5L21 4" />
    </svg>
  )
}

/** Illustration : la photo de l'avion à la place de l'ordinateur, l'affiche des lots à la place du téléphone. */
function IllustrationLots() {
  return (
    <div className="hero-art" role="img" aria-label="Le gros lot de la tombola : un tour d’avion pour une personne, avec l’affiche des autres lots.">
      <div className="art-card art-report">
        <p className="art-label">
          <span className="art-dot">€</span>Le gros lot
        </p>
        <p className="art-big">≈ 200 €</p>
        <div className="art-bars" aria-hidden="true">
          <span style={{ height: "62%" }} />
          <span style={{ height: "48%" }} />
          <span style={{ height: "74%" }} />
          <span style={{ height: "90%" }} />
        </div>
      </div>

      <div className="art-screen">
        <div className="art-screen-bar">
          <span className="art-screen-title">Tombola Biotrace</span>
          <span className="art-screen-pill">Gros lot</span>
        </div>
        <div className="art-photo">
          <Image src="/images/tombola/avion.jpg" alt="" fill sizes="(max-width: 712px) 80vw, 520px" className="art-img" />
        </div>
        <p className="art-screen-caption">{tombola.grosLot.nom}</p>
      </div>

      <div className="art-phone">
        <div className="art-phone-inner">
          <Image src="/images/tombola/tombola-lots.jpg" alt="" fill sizes="(max-width: 712px) 30vw, 180px" className="art-img art-img-top" />
        </div>
      </div>

      <div className="art-card art-note">
        <p className="art-label">
          <span className="art-spark" aria-hidden="true">✦</span>Au départ de Cuers (Var)
        </p>
        <p className="art-small">Tirage au sort le {tombola.tirage}</p>
        <span className="art-line" />
        <span className="art-line art-line-short" />
      </div>
    </div>
  )
}

export default function CrmHero() {
  return (
    <section id="crm-hero" aria-labelledby="titre-crm-tombola">
      <div className="hero-grid">
        <div className="hero-copy">
          <h2 id="titre-crm-tombola">La tombola Biotrace des fêtes est ouverte !</h2>
          <div className="description">
            <p>
              Pour les fêtes de fin d’année, Biotrace organise une grande tombola pour financer ses projets. Prenez vos
              tickets en ligne et tentez de gagner un tour d’avion et de nombreux autres lots.
            </p>
            <ul>
              {avantages.map((t) => (
                <li key={t}>
                  <Check />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="actions">
            <div className="buttons">
              <a className="button primary" href={tombola.lienParticipation} target="_blank" rel="noopener noreferrer">
                Je participe
                <span className="sr-only"> à la tombola (formulaire, nouvel onglet)</span>
              </a>
              <a className="button secondary" href="#lots-tombola">
                Voir tous les lots
              </a>
            </div>
            <p className="fine-print">
              Objectif : {tombola.objectif.charAt(0).toLowerCase() + tombola.objectif.slice(1)}. {tombola.lieu}.
            </p>
          </div>
        </div>
        <IllustrationLots />
      </div>
    </section>
  )
}
