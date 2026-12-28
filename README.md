# Team Travel Intelligence

**Voyager. Organiser. Performer.**

Team Travel Intelligence (TTI) est un prototype SportTech bilingue pour organiser les déplacements, compétitions et stages d’équipes au Maroc. Il rassemble les catalogues, les réservations, la logistique du séjour et le suivi des dépenses.

## Lancer le projet

Node.js 22.18+ et npm sont recommandés.

```bash
npm ci
npm run dev
```

Ouvrir l’URL indiquée par Vite, généralement http://localhost:5173.

```bash
npm run lint
npm run build
npm run preview
npx playwright install chromium
npm test
```

La production se trouve dans `dist/`. L’hébergement statique doit rediriger les routes de l’application vers `index.html`.

## Comptes de démonstration

Le mot de passe commun est `Demo2026!`. La page de connexion permet également d’ouvrir chaque compte en un clic.

| Rôle | Adresse |
| --- | --- |
| Équipe sportive | `equipe@tti.demo` |
| Partenaire | `partenaire@tti.demo` |
| Administration | `admin@tti.demo` |

L’inscription publique propose les rôles équipe et partenaire. Utiliser **Réinitialiser la démo** dans le pied de page public pour restaurer le scénario et vider la session locale.

## Parcours de démonstration

- **Site public**. Explorer les six destinations et filtrer les catalogues d’hébergement, de transport, d’installations sportives, de restauration sportive (`/restauration`) et de santé et récupération (`/sante`).
- **Équipe**. Ouvrir le séjour d’Atlas FC à Rabat. Le groupe compte 30 participants sur trois jours. Le scénario comprend un hébergement, un autocar, un créneau de terrain, des repas, un programme, un budget de 48 000 MAD et un historique de paiements. Les dates sont initialisées par rapport à la première ouverture ou à la réinitialisation. D’autres clubs et déplacements (Marrakech, Tanger) sont également préchargés pour alimenter les tableaux de bord.
- **Partenaire**. Modifier le profil de l’établissement, ses tarifs, capacités et disponibilités. Accepter ou refuser une demande et consulter son statut depuis l’espace équipe.
- **Administration**. Gérer les comptes, clubs, partenaires, offres, destinations et déplacements. Vérifier un établissement pour la démo, suivre les réservations et répondre aux demandes d’assistance.
- **Travel Intelligence**. Filtrer les offres selon la ville, les dates, la capacité, le sport, le budget restant et les réservations existantes. Les offres compatibles sont classées par distance indicative puis tarif. Générer un programme à partir des services sélectionnés.

## Architecture

React et TypeScript, Vite, Tailwind CSS, React Router, Lucide, i18next et Recharts. Playwright couvre les routes et les parcours de démonstration.

- `src/App.tsx` définit les routes et les espaces par rôle.
- `src/data.ts` définit les types, le jeu de données et les règles de disponibilité. `src/store.tsx` persiste les données et la session dans LocalStorage.
- `src/public.tsx`, `src/catalog.tsx`, `src/workspace.tsx`, `src/trips.tsx`, `src/management.tsx` et `src/intelligence.tsx` couvrent les parcours métier.
- `src/ui.tsx` et `src/records.tsx` fournissent les formulaires, dialogues et tableaux réutilisables.
- `src/i18n.ts` initialise i18next. Le français est la langue par défaut et le choix FR/EN est conservé dans LocalStorage.
- `public/photos/` contient les photographies servies localement. `src/media.ts` contient les crédits et licences.

## Sources et crédits des médias

Les descriptions géographiques s’appuient sur l’[Office national marocain du tourisme](https://www.visitmorocco.com/fr/voyage). Les fiches Wikimedia Commons des établissements photographiés sont accessibles dans **À propos → Crédits des médias** et dans [src/media.ts](src/media.ts). Les photographies sont redimensionnées ou recadrées à l’affichage. Chaque fiche indique l’auteur et la licence Creative Commons. Les images d’autocar et de terrains documentent des exemples visuels au Maroc.

Le nom du Four Seasons Hotel Rabat at Kasr Al Bahr a été vérifié auprès de l’établissement. [Fiche officielle](https://press.fourseasons.com/rabat/hotel-facts/)

Les vidéos [Morocco – Kingdom of Light](https://www.youtube.com/watch?v=nzD3e3Qr7g8) et [Morocco – Kingdom of Football](https://www.youtube.com/watch?v=JQvzrOvuJfw) sont publiées par Visit Morocco. Le lecteur officiel est chargé à la demande et un lien direct reste disponible.

## Limites et perspectives

Cette authentification locale est simulée et ne constitue pas une authentification sécurisée de production. Les identifiants de test sont lisibles dans le navigateur. Les données restent dans le profil du navigateur et sont partagées entre les rôles de cette même instance. Aucun paiement, envoi de message, contrat, vérification de prestataire ou réservation réelle n’est effectué. Les tarifs, disponibilités, distances, paiements et relations commerciales sont fictifs. Le moteur de recommandation déterministe utilise les données locales, sans modèle IA.

Pour une version opérationnelle, prévoir une API avec contrôle des accès, un stockage multi-utilisateur, un calendrier de disponibilités avec contrôle concurrent des réservations et un parcours de paiement relié à des prestataires contractualisés.
