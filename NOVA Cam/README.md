# 🌌 NOVA Cam — Constellation Camera StreamElements

> Cadre caméra custom pour **StreamElements** — même DA que NOVA Chat : sombre, épuré, cadre discret en fil de constellation avec des étoiles aux coins. Une alerte (follow/sub/bits/don/raid) déclenche une "supernova" : flash + onde de choc + éclat des coins, dans une couleur propre à chaque type d'événement.

---

## 🖼️ Aperçu

État normal :



Effet d'alerte (raid, en cours) :



---

## ✨ Concept

- 🖼️ Cadre discret, coins en équerre avec une petite étoile lumineuse — pas de fioritures, juste assez pour habiller la caméra
- 🎭 **Épaisseur du cadre réglable** — un cadre opaque (pas juste un trait fin) qui peut masquer le contour disgracieux de ta caméra (vignettage, bords capturés en trop, artefacts de la carte de capture)
- 🌌 Étoiles ambiantes scintillantes en fond, densité réglable (désactivable)
- ✨ **Alerte "supernova"** sur follow/sub/bits/don/raid : flash radial + onde de choc qui s'étend depuis le centre + coins et bordure qui s'illuminent + étincelles qui jaillissent des coins + petit texte d'événement — couleur automatique par type d'événement (ou couleur unique au choix)
- 🏷️ Badge LIVE et pseudo optionnels, discrets
- 🎇 **Pack-NOVA** : réagit en même temps et dans la même couleur que [NOVA Chat](../NOVA%20Chat) et [NOVA Alert](../NOVA%20Alert) — voir la section [Pack-NOVA](../README.md#-pack-nova--les-3-overlays-synchronisés) du README du pack pour le détail
- 🪶 Même famille visuelle que NOVA Chat — cohérent si utilisés ensemble sur le même stream

---

## 🎛️ Paramètres configurables (panel SE)

| Groupe | Réglages |
|---|---|
| 📐 Format | Format (16:9 / carré / vertical / personnalisé), largeur/hauteur si personnalisé |
| 🖼️ Cadre | Arrondi des coins, **épaisseur/couleur/opacité du cadre opaque** (pour masquer le contour de la caméra), couleur/opacité du fil lumineux, couleur/taille/glow des étoiles-coins |
| 🌌 Ambiance | Étoiles ambiantes (activer/densité) |
| 🏷️ Badge & Pseudo | Badge LIVE, pseudo affiché, position, opacité |
| 🔤 Typographie | Police (Google Font) |
| 🎇 Alertes | Activer/désactiver, couleur auto ou unique, durée de l'effet, texte affiché |

---

## 📦 Installation

1. Sur **StreamElements**, créer un nouveau **Custom Widget**
2. Coller le contenu de chaque fichier dans l'onglet correspondant :
   - `NOVACam.html` → onglet **HTML**
   - `NOVACam.css` → onglet **CSS**
   - `NOVACam.js` → onglet **JS**
   - `NOVACam.json` → onglet **FIELDS**
3. Sauvegarder
4. Positionne la source par-dessus ta vraie source webcam dans OBS (même taille/position) — NOVA Cam est transparent, il vient juste ajouter le cadre et les effets par-dessus ton flux caméra existant.

### ⚠️ Aligner la source avec ta webcam (sans galérer)

NOVA Cam a une taille **fixe en pixels**, choisie via le réglage "Format" (16:9, carré, vertical, ou personnalisé avec largeur/hauteur libres). Pour un rendu stable, il faut faire correspondre **deux réglages** :

1. Repère la taille **affichée à l'écran** de ta webcam dans ta scène — pas sa résolution native (ex. une webcam qui capture en 1920×1080 peut très bien être affichée en petit, façon 480×480, dans un coin). Clic droit sur la source webcam → Transformer → Modifier la transformation, ou regarde les poignées de redimensionnement.
2. Choisis le format NOVA Cam qui correspond (ou "Personnalisé" avec les mêmes largeur/hauteur), et donne à la **source OBS** de NOVA Cam ces mêmes dimensions dans ses propriétés (Largeur/Hauteur), à la **même position** que la webcam.
3. Sélectionne les deux sources (clic + Ctrl+clic) → clic droit → **Grouper** — comme ça elles bougent et se redimensionnent toujours ensemble, plus besoin de les recaler à chaque fois.

Si le contour de ta caméra dépasse encore un peu, augmente l'**épaisseur du cadre** (groupe "🖼️ Cadre") jusqu'à ce qu'il masque complètement le bord indésirable.

### Tester le rendu

Pas de boutons de test dans le panel FIELDS (limitation de StreamElements sur les champs `type: "button"`, constatée sur les autres widgets du profil — ne relaie pas fiablement jusqu'à OBS). Pour voir l'effet d'alerte, le plus simple est de déclencher une vraie alerte (un ami qui follow/sub, ou le simulateur d'alertes natif de StreamElements dans son dashboard si disponible pour ton type d'event).

---

## 🔗 Liens

- 🎮 Twitch : [https://example.com](https://github.com/Lekarov)
