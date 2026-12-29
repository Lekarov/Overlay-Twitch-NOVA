<div align="center">

# 🌌 Pack NOVA

### Trois overlays StreamElements, un seul univers.

Chat · Webcam · Alerte plein écran — même ciel nocturne, même palette chaude, et ils **réagissent ensemble** aux mêmes événements Twitch.

[![StreamElements](https://img.shields.io/badge/StreamElements-Custom%20Widget-6441a5?style=flat-square)](https://streamelements.com)
[![OBS](https://img.shields.io/badge/OBS-Browser%20Source-303030?style=flat-square)](https://obsproject.com)
[![Vanilla JS](https://img.shields.io/badge/Vanilla-JS%2FCSS%2FHTML-f7df1e?style=flat-square)](#)
[![Twitch](https://img.shields.io/badge/Twitch-Maintainer-9146ff?style=flat-square)](https://github.com/Lekarov)

</div>

---

## 🖼️ Aperçu

| ✨ NOVA Alert | 📷 NOVA Cam | 💬 NOVA Chat |
|:---:|:---:|:---:|
|  |  |  |
| carte plein écran, coins ouvragés | pulse + étincelles sur le cadre | fil en constellation |

---

## 📚 Sommaire

- [Le pack](#-le-pack)
- [Pack-NOVA — les 3 overlays synchronisés](#-pack-nova--les-3-overlays-synchronisés)
- [Détail de chaque overlay](#-détail-de-chaque-overlay)
- [Installation](#-installation)
- [Structure du dépôt](#-structure-du-dépôt)
- [Stack technique](#-stack-technique)
- [Liens](#-liens)

---

## 📦 Le pack

| Overlay | Rôle | Dossier |
|---|---|---|
| ✨ **NOVA Alert** | Alerte plein écran (follow/sub/bits/don/raid/host) — la grosse réaction | [`NOVA Alert/`](NOVA%20Alert) |
| 📷 **NOVA Cam** | Cadre webcam avec étoiles aux coins — pulse + étincelles sur les mêmes events | [`NOVA Cam/`](NOVA%20Cam) |
| 💬 **NOVA Chat** | Chat en fil de constellation — pulse + bulle d'annonce sur les mêmes events | [`NOVA Chat/`](NOVA%20Chat) |

Chaque overlay est un **Custom Widget StreamElements** indépendant, avec son propre README (installation, réglages détaillés, captures d'écran) — mais tous les 3 partagent la même identité visuelle et la même palette d'événements.

---

## 🌌 Pack-NOVA — les 3 overlays synchronisés

Sur un follow/sub/bits/don/raid/host, **les 3 overlays réagissent en même temps, dans la même couleur** — sans système de synchro custom à faire tourner.

### Comment ça marche

StreamElements diffuse déjà le même événement `onEventReceived` à *tous* les widgets actifs de l'overlay au même instant. Chaque widget du pack écoute simplement ce même signal et déclenche sa propre réaction :

- **NOVA Alert** → grosse carte plein écran (supernova, coins ouvragés, pseudo lumineux)
- **NOVA Cam** → pulse du cadre + anneau de choc + étincelles aux coins
- **NOVA Chat** → pulse lumineux sur le cadre + bulle d'annonce dans le fil de messages

Il suffit d'avoir les 3 widgets ajoutés comme sources dans la même scène OBS — aucune configuration réseau, aucune clé partagée, aucun serveur à faire tourner.

### Couleurs alignées

Les couleurs par type d'événement sont identiques sur les 3 overlays par défaut :

| Événement | Couleur | | Événement | Couleur |
|---|---|---|---|---|
| Follow | `#ffb877` | | Bits | `#ffe28a` |
| Sub | `#ff9d9d` | | Don | `#f2b880` |
| Réabonnement | `#ff8a8a` | | Raid | `#ffa94d` |
| Abonnement offert | `#ffcf7a` | | Host | `#ffc078` |

Changer une couleur d'événement sur un des overlays ne change pas les autres (chaque widget a ses propres réglages dans le panel SE), mais les valeurs par défaut sont déjà alignées pour que le pack soit cohérent dès l'installation.

---

## 🔎 Détail de chaque overlay

### ✨ NOVA Alert — [`NOVA Alert/`](NOVA%20Alert)

Alerte plein écran avec un objet illustré par type d'événement (lanterne, mug fumant, feu de camp...), coins décoratifs ouvragés, pseudo massif et lumineux, particules et secousse d'écran sur les événements à fort impact. File d'attente intégrée pour ne jamais superposer deux alertes.

### 📷 NOVA Cam — [`NOVA Cam/`](NOVA%20Cam)

Cadre pour la source webcam : bordure opaque réglable (masque le contour disgracieux de la caméra), coins en étoiles, badge LIVE et pseudo optionnels. Réagit aux événements avec un flash + onde de choc + étincelles aux coins.

### 💬 NOVA Chat — [`NOVA Chat/`](NOVA%20Chat)

Chaque message devient une étoile reliée aux précédentes par un fil lumineux continu. Couleur par viewer, badges boostés selon le rang (mod/VIP/broadcaster), mise en avant automatique des messages qui te mentionnent, fond ciel nocturne désactivable pour se superposer directement sur du gameplay.

---

## 📥 Installation

1. Créer **3 Custom Widgets** distincts sur StreamElements (un par overlay du pack)
2. Pour chacun, coller le contenu de ses fichiers dans les onglets correspondants :

   | Overlay | HTML | CSS | JS | FIELDS |
   |---|---|---|---|---|
   | NOVA Alert | `NOVAAlert.html` | `NOVAAlert.css` | `NOVAAlert.js` | `NOVAAlert.json` |
   | NOVA Cam | `NOVACam.html` | `NOVACam.css` | `NOVACam.js` | `NOVACam.json` |
   | NOVA Chat | `NOVAChat.html` | `NOVAChat.css` | `NOVAChat.js` | `NOVAChat.json` |

3. Ajouter les 3 sources dans **la même scène OBS** (Alert à la taille du canvas, Cam et Chat positionnés/dimensionnés librement)

C'est tout — la synchro entre les 3 est automatique dès qu'ils tournent en même temps. Voir le README de chaque overlay pour le détail des réglages et le format des sources OBS.

---

## 🗂️ Structure du dépôt

```
Pack NOVA/
├── NOVA Alert/        alerte plein écran
│   ├── NOVAAlert.{html,css,js,json}
│   ├── NOVAAlert-preview.html   (outil de test local, hors installation SE)
│   ├── screenshots/
│   └── README.md
├── NOVA Cam/           cadre webcam
│   ├── NOVACam.{html,css,js,json}
│   ├── screenshots/
│   └── README.md
├── NOVA Chat/           chat en constellation
│   ├── NOVAChat.{html,css,js,json}
│   ├── screenshots/
│   └── README.md
└── README.md            ce fichier
```

---

## 🛠️ Stack technique

HTML/CSS/JS vanilla, zéro dépendance, zéro build — chaque overlay est autonome et se colle directement dans les onglets d'un Custom Widget StreamElements. Réglages exposés via les `FIELDS` du panel SE (couleurs, tailles, activation par événement...).

---

## 🔗 Liens

- 🎮 Twitch : [https://example.com](https://github.com/Lekarov)
