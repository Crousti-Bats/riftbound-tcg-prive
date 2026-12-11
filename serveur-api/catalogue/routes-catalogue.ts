/** Routes /api/catalogue : sets et cartes. Réservées aux joueurs connectés (site privé). */
import { Hono } from "hono";
import { z } from "zod";
import { exigerConnexion } from "../authentification/sessions";
import type { ContexteApi } from "../types-application";
import { correspondAuType, TRIS, trierParRarete } from "./classification-cartes";
import { sansAccents } from "./recherche-texte";
import { obtenirCatalogue } from "./source-cartes";
import { RARETES, VARIANTES } from "./types-catalogue";

export const routesCatalogue = new Hono<ContexteApi>();

routesCatalogue.use("*", exigerConnexion);

// Si la source des cartes est injoignable (et rien en cache), on le dit clairement au lieu d'une erreur 500.
routesCatalogue.onError((err, c) => {
  console.error("catalogue indisponible", err);
  return c.json({ erreur: "catalogue_indisponible" }, 503);
});

const CARTES_PAR_PAGE = 60;

const schemaRecherche = z.object({
  set: z.string().regex(/^[a-z]{2,5}$/).optional(),
  rarete: z.enum(RARETES).optional(),
  variante: z.enum(VARIANTES).optional(),
  /** Type de carte tel que dans la source : Unit, Spell, Gear, Legend, Battlefield, Rune, Token. */
  type: z.string().regex(/^[A-Za-z]{2,20}$/).optional(),
  recherche: z.string().trim().max(50).optional(),
  tri: z.enum(TRIS).optional(),
  /** Seulement les cartes que j'ai (au moins un exemplaire, normal ou foil), ou seulement celles qui me manquent. */
  possession: z.enum(["possedees", "manquantes"]).optional(),
  page: z.coerce.number().int().min(1).max(1000).default(1),
});

routesCatalogue.get("/sets", async (c) => {
  const catalogue = await obtenirCatalogue();
  return c.json({ sets: catalogue.sets, miseAJourSource: catalogue.miseAJourSource, nbCartes: catalogue.cartes.length });
});

routesCatalogue.get("/cartes", async (c) => {
  const filtres = schemaRecherche.safeParse(c.req.query());
  if (!filtres.success) return c.json({ erreur: "donnees_invalides" }, 400);
  const { set, rarete, variante, type, recherche, tri, possession, page } = filtres.data;

  const catalogue = await obtenirCatalogue();
  // Mes exemplaires par carte (normaux et foils ensemble) : badge ×n et filtre de possession.
  const quantites = new Map<string, number>();
  const compte = c.get("compte");
  if (compte) {
    const { results } = await c.env.BASE_DE_DONNEES.prepare(
      "SELECT card_code, SUM(quantite) AS quantite FROM collection WHERE compte_id = ? AND quantite > 0 GROUP BY card_code",
    )
      .bind(compte.id)
      .all<{ card_code: string; quantite: number }>();
    for (const r of results) quantites.set(r.card_code, r.quantite);
  }
  const mots = recherche ? sansAccents(recherche).split(/\s+/).filter(Boolean) : [];
  const filtrees = catalogue.cartes.filter((carte) => {
    if (possession === "manquantes" && quantites.has(carte.code)) return false;
    if (possession === "possedees" && !quantites.has(carte.code)) return false;
    if (set && carte.set !== set) return false;
    if (rarete && carte.rarete !== rarete) return false;
    if (variante && carte.variante !== variante) return false;
    if (type && !correspondAuType(carte, type)) return false;
    if (mots.length) {
      const texte = sansAccents(`${carte.nom} ${carte.sousTitre ?? ""} ${carte.type} ${carte.domaines.join(" ")} ${carte.numero}`);
      if (!mots.every((m) => texte.includes(m))) return false;
    }
    return true;
  });
  const resultat = trierParRarete(filtrees, tri);

  const debut = (page - 1) * CARTES_PAR_PAGE;
  return c.json({
    cartes: resultat.slice(debut, debut + CARTES_PAR_PAGE).map((carte) => ({ ...carte, possedees: quantites.get(carte.code) ?? 0 })),
    total: resultat.length,
    page,
    parPage: CARTES_PAR_PAGE,
  });
});

/** Plusieurs cartes d'un coup (table de jeu : les cartes qui apparaissent sur la table). 100 codes au plus. */
routesCatalogue.get("/lot", async (c) => {
  const codes = z
    .string()
    .regex(/^[a-z0-9-]{3,40}(,[a-z0-9-]{3,40}){0,99}$/)
    .safeParse(c.req.query("codes"));
  if (!codes.success) return c.json({ erreur: "donnees_invalides" }, 400);
  const voulus = new Set(codes.data.split(","));
  const cartes = (await obtenirCatalogue()).cartes.filter((carte) => voulus.has(carte.code));
  return c.json({ cartes });
});

routesCatalogue.get("/cartes/:code", async (c) => {
  const code = c.req.param("code");
  if (!/^[a-z0-9-]{3,40}$/.test(code)) return c.json({ erreur: "introuvable" }, 404);
  const carte = (await obtenirCatalogue()).cartes.find((x) => x.code === code);
  if (!carte) return c.json({ erreur: "introuvable" }, 404);
  return c.json({ carte });
});
