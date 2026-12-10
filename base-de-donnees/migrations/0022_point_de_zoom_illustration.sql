-- Migration 0022 : point de zoom du mode « illustration » de « Devine le champion », tiré au hasard et figé avec le défi.
-- Il était calculé à partir de la date et du champion (code public) : on pouvait retrouver la réponse sans jouer.
-- Format « x,y » (pourcentages). NULL pour les autres modes.
ALTER TABLE defis_du_jour ADD COLUMN centre TEXT;
