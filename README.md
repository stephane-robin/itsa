# Itsa — vocabulaire allemand

Appli personnelle React (Vite) + Supabase pour apprendre le vocabulaire allemand,
avec la couleur du genre comme aide-mémoire :
**rouge = der**, **jaune = die**, **noir = das**, **gris = sans genre** (verbe, adjectif, nom saisi sans article).

## Fonctionnalités

- Tableau de bord : nom de l'appli, date du jour en allemand, phrase du jour (100 phrases, une par jour en boucle).
- Formulaire « Nouveau mot » : le genre est détecté uniquement à partir de `der`, `die` ou `das` en minuscules en tête du mot allemand.
- Quiz de 30 mots : le mot français s'affiche, tu réponds en allemand. **L'article est exigé** pour les noms.
  Majuscules ignorées ; `u`, `a`, `o`, `ss` acceptés à la place de `ü`, `ä`, `ö`, `ß`.
- Pourcentage de chaque quiz enregistré, et réussite globale affichée en permanence dans l'en-tête.
- Révision de 50 mots : clic sur le mot → traduction dans sa pastille de couleur → bouton « Modifier » pour corriger.

## Structure

```
src/
  domain/      logique pure (genre, correction, tirage, stats, dates), testée par Vitest
  services/    accès à Supabase (seul endroit qui parle à la base)
  context/     StatsContext : réussite globale partagée par toutes les pages
  components/  Header, PhraseDuJour, WordForm, GenderPill, RevisionCard
  pages/       Dashboard, Quiz, Revision
supabase/
  schema.sql           tables + droits d'accès
  seed_phrases.sql     les 100 phrases (généré par `npm run seed`)
  phrases_du_jour.json source des phrases
tests/domain.test.js
```

## Mise en route

### 1. Prérequis
- Node.js 20 ou plus récent (version LTS) : https://nodejs.org
- Git et un compte GitHub
- Un compte Supabase (gratuit) : https://supabase.com
- Un compte Vercel (gratuit, connexion avec GitHub) : https://vercel.com

### 2. Installer le projet en local
```bash
cd itsa
npm install
npm test          # 17 tests du domaine
```

### 3. Créer la base Supabase
1. Sur Supabase : **New project** (choisis la région Frankfurt, la plus proche).
2. Menu **SQL Editor** → **New query** → colle le contenu de `supabase/schema.sql` → **Run**.
3. Nouvelle requête → colle `supabase/seed_phrases.sql` → **Run** (100 phrases insérées).
4. Récupère l'**URL du projet** et la **clé publishable** (ou « anon ») dans
   **Project Settings → API Keys / Data API**.

### 4. Brancher l'appli
```bash
cp .env.example .env
# édite .env avec ton URL et ta clé
npm run dev
```
Ouvre http://localhost:5173.

### 5. Mettre en ligne (Vercel)
```bash
git init
git add .
git commit -m "Itsa v1"
# crée un dépôt vide sur GitHub, puis :
git remote add origin https://github.com/<toi>/itsa.git
git push -u origin main
```
Sur Vercel : **Add New → Project** → importe le dépôt `itsa` →
dans **Environment Variables**, ajoute `VITE_SUPABASE_URL` et `VITE_SUPABASE_KEY` → **Deploy**.
Ensuite, chaque `git push` redéploie automatiquement. (`vercel.json` gère les adresses /quiz et /revision.)

Netlify fonctionne aussi : `public/_redirects` est déjà prêt.

## À savoir

- **Pause Supabase** : un projet gratuit peu utilisé pendant 7 jours est mis en pause.
  Les données sont conservées ; il suffit de cliquer sur **Resume project** dans le tableau de bord Supabase.
- **Sécurité** : pas encore d'authentification, donc n'importe qui connaissant l'adresse de l'appli
  pourrait ajouter des mots. Garde l'adresse pour toi. La suppression des résultats est déjà interdite.
- **Modifier les phrases** : édite `supabase/phrases_du_jour.json`, lance `npm run seed`,
  puis exécute à nouveau `seed_phrases.sql` dans Supabase (les phrases existantes sont mises à jour).

## Étape suivante : la gestion d'accès
Activer Supabase Auth (connexion par e-mail), puis dans `schema.sql` remplacer le rôle `anon`
par `authenticated` dans les `grant` et les `policy`. Le reste du code ne change pas.
