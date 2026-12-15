# Changelog

Toutes les évolutions notables de ce dépôt sont listées ici.

Format : [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) · Versionnage : [SemVer](https://semver.org/lang/fr/).

## [Unreleased]

### Added
- Écran « Mon profil » ouvert depuis le nom dans le menu : informations personnelles modifiables, vérification en deux étapes, changement du mot de passe, sites de rattachement et historique d'activité.
- Pages protégées par rôle : accueil selon le rôle, pages « Accès refusé » et « Page introuvable », message quand l'API refuse une action.
- Écran de connexion en deux étapes (mot de passe puis code MFA), messages pour compte bloqué ou désactivé, redirection des apiculteurs vers l'application mobile.
- Session en mémoire, restauration par cookie HttpOnly, intercepteur avec rafraîchissement du jeton, pages protégées et déconnexion.
- Tests de bout en bout Playwright (`npm run e2e`).
- Socle Angular 22 : TypeScript strict, routage lazy, locale française, proxy `/api` vers le backend.
- Jetons de la charte graphique, polices auto-hébergées, icônes SVG.
- Layout avec menu par rôle (coordinateur, gestionnaire, administrateur) et composants de base : bouton, badge de statut, carte KPI.
- ESLint, Prettier et tests Vitest.
- Structure du dépôt, conventions Git, workflows de contrôle des PR, de sécurité et de release.
