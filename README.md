<p align="center">
  <img src="public/logo-tti.png" alt="Team Travel Intelligence (TTI)" width="280" />
</p>

<h1 align="center">Team Travel Intelligence (TTI)</h1>

<p align="center">
  <strong>Smart Travel &amp; Logistics for Sports Teams</strong><br />
  <em>Voyager. Organiser. Performer. · Travel. Organize. Perform.</em>
</p>

---

## Présentation du projet

**Team Travel Intelligence (TTI)** est un prototype SportTech bilingue (**Français** par défaut / **Anglais** instantané) destiné aux clubs, fédérations et équipes sportives marocaines et internationales pour organiser leurs déplacements, compétitions et camps d'entraînement au Maroc (Rabat, Casablanca, Marrakech, Tanger, Agadir, Fès).

> **Guide utilisateur complet (PDF)** : [docs/Guide_Utilisateur_TTI.pdf](docs/Guide_Utilisateur_TTI.pdf)

---

## Contexte et problématique

L'organisation d'un stage ou d'une compétition sportive implique de coordonner de multiples prestataires (hôtels, autocars, stades, terrains d'entraînement, restauration sportive, récupération) tout en maîtrisant le budget et l'emploi du temps de la délégation. Sans outil centralisé, la planification repose sur des échanges dispersés, augmentant le risque d'erreurs logistiques, d'incompatibilités de capacité ou de dépassements budgétaires.

## Solution proposée

TTI centralise l'ensemble du cycle logistique sur une interface unique à **trois espaces interconnectés** (Équipe, Partenaire, Administration), adossés à un site public consultable sans authentification et à un moteur de recommandation local fondé sur des règles déterministes (**Travel Intelligence**).

## Objectifs

- Centraliser la recherche, le filtrage et la comparaison des services sportifs au Maroc.
- Structurer les déplacements (dates, effectifs, budget en MAD, programme horaire).
- Fluidifier les demandes de réservation entre équipes et partenaires locaux.
- Offrir un suivi budgétaire visuel avec historique des paiements et factures de démonstration imprimables.
- Assister la composition du séjour grâce au moteur **Travel Intelligence**.

---

## Fonctionnalités détaillées

### Site public
- **Accueil** (`/`) : Hero section immersive, recherche rapide par destination, présentation des services, destinations phares, fonctionnement et prestataires.
- **Destinations** (`/destinations`, `/destinations/:id`) : 6 villes marocaines documentées avec accès direct aux offres locales.
- **Catalogues publics** : Hébergement (`/hebergement`), Transport (`/transport`), Installations sportives (`/installations`), Restauration sportive (`/restauration`), Santé et récupération (`/sante`) — avec recherche, filtres, tri, comparaison (jusqu'à 3 offres) et fiches détaillées.
- **Nos partenaires** (`/partenaires`), **À propos** (`/a-propos` avec lecteur YouTube officiel et crédits médias), **Contact** (`/contact`), **Connexion** (`/connexion`) et **Inscription** (`/inscription`).

### Trois rôles utilisateurs
1. **Équipe sportive (`/espace/team`)** : Tableau de bord, gestion du club et des membres (joueurs, entraîneurs, staff), CRUD des déplacements, catalogues et réservations, programme interactif (Timeline et Calendrier), suivi du budget en MAD avec graphiques Recharts et factures imprimables, moteur **Travel Intelligence**, notifications et assistance.
2. **Partenaire (`/espace/partner`)** : Tableau de bord, profil de l'établissement, gestion des offres (tarifs, capacités, disponibilités, dates), traitement des réservations (accepter/refuser avec notification immédiate à l'équipe), notifications et assistance.
3. **Administration (`/espace/admin`)** : Tableau de bord global, gestion complète (CRUD) des utilisateurs, équipes, partenaires (avec vérification simulée), destinations, services, déplacements, réservations et traitement des demandes d'assistance.

---

## Stack technologique

- **Frontend** : React 19, TypeScript, Vite 8
- **Styles** : Tailwind CSS v4 + CSS personnalisé responsive (`320px` → `1440px+`)
- **Routage** : React Router DOM v7
- **Internationalisation** : `i18next` / `react-i18next` (FR/EN avec persistance `LocalStorage`)
- **Visualisation & Icônes** : Recharts, Lucide React
- **Tests E2E** : Playwright

---

## Architecture et structure des dossiers

```text
team-travel-intelligence/
├── README.md
├── index.html
├── package.json
├── playwright.config.ts
├── docs/
│   ├── Guide_Utilisateur_TTI.pdf
│   └── screenshots/
│       ├── homepage.png
│       ├── homepage-mobile.png
│       ├── destinations.png
│       ├── catering.png
│       ├── wellness.png
│       ├── login.png
│       ├── team-dashboard.png
│       ├── team-trips.png
│       ├── team-itinerary.png
│       ├── team-budget.png
│       ├── travel-intelligence.png
│       ├── partner-dashboard.png
│       ├── partner-bookings.png
│       ├── admin-dashboard.png
│       └── admin-partners.png
├── public/
│   ├── favicon.png
│   ├── logo-tti.png
│   ├── logo-tti-light.png
│   └── photos/
├── src/
│   ├── App.tsx           # Routes publiques, layouts et protection des rôles
│   ├── data.ts           # Modèles TypeScript, jeu de données initial et règles
│   ├── store.tsx         # Contexte global et persistance LocalStorage
│   ├── i18n.ts           # Configuration bilingue FR/EN
│   ├── public.tsx        # Pages publiques et authentification
│   ├── catalog.tsx       # Catalogues filtrables, comparaison et réservation
│   ├── workspace.tsx     # Tableaux de bord et assistance
│   ├── trips.tsx         # Déplacements, programme (Timeline/Calendrier) et budget
│   ├── management.tsx    # CRUD Partenaire et Administration
│   ├── intelligence.tsx  # Moteur Travel Intelligence et générateur de programme
│   ├── records.tsx       # Tableaux CRUD génériques réutilisables
│   ├── ui.tsx            # Composants UI (Brand, Dialog, Form, Photo, Status...)
│   ├── media.ts          # Crédits Wikimedia Commons et vidéos Visit Morocco
│   └── styles.css        # Charte graphique et responsive design
└── tests/
    └── demo.spec.ts      # Suite E2E Playwright (desktop, mobile, 320px, CRUD)
```

---

## Fonctionnement de Travel Intelligence et LocalStorage

- **Travel Intelligence (`src/intelligence.tsx`)** : Moteur déterministe fondé sur des règles locales (sans API d'IA externe). Il filtre les offres selon la **destination**, les **dates**, la **disponibilité**, la **capacité** ($\ge$ participants), le **sport** et le **budget restant**, classe les résultats par distance indicative puis tarif, explique les critères retenus et génère automatiquement un programme complet jour par jour.
- **Persistance `LocalStorage` (`src/store.tsx`)** : Toutes les données (`tti.database.v1`), la session (`tti.session.v1`) et la langue (`tti.language`) sont stockées localement dans le navigateur et partagées en temps réel entre les trois rôles. Le bouton **Réinitialiser la démo** dans le pied de page public restaure instantanément le scénario initial.

---

## Installation et démarrage

Node.js 22.18+ et npm sont recommandés.

```bash
npm install
npm run dev
```

L'application est accessible sur `http://localhost:5173`.

### Validation et tests

```bash
npm run lint
npm run build
npx playwright install chromium
npm test
```

---

## Comptes de démonstration

Mot de passe commun : `Demo2026!` (la page `/connexion` permet aussi de se connecter en un clic).

| Rôle | Adresse e-mail | Espace |
| --- | --- | --- |
| Équipe sportive (`Atlas FC`) | `equipe@tti.demo` | `/espace/team` |
| Partenaire (`Atlas Logistique Sport`) | `partenaire@tti.demo` | `/espace/partner` |
| Administration (`Salma Idrissi`) | `admin@tti.demo` | `/espace/admin` |

---

## Captures d'écran des principales interfaces

### Site public (Desktop & Mobile)
| Accueil Desktop | Accueil Mobile (390px) |
| :---: | :---: |
| ![Accueil](docs/screenshots/homepage.png) | ![Accueil Mobile](docs/screenshots/homepage-mobile.png) |

| Destinations | Restauration sportive | Connexion |
| :---: | :---: | :---: |
| ![Destinations](docs/screenshots/destinations.png) | ![Restauration](docs/screenshots/catering.png) | ![Connexion](docs/screenshots/login.png) |

### Espaces Équipe, Partenaire et Administration
| Tableau de bord Équipe | Travel Intelligence |
| :---: | :---: |
| ![Dashboard Équipe](docs/screenshots/team-dashboard.png) | ![Travel Intelligence](docs/screenshots/travel-intelligence.png) |

| Tableau de bord Partenaire | Tableau de bord Administration |
| :---: | :---: |
| ![Dashboard Partenaire](docs/screenshots/partner-dashboard.png) | ![Dashboard Admin](docs/screenshots/admin-dashboard.png) |

---

## Sources et crédits des médias

Les photographies locales (`public/photos/`) proviennent de Wikimedia Commons sous licences Creative Commons (crédits détaillés dans [src/media.ts](src/media.ts) et sur `/a-propos#credits`). Les vidéos officielles sont publiées par l'[Office national marocain du tourisme (Visit Morocco)](https://www.visitmorocco.com/fr/voyage).

## Limites du prototype et perspectives d'évolution

- **Limites** : Authentification et paiements simulés côté navigateur, persistance locale non multi-postes, tarifs et disponibilités fictifs à des fins de démonstration.
- **Perspectives** : Déploiement d'une API backend sécurisée, base de données relationnelle, gestion concurrente des créneaux, passerelle de paiement et intégration de modèles prédictifs.
