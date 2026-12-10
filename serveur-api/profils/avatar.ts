/**
 * Avatar d'un joueur tel qu'il s'affiche partout (navigation, profil, salon, marché) :
 * sa photo personnelle si elle existe, sinon l'illustration de sa carte choisie, sinon rien (initiale).
 */
import type { CarteCatalogue } from "../catalogue/types-catalogue";

export interface AvatarAffiche {
  image: string;
  orientation: "portrait" | "paysage";
  /** Photo personnelle (affichée telle quelle, sans le zoom sur l'illustration d'une carte). */
  photo?: true;
}

/** Adresse de la photo : la version (date d'envoi) change à chaque nouvelle photo, donc pas de cache périmé. */
export const urlPhoto = (compteId: number, version: number) => `/api/profils/photo/${compteId}?v=${version}`;

export function avatarAffiche(
  parCode: ReadonlyMap<string, CarteCatalogue>,
  joueur: { id: number; carte: string | null; photoLe: number | null },
): AvatarAffiche | null {
  if (joueur.photoLe) return { image: urlPhoto(joueur.id, joueur.photoLe), orientation: "portrait", photo: true };
  const carte = joueur.carte ? parCode.get(joueur.carte) : undefined;
  return carte ? { image: carte.image, orientation: carte.orientation } : null;
}

const SIGNATURES: ReadonlyArray<{ type: "image/jpeg" | "image/png" | "image/webp"; verifier: (o: Uint8Array) => boolean }> = [
  { type: "image/jpeg", verifier: (o) => o[0] === 0xff && o[1] === 0xd8 && o[2] === 0xff },
  { type: "image/png", verifier: (o) => [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((v, i) => o[i] === v) },
  {
    type: "image/webp",
    verifier: (o) => String.fromCharCode(...o.subarray(0, 4)) === "RIFF" && String.fromCharCode(...o.subarray(8, 12)) === "WEBP",
  },
];

export const TAILLE_MAX_PHOTO = 150 * 1024;
/** Côté maximal accepté, en pixels. Le navigateur envoie du 256 x 256 ; au-delà, une petite image très compressée
 * pourrait déclarer des dimensions énormes et bloquer l'onglet de tous ceux qui l'affichent (bombe de décompression). */
export const COTE_MAX_PHOTO = 512;

const lireU16BE = (o: Uint8Array, i: number) => ((o[i] ?? 0) << 8) | (o[i + 1] ?? 0);
const lireU16LE = (o: Uint8Array, i: number) => (o[i] ?? 0) | ((o[i + 1] ?? 0) << 8);
const lireU24LE = (o: Uint8Array, i: number) => lireU16LE(o, i) | ((o[i + 2] ?? 0) << 16);
const lireU32BE = (o: Uint8Array, i: number) => lireU16BE(o, i) * 0x10000 + lireU16BE(o, i + 2);

/** Dimensions déclarées dans l'en-tête de l'image (sans la décoder) ; null si l'en-tête est illisible. */
export function dimensionsPhoto(type: "image/jpeg" | "image/png" | "image/webp", o: Uint8Array): { largeur: number; hauteur: number } | null {
  if (type === "image/png") {
    // Le premier bloc d'un PNG est toujours IHDR : largeur et hauteur sur 4 octets (gros-boutiste).
    if (String.fromCharCode(...o.subarray(12, 16)) !== "IHDR") return null;
    return { largeur: lireU32BE(o, 16), hauteur: lireU32BE(o, 20) };
  }
  if (type === "image/webp") {
    const bloc = String.fromCharCode(...o.subarray(12, 16));
    if (bloc === "VP8 ") return { largeur: lireU16LE(o, 26) & 0x3fff, hauteur: lireU16LE(o, 28) & 0x3fff };
    if (bloc === "VP8L") {
      const b1 = o[21] ?? 0, b2 = o[22] ?? 0, b3 = o[23] ?? 0, b4 = o[24] ?? 0;
      return { largeur: 1 + (b1 | ((b2 & 0x3f) << 8)), hauteur: 1 + ((b2 >> 6) | (b3 << 2) | ((b4 & 0x0f) << 10)) };
    }
    if (bloc === "VP8X") return { largeur: 1 + lireU24LE(o, 24), hauteur: 1 + lireU24LE(o, 27) };
    return null;
  }
  // JPEG : on parcourt les segments jusqu'au premier SOFn (C0 à CF, sauf C4, C8 et CC qui n'en sont pas).
  let i = 2;
  while (i + 9 < o.length) {
    if (o[i] !== 0xff) return null;
    const marqueur = o[i + 1] ?? 0;
    if (marqueur === 0xff) {
      i += 1;
      continue;
    }
    if (marqueur >= 0xc0 && marqueur <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marqueur)) {
      return { largeur: lireU16BE(o, i + 7), hauteur: lireU16BE(o, i + 5) };
    }
    i += 2 + lireU16BE(o, i + 2);
  }
  return null;
}

/**
 * Vérifie une photo envoyée en base64 : décodable, 150 Ko au plus, et vraiment une image JPEG, PNG ou WebP
 * (signature des premiers octets, on ne croit pas le type annoncé), de COTE_MAX_PHOTO pixels de côté au plus.
 * SVG, HTML, GIF… sont refusés.
 */
export function verifierPhoto(base64: string): { type: (typeof SIGNATURES)[number]["type"]; base64: string } | null {
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) return null;
  let octets: Uint8Array;
  try {
    octets = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  } catch {
    return null;
  }
  if (octets.length < 12 || octets.length > TAILLE_MAX_PHOTO) return null;
  const signature = SIGNATURES.find((s) => s.verifier(octets));
  if (!signature) return null;
  const dimensions = dimensionsPhoto(signature.type, octets);
  if (!dimensions || dimensions.largeur < 1 || dimensions.hauteur < 1) return null;
  if (dimensions.largeur > COTE_MAX_PHOTO || dimensions.hauteur > COTE_MAX_PHOTO) return null;
  return { type: signature.type, base64 };
}
