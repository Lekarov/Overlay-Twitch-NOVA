# 🌌 NOVA — Constellation Chat StreamElements

> Widget custom pour **StreamElements** — chaque message de chat devient une étoile qui rejoint un fil lumineux continu : le chat dessine littéralement sa propre constellation en direct, sur un ciel nocturne animé.

---

## 🖼️ Aperçu

Sans le fond ciel (mode "cadre" — superposable sur n'importe quel contenu) :



Exemple de personnalisation (couleurs, sens du fil, police, timestamps) :



---

## ✨ Concept

- 🌟 Chaque message = une **étoile** allumée sur un **fil de constellation** continu qui traverse tout le widget
- 🎨 Couleur de l'étoile = couleur Twitch du viewer (ou couleur unique au choix)
- 👑 Étoiles plus grandes/pulsantes selon le rang : broadcaster, mod, VIP, abonné — et le fil entier flashe brièvement à l'arrivée d'un message broadcaster/mod/VIP
- 😀 Emotes Twitch rendues correctement — SE ne fournit pas de texte pré-rendu, le widget découpe `text` avec les index `start`/`end` du tableau `emotes` fourni par SE et insère les images lui-même
- 📏 Mots/URL très longs sans espace : le texte casse proprement au lieu de faire déborder le widget
- 🌌 Fond ciel nocturne dégradé avec étoiles décoratives scintillantes
- 💡 Le message qui te mentionne **s'illumine brièvement** (flash sur le cadre + éclat de son étoile) — repérable d'un coup d'œil sans avoir à chercher dans le chat
- 🪶 Design épuré : pas de grosses bulles/cartes, juste le texte posé sur le fond — différent des autres overlays du profil (CIPHER = cyberpunk sombre, Blood Chat = sang/Diablo)
- 🖼️ **Fond ciel désactivable** (off par défaut) : sans le fond, chaque message garde un cadre discret (fine bordure colorée + léger flou/voile derrière le texte + ombre portée) pour rester lisible et pro par-dessus n'importe quel contenu — gameplay, webcam, écran de démarrage — sans faire de pavé disgracieux
- 🎇 **Pack-NOVA** : réagit aux mêmes événements que NOVA Alert et NOVA Cam (follow/sub/bits/don/raid/host) — pulse lumineux sur tout le cadre du chat + une bulle d'annonce dans le fil ("🏮 NOUVEAU FOLLOW — Astra_Vega"), dans la même couleur au même instant sur les 3 overlays. Voir la section [Pack-NOVA](#-pack-nova--les-3-overlays-synchronisés) plus bas

---

## 🎛️ Paramètres configurables (panel SE)

| Groupe | Réglages |
|---|---|
| 📐 Mise en page | Largeur, nb messages max, espacement, largeur colonne étoiles, sens gauche/droite, sens d'apparition (nouveaux en haut ou en bas) |
| ⭐ Étoiles | Taille, glow, mode couleur (par viewer / unique), boost visuel par rang |
| 🔗 Fil de constellation | Couleur, opacité, épaisseur |
| 🌌 Ciel de fond | Activer/désactiver, dégradé haut/bas, densité d'étoiles décoratives, scintillement |
| 🖼️ Cadre (si fond désactivé) | Opacité du voile derrière le texte, flou du fond derrière le texte |
| 💬 Mention | Pseudos surveillés, activation du flash, couleur |
| 🔤 Typographie | Police (Google Font), taille texte/pseudo, couleur texte |
| 🎬 Timing | Durée d'apparition, durée de vie d'un message |
| ⚙️ Filtres | Masquer bots, masquer commandes `!`, longueur min, timestamps, badges |
| 🎇 Pack-NOVA | Activer/désactiver la réaction aux événements, afficher ou non la bulle d'annonce, couleur auto (par event) ou unique |

Une quarantaine de champs au total, tous regroupés en sections repliables dans le panel SE.

---

## 🌌 Pack-NOVA — les 3 overlays synchronisés

NOVA Chat réagit en même temps que [NOVA Cam](../NOVA%20Cam) et [NOVA Alert](../NOVA%20Alert) sur un follow/sub/bits/don/raid/host — voir le [README du pack](../README.md#-pack-nova--les-3-overlays-synchronisés) pour le détail du fonctionnement.

---

## 🧪 Tester le rendu

Pas de boutons de test dans le panel FIELDS : le champ `type: "button"` de StreamElements ne relaie pas fiablement le clic jusqu'à l'instance qui tourne réellement dans OBS (limitation constatée côté plateforme, testée avec plusieurs implémentations différentes — les autres types de champs, eux, se propagent bien en live).

Pour voir le rendu, le plus simple reste d'écrire dans ton propre chat Twitch (ou de demander à quelqu'un) pendant que le widget tourne dans OBS — c'est le fonctionnement normal du widget de toute façon.

---

## 📦 Installation

1. Sur **StreamElements**, créer un nouveau **Custom Widget**
2. Coller le contenu de chaque fichier dans l'onglet correspondant :
   - `NOVAChat.html` → onglet **HTML**
   - `NOVAChat.css` → onglet **CSS**
   - `NOVAChat.js` → onglet **JS**
   - `NOVAChat.json` → onglet **FIELDS**
3. Sauvegarder

### ⚠️ Important — sens d'apparition des messages

Par défaut (réglage "Sens d'apparition" = "Nouveaux en bas"), comme le chat officiel de StreamElements, les nouveaux messages arrivent **en bas** et poussent les anciens vers le haut (qui disparaissent hors-cadre en premier si ça déborde — jamais le message le plus récent). Ça veut dire que le **bord bas** de la zone du widget doit être positionné exactement là où tu veux voir le dernier message apparaître.

Tu peux inverser ce comportement dans le panel SE ("Nouveaux en haut") : dans ce mode, c'est le **bord haut** de la zone qui doit être positionné là où tu veux voir le dernier message, et ce sont les anciens messages qui disparaissent en bas en premier.

Deux façons de l'utiliser dans OBS, ne les mélange pas :

- **Via l'éditeur d'Overlay StreamElements** (le plus courant) : la source OBS couvre tout le canvas (**1920×1080**), et c'est **dans l'éditeur SE** que tu redimensionnes/positionnes le cadre du widget en le calant dans le coin voulu.
- **En source navigateur OBS dédiée** (widget seul, sans passer par l'éditeur SE) : mets la largeur ≈ au réglage "Largeur du widget" (`chatWidth`) et une hauteur qui correspond à ce que tu veux vraiment voir affiché — ne surdimensionne pas la hauteur "pour être large", ça pousserait juste les messages plus bas que prévu.

Si un rendu te semble figé après une modification dans SE, pense à **rafraîchir le cache** de la source dans OBS (clic droit → *Refresh cache of current page*) — OBS ne recharge pas automatiquement.

---

## 🔗 Liens

- 🎮 Twitch : [https://example.com](https://github.com/Lekarov)
