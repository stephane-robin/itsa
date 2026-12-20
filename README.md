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

## Changement dans la base

Pour changer *toujours* il faut se rendre sur supabase SQL Editor pour récupérer son id puis procéder au changement en exmcutant les commandes :

```sql
select id, french, german, article
from public.words
where lower(french) = 'toujours';
```

```sql
update public.words
set french = 'toujours (stets)'
where id = 12;
```