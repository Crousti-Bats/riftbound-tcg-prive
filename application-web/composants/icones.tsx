/**
 * Icônes dessinées du site (même trait que la barre de navigation), à la place des emojis :
 * leur rendu ne dépend plus du système ni du téléphone.
 */
import type { ReactNode } from "react";

const trait = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const TRACES = {
  eclat: (
    <>
      <path d="M7 4h10l4 5-9 11L3 9z" />
      <path d="M3 9h18M9.5 9 12 20l2.5-11L12 4z" />
    </>
  ),
  foil: (
    <>
      <path d="M11 3.5l1.7 4.8 4.8 1.7-4.8 1.7L11 16.5l-1.7-4.8L4.5 10l4.8-1.7z" />
      <path d="M18.5 14v5M16 16.5h5" />
    </>
  ),
  coeur: <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.1a4.3 4.3 0 0 1 7.5 2.7C19.5 15.4 12 20 12 20z" />,
  recycler: (
    <>
      <path d="M19.5 11A7.5 7.5 0 0 0 6.2 6.3L4 8.5" />
      <path d="M4 4.5v4h4" />
      <path d="M4.5 13a7.5 7.5 0 0 0 13.3 4.7l2.2-2.2" />
      <path d="M20 19.5v-4h-4" />
    </>
  ),
  marteau: (
    <>
      <path d="m13.5 4.5 6 6-2.5 2.5-6-6z" />
      <path d="M12.3 8.2 4 16.5 7.5 20l8.3-8.3" />
    </>
  ),
  cadeau: (
    <>
      <path d="M4.5 11h15v9h-15zM3.5 7.5h17V11h-17zM12 7.5V20" />
      <path d="M12 7.5C10.5 4 7 4 7 6s3 1.5 5 1.5zm0 0c1.5-3.5 5-3.5 5-1.5s-3 1.5-5 1.5z" />
    </>
  ),
  annonce: (
    <>
      <path d="M4 10v4h3l8 4.5v-13L7 10z" />
      <path d="M18.5 9.5a3.5 3.5 0 0 1 0 5" />
    </>
  ),
  croix: <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />,
  trophee: (
    <>
      <path d="M8 4h8v5.5a4 4 0 0 1-8 0z" />
      <path d="M8 6H5a3 3 0 0 0 3 4.5M16 6h3a3 3 0 0 1-3 4.5M12 13.5V17M8.5 20h7M10 17h4" />
    </>
  ),
  cible: (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="4" />
      <path d="M12 12h.01" />
    </>
  ),
  joueurs: (
    <>
      <circle cx="9" cy="8.5" r="3" />
      <path d="M3.5 19a5.5 5.5 0 0 1 11 0M15.5 5.6a3 3 0 0 1 0 5.8M17 14a5.5 5.5 0 0 1 3.5 5" />
    </>
  ),
  loupe: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </>
  ),
  horloge: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  alerte: <path d="M12 4 2.5 20h19zM12 10v4M12 17h.01" />,
  grille: <path d="M5 5h6v6H5zM13 5h6v6h-6zM5 13h6v6H5zM13 13h6v6h-6z" />,
  sourire: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M9 10h.01M15 10h.01M8.8 14.2a4 4 0 0 0 6.4 0" />
    </>
  ),
  parchemin: <path d="M7 4h10v16H7zM10 8.5h4M10 12h4M10 15.5h2.5" />,
  image: (
    <>
      <path d="M4 5h16v14H4z" />
      <path d="m4 16 5-5 4 4 2-2 5 5M15 9h.01" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type NomIcone = keyof typeof TRACES;

/** Icône décorative par défaut ; avec `titre`, elle est annoncée aux lecteurs d'écran. */
export function Icone({ nom, plein, titre, className }: { nom: NomIcone; plein?: boolean; titre?: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className ? `icone ${className}` : "icone"}
      {...trait}
      fill={plein ? "currentColor" : "none"}
      role={titre ? "img" : undefined}
      aria-label={titre}
      aria-hidden={titre ? undefined : true}
    >
      {TRACES[nom]}
    </svg>
  );
}

/** Montant d'éclats : le nombre suivi de l'icône d'éclat (lu « n éclats » par les lecteurs d'écran). */
export function Eclats({ valeur }: { valeur: number }) {
  return (
    <span className="montant-eclats">
      {valeur.toLocaleString("fr-FR")}
      <Icone nom="eclat" titre={valeur > 1 ? "éclats" : "éclat"} />
    </span>
  );
}
