# Plan d'Amélioration UX/UI - DagBot Arena V2

Ce document propose une refonte UX/UI complète pour l'application DagBot Arena afin de s'aligner sur des standards premium "Apple Design 2026", en utilisant un thème sombre sophistiqué et du glassmorphism.

## 1. Objectif et Vision
L'interface actuelle manque de cohérence visuelle et d'un effet "Waouh". L'objectif est de transformer l'expérience utilisateur pour qu'elle reflète la puissance des débats IA qui s'y déroulent. 
La nouvelle direction artistique s'appuie sur :
- **Thème Sombre Profond** : Fond `Obsidian Black` (#0A0A0A).
- **Glassmorphism Premium** : Cartes translucides (`bg-background/30 backdrop-blur-xl`), bordures subtiles (`border-white/10`), et ombres douces.
- **Palette de Couleurs** : 
  - Primaire : `Electric Blue` (#007BFF) pour les actions principales et les éléments "actifs".
  - Secondaire : `Bronze Gold` (#D4AF37) pour les accents et les badges.
- **Typographie** : Utilisation de la police `Inter` avec un fort contraste de graisses (Titres en ExtraBold, textes secondaires en Medium).
- **Micro-interactions** : Animations fluides au survol, indicateurs de frappe animés, et transitions douces.

## 2. Maquettes Générées (Design System)
Un projet Stitch (ID: `6321611247063091501`) a été créé avec les 3 écrans clés suivants :

1. **Home Page** : Nouvelle structure avec une barre latérale d'historique classée chronologiquement, un Hero Header percutant (titre biseauté Electric Blue), et un carrousel horizontal pour les "Quick Starts" (Templates).
   - *Lien direct de maquette* : [Voir Home Page](https://lh3.googleusercontent.com/aida/AOfcidWdGWTyThDe1CXqFk1-hUAstJfIilLc9Iw0iNEDeKzwWyWDxvWm0UTq7fkDnx_RMd8oKW_9foAaP5F5MNmxx8M9Z-4_LZdar9zWZxIjd-_IjzAkbWn9-xh_6j60R8qDpBgZUr-hfjpNVoYkLFcjX3JtwctEyAqfD0YjhGn6LlPqB-vk6xWdxJt3VApGMgHadSl0SsJxnX-nHMSj8pMCXU_LSqNBeBa5XJCayhSACj4o9RYi-W7NLpwSiQ)

2. **Configuration du Débat (Setup)** : Formulaire centralisé et épuré. Titres d'inputs en capitales espacées, grille de sélection de personas avec un feedback visuel fort (bordure bleue + icône "check"), et panneau de configuration LLM intégré de manière élégante par persona.
   - *Lien direct de maquette* : [Voir Setup Screen](https://lh3.googleusercontent.com/aida/AOfcidWLprulYMSdrMK_CJGOcG_UYPyZluDwRtNjSgvC08Zad7jGJaPAzfFyGBfiyrxQJRKSo_h-Ra_9wczdHxlkQHr1-1ad2bhYJ6IEI1CAZ_JxY645c5xI1uXAJRx9fttySWPijeEBMXpVV-QvUjGI8Ra9tt08dFhPr5O4WLO-9B8fRei-DXdv07YEXIsNTjMTTF4D4nA3GVWbxUSPFSCM9tiakcTlvvm_ZeVkrLQQ75hyo3Mg9Rh4MavfDYA)

3. **Arena Active** : Top bar avec boutons d'actions contextuels. Bandeau horizontal des participants avec anneau lumineux pour le "speaker" actif. Espace de chat de 65vh, bulles de dialogue façon "Glass Card" pour l'IA et "Solid Blue" pour l'humain. Une barre de saisie d'intervention humaine flottante en bas. Un panneau latéral droit "Analytics" réorganisé.
   - *Lien direct de maquette* : [Voir Active Arena](https://lh3.googleusercontent.com/aida/AOfcidVTYCESXwYgyYCk3F9lOOFz3Y4PRrkVKqaEUIUTcBMRdbbXUKBEkn6EgIaLotccWNr6VIeahWl31Cz5zEWzlYx9RPClvrYMIiOkSP9q_kM55m4nEg5zRc52DIf3l8Y4DRUCRAT9ozieVit2TKMKHk_Dfcet41coGjEsLbyALEUK_p81Nc8ZXLagQ_RXqKO5wVkfcA2ZzwgbSmeiYWXsOmOgj6jIPRcWKbzaDGIUgRB5chaCQqrAWrHm4yQ)

## 3. Liste des Changements Techniques Proposés

### A. Core CSS & Utils (`index.css` & `lib/utils.ts`)
- [MODIFY] `index.css` : Ajustement fin des variables de couleur HSL pour figer l'`Obsidian Black` (`--background: 0 0% 4%`) et nettoyer les dépendances obsolètes.
- [MODIFY] `index.css` : Amélioration des classes utilitaires `.glass-card` et ajout d'animations clés comme `.typing-dot`.

### B. Composants de Layout (`App.tsx` & `HistorySidebar.tsx`)
- [MODIFY] `App.tsx` : Amélioration du Hero section de la page Home. Intégration d'effets de gradients sur le titre.
- [MODIFY] `App.tsx` : Placement de la barre de statistiques (Total débats, Messages) au pied de la Home.
- [MODIFY] `HistorySidebar.tsx` : Restructuration visuelle de l'historique avec groupement par date (Aujourd'hui, Hier) avec des styles plus subtils (effet blur en background) et indicateurs textuels (ex: 3 Personas).

### C. Composants de Configuration (`DiscussionSettings.tsx`, `TemplateSelector.tsx`, `PersonaSelector.tsx`)
- [MODIFY] `TemplateSelector.tsx` : Transformation en "Horizontal Scroll" Cards avec badge de catégorie et icônes emoji pour un accès rapide.
- [MODIFY] `PersonaSelector.tsx` : Affinage de la carte sélectionnée avec un anneau Electric Blue et icône de check animée.
- [MODIFY] `DiscussionSettings.tsx` : Espacement amélioré, labels en majuscules discrètes (`uppercase tracking-widest text-[10px] opacity-60`). Remplacement du bouton Start classique par un grand bouton lumineux `glowing CTA`.
- [MODIFY] `LLMConfigForm.tsx` : Intégration des dropdowns avec un background translucide et mise en valeur du slider de température (accent Bronze Gold si possible, ou Electric Blue standard).

### D. La "Arena" et l'Intervention Humaine (`ArenaLayout.tsx`, `HumanIntervention.tsx`, `DebateAnalytics.tsx`)
- [MODIFY] `ArenaLayout.tsx` : Déplacement des avatars dans un "Participant Strip" en haut, et création d'un style asymétrique premium pour les bulles de chat (IA à gauche façon Glassmorphism, Humain à droite façon Solid Block).
- [MODIFY] `HumanIntervention.tsx` : Refonte en barre de saisie flottante (pill-shaped) incrustée en bas de l'écran, similaire à l'interface d'un macOS spotlight ou de l'app Messages d'Apple.
- [MODIFY] `DebateAnalytics.tsx` : Nettoyage des cartes de statistiques de la barre latérale pour correspondre à la mockup Stitch (police monospace text-[10px] pour les labels).

## 4. Plan de Vérification
Cette implémentation est purement visuelle et n'impacte pas la logique métier (Backend/Endpoints).

### Vérification Manuelle
1. Lancer le frontend (`npm run dev`) via `Cmd/start_frontend.sh`.
2. Utiliser l'outil `browser_subagent` pour naviguer sur la Home Page et capturer l'esthétique du dark mode.
3. Créer un nouveau débat pour valider la fluidité du `DiscussionSettings` et la sélection de personas.
4. Lancer le débat et s'assurer que l'`ArenaLayout` affiche correctement les bulles chat et la barre d'intervention humaine sans débordement, et avec les bonnes animations (pulse, ring).

---
> [!IMPORTANT]
> **Revue Utilisateur Requise** : L'implémentation de cette refonte va modifier significativement les composants du dossier `Code/Frontend/src/components/debate/`. Veuillez valider cette proposition avant que je passe à l'étape d'exécution.
