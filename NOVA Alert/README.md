# 🌌 NOVA Alert — Constellation Alert StreamElements

> Alerte plein écran pour **StreamElements** — univers NOVA (ciel nocturne, étoiles) mais dans une ambiance **cozy** : lanterne, feu de camp, mug fumant, plutôt que du néon froid. Un follow/sub/bits/don/raid/host déclenche une supernova centrale (flash + ondes de choc) suivie d'une carte avec un **objet illustré** propre à chaque type d'événement.

---

## 🖼️ Aperçu

| Follow (lanterne) | Sub (mug) | Cadeau |
|:---:|:---:|:---:|
|  |  |  |

| Bits (bocal) | Don (enveloppe) | Host (feu de camp) |
|:---:|:---:|:---:|
|  |  |  |

Raid (étoile filante) :



---

## ✨ Concept

- 🏮 **Un objet illustré différent par événement**, dans l'esprit détaillé de l'alerte Diablo du profil mais en version cozy :
  - ✨ Follow → **lanterne** suspendue
  - 💜 Sub → **mug fumant** avec cœur dans la vapeur
  - 💗 Réabonnement → **cœur tricoté** (fidélité douillette)
  - 🎁 Cadeau → **paquet cadeau** avec ruban
  - 💎 Bits → **bocal de lucioles** dorées scintillantes
  - 💵 Don → **enveloppe** avec cachet de cire en cœur
  - ☄️ Raid → **étoile filante** (douce, pas une comète épique)
  - 🔥 Host → **feu de camp**
- 🎨 **Palette chaude** — ambre, rose, crème — au lieu du bleu/violet froid de NOVA Chat/Cam, tout en gardant le ciel étoilé en fond
- 🎇 **Supernova centrale** : flash radial + deux ondes de choc qui s'étendent depuis le centre, avec une **deuxième salve à mi-parcours** — couleur automatique par type d'événement (ou couleur unique au choix)
- ⏱️ **Effets étalés sur toute la durée** (8 sec par défaut, réglable jusqu'à 20 sec) — les particules repartent en plusieurs vagues au lieu de s'éteindre après 2-3 secondes
- 📳 **Secousse d'écran** sur les événements à fort impact (raid, don, bits, cadeau) — désactivable
- 🪶 **Pas de rectangle** — inspiré de l'alerte Diablo du profil : l'objet illustré et le texte flottent directement sur le stream avec leur propre glow, séparés par de fines lignes lumineuses, pas enfermés dans une carte/boîte. Juste une petite pastille discrète derrière le libellé. Pseudo et détail contextuel (bits, montant du don, mois d'abonnement, nombre de viewers du raid...) — entrée avec léger effet de rebond
- 📝 **Textes clairs et personnalisables** — "NOUVEAU FOLLOW", "NOUVEL ABONNÉ", "NOUVEAU DON", "RAID"... des termes reconnaissables par défaut (pas de jargon fantaisiste), modifiables librement dans SE
- 🌑 Assombrissement léger de l'écran pendant l'alerte (réglable, désactivable)
- 📥 **File d'attente** : si plusieurs événements arrivent en rafale, ils s'affichent l'un après l'autre au lieu de se superposer
- 🔕 Chaque type d'événement peut être désactivé individuellement
- 🪶 Pas de synthèse audio ni de Hype Train (contrairement à l'alerte Diablo du profil) — pensé pour rester cohérent avec NOVA Chat/Cam sans être un widget à part entière
- ⚡ **Optimisé** : pas de `filter: drop-shadow` par particule (très coûteux multiplié par plusieurs dizaines d'éléments) ni de `backdrop-filter: blur` sur la carte (coûteux + pouvait rendre le texte flou sur certains moteurs) — les couleurs et le mouvement suffisent, sans sacrifier les perfs
- 🎇 **Pack-NOVA** : au même moment que la grosse alerte plein écran, [NOVA Cam](../NOVA%20Cam) et [NOVA Chat](../NOVA%20Chat) réagissent aussi (pulse + étincelles côté Cam, pulse + bulle d'annonce côté Chat), dans la même couleur — voir la section [Pack-NOVA](../README.md#-pack-nova--les-3-overlays-synchronisés) du README du pack

---

## 🎛️ Paramètres configurables (panel SE)

| Groupe | Réglages |
|---|---|
| 🎬 Timing | Durée d'affichage de la carte, taille max de la file d'attente, secousse d'écran (activer) |
| 🎨 Style | **Quantité de particules (25-300%)**, **intensité du glow/pulsations (50-250%)**, **taille du centre (60-200%)** — image + libellé + pseudo + détail scalent ensemble comme un seul bloc, le fond reste toujours plein écran —, assombrissement (activer/intensité), couleur/opacité de la carte, couleur du texte, police, couleur des alertes (auto ou unique) |
| 🔔 Événements activés | Follow, Sub (+ réabonnement + cadeau), Bits, Don, Raid, Host — chacun désactivable |
| 📝 Textes des événements | Le libellé affiché pour chaque type d'événement (texte libre, un champ par type) |

---

## 📦 Installation

1. Sur **StreamElements**, créer un nouveau **Custom Widget**
2. Coller le contenu de chaque fichier dans l'onglet correspondant :
   - `NOVAAlert.html` → onglet **HTML**
   - `NOVAAlert.css` → onglet **CSS**
   - `NOVAAlert.js` → onglet **JS**
   - `NOVAAlert.json` → onglet **FIELDS**
3. Sauvegarder
4. Ajoute la source dans OBS, à la **taille de ton canvas** (ex. 1920×1080) — c'est une alerte plein écran, positionnée au centre automatiquement.

---

## 🧪 Tester en local

`NOVAAlert-preview.html` — outil de dev (hors installation SE) : ouvre-le directement dans un navigateur pour prévisualiser tous les types d'alerte sans passer par le dashboard StreamElements ni attendre un vrai event Twitch. Un bouton par type d'événement (follow, sub, réabonnement, sub cadeau, bits, don, raid, host), plus un bouton "Rafale" pour vérifier que la file d'attente enchaîne bien les alertes sans les superposer.

Chaque bouton simule exactement le contrat d'événement réel de StreamElements (`onEventReceived` avec le vrai `listener` et la forme réelle de `event`), donc ce que tu vois dans cette page correspond à ce qui se passera avec de vrais events Twitch.

---

## 🔗 Liens

- 🎮 Twitch : [https://example.com](https://github.com/Lekarov)
