# Plan de Refonte UI/UX - D2 Arena

Ce document détaille la stratégie et l'état d'avancement de la refonte complète de l'interface utilisateur, visant un standard premium "Dark Mode" (inspiré de Linear/Vercel) et corrigeant les défauts critiques identifiés lors de l'audit.

## Calendrier d'Exécution

### Phase 1 : Correctifs Critiques & Nettoyage (Immédiat)
- [x] **Suppression du Halo Orange** : Identification et retrait du Bronze Gold dans `index.css`.
- [x] **Redressement des Textes** : Remplacement systématique de `text-[10px]` par `text-xs` (12px min).
- [x] **Unification Export** : Suppression des doublons et intégration dans le header/barre d'outils.
- [x] **Réorganisation Arena** : Déplacement de la barre d'intervention humaine en bas (fixe).

### Phase 2 : Refonte de l'Arena (Premium Dark Mode)
- [x] **Header Collant** : Nouveau bandeau avec titre, analytics et contrôles unifiés.
- [x] **Contrôles Groupés** : Fusion du mode spectateur, résumé et tour suivant dans une zone cohérente.
- [x] **Effets Glassmorphism** : Application de flous et bordures subtiles sur les cartes et sidebars.
- [x] **Animation "Thinking"** : Pulse bleu électrique fluide pour l'état de réflexion IA.

### Phase 3 : Home & Setup Experience
- [x] **Hero Section** : Nouveau gradient, contraste amélioré et CTA éclatant.
- [x] **Stats Réelles** : Création de l'endpoint `/api/stats` et affichage dynamique (Débats, Messages, Personas).
- [x] **Flow Stepper** : Mise en place d'un tunnel en 3 étapes (Contexte -> Mode -> Personas).
- [x] **Checking Backend** : Indicateur de connexion et blocage préventif des actions si hors ligne.

### Phase 4 : Accessibilité & Polissage
- [x] **Aria Labels** : Ajout des labels manquants sur les boutons d'icones (Analytics, Export).
- [x] **Typographie** : Harmonisation via Inter et JetBrains Mono.
- [ ] **Walkthrough Vidéo** : Génération d'un aperçu via MCP Remotion (Optionnel).

## Preuve de Travail & Validation
- [x] Linting et Typage validés.
- [x] Vérification de la responsive sur Desktop/Mobile.
- [x] Suppression totale des artefacts orange.
