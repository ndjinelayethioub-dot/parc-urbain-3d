# Parc de proximité — étude sur 200 m²

La surface de 200 m² a été précisée par le maître d’ouvrage. Le rectangle de 10 × 20 m est une hypothèse provisoire ; forme, localisation, orientation, niveaux et réseaux ne sont pas confirmés.

## Projet

- Allée principale de 2 m sans mobilier et connexions de principe de 1,50 m.
- Quatre bancs sur poches pavées, deux sous pergola, un face aux jeux et un en retrait.
- Deux balançoires à une place sur portiques indépendants. Un passage latéral sépare leurs zones de balancement de l’enveloppe du toboggan.
- Six jeux au total avec le toboggan, le ressort, la marelle et le panneau de morpion. Les emprises sont indicatives.
- Trois petits arbres, plantations basses et collecte des eaux à étudier.
- Personnage articulé, deux PNJ promeneurs et un PNJ assis ; jeu à ressort animé par oscillateur amorti et parcours du toboggan.
- Aucun modèle ou texture téléchargé : géométrie et matériaux générés par le code.

## Construire et vérifier

Exécuter `node build.mjs`, puis servir `dist/` en HTTP. Exécuter `node tests/physics.cjs` et `node tests/world.cjs` pour les contrôles.

`layout.js` contient les hypothèses et coordonnées communes. `world.js` construit le décor dans un worker. `engine.js` gère le rendu et les personnages ; `physics.js` la simulation à pas fixe. `plan.html` et `plan.svg` présentent l’étude d’implantation.

## Limites de l’étude

Cette maquette et son plan ne constituent pas un dossier d’exécution ou une attestation de conformité. Le relevé, les études de sol et d’eau, les règles locales, le choix des jeux et des sols amortissants, les fondations et le dimensionnement de la pergola doivent être validés avant travaux. Les références françaises du plan sont des repères de conception ; la localisation du terrain n’a pas été précisée.

