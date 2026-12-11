# Marks. 🐶🇬🇧

PWA pour convertir une note (sur n'importe quel total) en note /20, avec l'arrondi au choix.
Fond qui change de couleur selon la note, smileys et stickers de chiens très expressifs (avec chapeau melon, couronne, tasse de thé…).

Zéro dépendance, zéro build : des fichiers statiques servis tels quels par GitHub Pages.

## Utilisation

1. **Score** = la note de la copie, **Out of** = le total du devoir (gardé d'une copie à l'autre).
2. Le résultat /20 s'affiche en direct.
3. **Next copy** : la copie part dans « The pile » (historique + moyenne), et le champ score se vide pour la suivante.
4. ⚙︎ **Settings** : type d'arrondi (au plus proche / au-dessus / en dessous / aucun), pas (0,1 · 0,25 · **0,5** · 1), échelle cible (/20 par défaut), séparateur décimal, animations.

## Architecture

```
index.html, css/styles.css
js/
├── app.js                 Composition root + Presenter (stores → view models → vues)
├── core/                  Logique pure, sans DOM, testée avec `node --test`
│   ├── grading.js         parse, produit en croix, arrondi (Strategy : nearest/up/down/none)
│   ├── moods.js           table de paliers déclarative (note → humeur, chien, phrases)
│   ├── settings.js        valeurs par défaut + normalisation du localStorage
│   └── store.js           Store observable persisté (Observer)
└── ui/                    Vues passives + utilitaires
    ├── stickers.js        Factory SVG (chien modulaire, smiley continu, Union Jack)
    ├── hero-view.js · inputs-view.js · history-view.js · settings-view.js
    ├── theme.js           --hue/--sat animés (@property) + theme-color
    ├── confetti.js · motion.js · install-hint.js
sw.js                      Service worker (offline, stale-while-revalidate)
scripts/build-icons.mjs    Génère les icônes depuis le même sticker que l'app
tests/                     Tests unitaires du core
```

- **Ajouter / modifier un palier** (phrase, chien, seuil) : uniquement `js/core/moods.js`.
- **Ajouter un mode d'arrondi** : une entrée dans `ROUNDING_MODES` (`js/core/grading.js`), l'UI suit toute seule.

## Dev

```bash
npm test          # tests unitaires (Node ≥ 20)
npm run serve     # http://localhost:8080
npm run icons     # régénère les icônes (brew install librsvg)
```

> Après une modification de fichier, incrémenter `VERSION` dans `sw.js` (et y ajouter tout nouveau fichier JS dans `ASSETS`).
> Le nouveau contenu apparaît au **deuxième** lancement de l'app (le cache est mis à jour en arrière-plan).

## Déploiement GitHub Pages

```bash
gh repo create marks --public --source . --push
gh api -X POST repos/{owner}/marks/pages -f "source[branch]=main" -f "source[path]=/"
```

L'app est ensuite disponible sur `https://<user>.github.io/marks/`.

## Installer sur le téléphone

- **iPhone (Safari)** : ouvrir l'URL → bouton Partager → « Sur l'écran d'accueil ».
- **Android (Chrome)** : ouvrir l'URL → menu ⋮ → « Installer l'application » (ou le bandeau proposé par l'app).
