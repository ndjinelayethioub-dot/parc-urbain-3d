# Parc du Sénégal — édition native

Visite interactive en WebGL 2. Tous les modèles, matériaux et détails du paysage sont créés par le code. Aucun modèle GLB/glTF, image de texture, bibliothèque distante ou décodeur à télécharger.

## Démarrer

Exécuter `node build.mjs`, puis servir `dist/` avec un serveur HTTP statique.

## Visite

- Flèches ou ZQSD/WASD : marcher ; Maj : accélérer.
- Glisser la souris : regarder ; molette : zoomer.
- C : changer de caméra ; E : interagir à proximité.
- Espace : sauter ou interagir à proximité.
- Échap : quitter une activité.
- Commandes tactiles sur téléphone.

## Sources

- `engine.js` : géométrie déterministe, matériaux procéduraux, ombres, caméra et activités.
- `physics.js` : simulation à 120 pas par seconde, gravité, accélération, freinage et collisions.
- `index.html` : surface de visite et commandes tactiles.
- `build.mjs` : publication statique.

Les anciens blocs de modèles et textures téléchargés ont été retirés de la version publiée.

## Édition 1.1

- Construction du décor dans un worker JavaScript ; interface de chargement réactive.
- Lumières matin, après-midi et heure dorée, avec ombres recalculées.
- Choix de caméra, brise, qualité automatique/détaillée/économe et retour à l’entrée.
- Jardinières en terre cuite, détails de maçonnerie et oiseaux natifs.
- `node tests/physics.cjs` et `node tests/world.cjs` vérifient la simulation et le transfert complet du décor.

