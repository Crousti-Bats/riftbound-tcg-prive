/** Catalogue de toutes les cartes : filtres par set, rareté, variante, possession et recherche ; fiche détaillée.
 *  Chaque carte montre combien j'en ai (badge ×n) ; celles qui me manquent sont ternies. */
import { ImageCarte } from "../composants/image-carte";
import { useEffect, useState } from "react";
import { FicheCarte } from "../composants/fiche-carte";
import { FiltresCartes } from "../composants/filtres-cartes";
import { Pagination } from "../composants/pagination";
import { appelerApi } from "../outils/appels-api";
import { type Carte, classeRarete, libelleRarete, type SetInfo } from "../outils/libelles-cartes";

/** Carte du catalogue avec mon nombre d'exemplaires (normaux et foils ensemble). */
type CarteCatalogue = Carte & { possedees: number };

interface ReponseCartes {
  cartes: CarteCatalogue[];
  total: number;
  page: number;
  parPage: number;
}

export function PageCatalogue() {
  const [sets, setSets] = useState<SetInfo[]>([]);
  const [filtreSet, setFiltreSet] = useState("");
  const [rarete, setRarete] = useState("");
  const [variante, setVariante] = useState("");
  const [tri, setTri] = useState("rarete-desc");
  const [typeCarte, setTypeCarte] = useState("");
  const [possession, setPossession] = useState("");
  const [recherche, setRecherche] = useState("");
  const [rechercheAppliquee, setRechercheAppliquee] = useState("");
  const [page, setPage] = useState(1);
  const [resultat, setResultat] = useState<ReponseCartes | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [selection, setSelection] = useState<Carte | null>(null);

  useEffect(() => {
    appelerApi<{ sets: SetInfo[] }>("GET", "/catalogue/sets").then(
      (r) => setSets(r.sets),
      (e: Error) => setErreur(e.message),
    );
  }, []);

  // La recherche texte s'applique 300 ms après la dernière frappe.
  useEffect(() => {
    const minuteur = setTimeout(() => {
      setRechercheAppliquee(recherche.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(minuteur);
  }, [recherche]);

  useEffect(() => {
    const parametres = new URLSearchParams({ page: String(page) });
    if (filtreSet) parametres.set("set", filtreSet);
    if (rarete) parametres.set("rarete", rarete);
    if (variante) parametres.set("variante", variante);
    if (tri) parametres.set("tri", tri);
    if (typeCarte) parametres.set("type", typeCarte);
    if (possession) parametres.set("possession", possession);
    if (rechercheAppliquee) parametres.set("recherche", rechercheAppliquee);
    let actif = true; // une réponse arrivée après un changement de page ou de filtre est ignorée
    appelerApi<ReponseCartes>("GET", `/catalogue/cartes?${parametres.toString()}`).then(
      (r) => {
        if (!actif) return;
        setResultat(r);
        setErreur(null);
      },
      (e: Error) => {
        if (actif) setErreur(e.message);
      },
    );
    return () => {
      actif = false;
    };
  }, [filtreSet, rarete, variante, tri, typeCarte, possession, rechercheAppliquee, page]);

  const nbPages = resultat ? Math.max(1, Math.ceil(resultat.total / resultat.parPage)) : 1;
  const changerFiltre = (maj: () => void) => {
    maj();
    setPage(1);
  };

  return (
    <main className="conteneur">
      <header className="entete">
        <h1>Catalogue</h1>
      </header>

      <FiltresCartes
        sets={sets}
        recherche={recherche}
        surRecherche={setRecherche}
        set={filtreSet}
        surSet={(v) => changerFiltre(() => setFiltreSet(v))}
        type={typeCarte}
        surType={(v) => changerFiltre(() => setTypeCarte(v))}
        rarete={rarete}
        surRarete={(v) => changerFiltre(() => setRarete(v))}
        variante={variante}
        surVariante={(v) => changerFiltre(() => setVariante(v))}
        tri={tri}
        surTri={(v) => changerFiltre(() => setTri(v))}
        actifsEnPlus={possession ? 1 : 0}
      >
        <label>
          Mes cartes
          <select value={possession} onChange={(e) => changerFiltre(() => setPossession(e.target.value))}>
            <option value="">Toutes</option>
            <option value="possedees">Celles que j'ai</option>
            <option value="manquantes">Celles qui me manquent</option>
          </select>
        </label>
      </FiltresCartes>

      {erreur && <p className="message-erreur">{erreur}</p>}
      {!resultat && !erreur && <p className="aide">Chargement du catalogue…</p>}
      {resultat && (
        <div className="barre-resultats">
          <p className="aide">
            {resultat.total} carte(s){nbPages > 1 ? ` · ${resultat.parPage} par page` : ""}
          </p>
          {nbPages > 1 && <Pagination page={page} nbPages={nbPages} allerA={setPage} />}
        </div>
      )}

      <section className="grille-cartes">
        {resultat?.cartes.map((carte) => (
          <button
            key={carte.code}
            className={`vignette-carte ${classeRarete(carte)} ${carte.possedees > 0 ? "" : "non-possedee"}`}
            onClick={() => setSelection(carte)}
            title={carte.possedees > 0 ? carte.nom : `${carte.nom} (pas encore dans ta collection)`}
          >
            <span className="cadre-carte">
              {/* Les Battlefields (paysage) sont tournés d'un quart de tour pour rester alignés, sans déformation. */}
              <ImageCarte
                className={carte.orientation === "paysage" ? "image-paysage" : undefined}
                image={carte.image}
                largeur={300}
                alt={carte.nom}
                paresseuse
              />
              {carte.possedees > 0 && (
                <span className="badge-quantite" aria-label={`${carte.possedees} dans ta collection`}>
                  ×{carte.possedees}
                </span>
              )}
            </span>
            <span className="legende-carte">
              {carte.nom}
              <small>{libelleRarete(carte)}</small>
            </span>
          </button>
        ))}
      </section>

      {resultat && nbPages > 1 && (
        <Pagination
          page={page}
          nbPages={nbPages}
          allerA={(p) => {
            setPage(p);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      )}

      {selection && (
        <FicheCarte
          carte={selection}
          nomSet={sets.find((s) => s.code === selection.set)?.nom ?? selection.set}
          surFermeture={() => setSelection(null)}
        />
      )}
    </main>
  );
}
