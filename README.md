# 📊 Macro Dashboard

> Analyse comparative d'indicateurs macroéconomiques mondiaux — projet personnel issu d'un cours de macroéconomie à l'ESGI (2024).

**[→ Voir la démo en ligne](https://macro-dashboard-lois.vercel.app)**

---

## Contexte

Lors de mon cours de macroéconomie à l'ESGI, j'ai voulu aller au-delà des supports théoriques en construisant une analyse comparative sur données réelles. L'objectif était de visualiser comment les grandes crises — bulle internet (2001), subprimes (2008), pandémie Covid (2020) — se sont répercutées différemment selon les pays, et d'identifier les trajectoires structurelles qui en résultent.

## Données

- **Source** : [World Development Indicators](https://databank.worldbank.org/source/world-development-indicators) (Banque Mondiale) + [FMI](https://www.imf.org/en/Data)
- **Pays** : France, Allemagne, États-Unis, Japon, Brésil, Chine, Inde, Royaume-Uni
- **Période** : 2000–2023 (données 2023 partiellement estimées)
- **Indicateurs** : PIB/habitant (USD courants), Inflation (%), Chômage (%)

## Fonctionnalités

- Toggle thème clair / sombre (persisté en localStorage)
- Série temporelle interactive avec sélection multi-pays
- Comparaison annuelle via slider d'année
- KPIs avec variation année sur année
- 4 conclusions analytiques tirées de l'étude

## Stack

- **React 18** + Vite
- **Chart.js 4** + react-chartjs-2
- CSS Modules (zéro dépendance UI)
- Déployé sur **Vercel**

## Installation

```bash
git clone https://github.com/LoisJeremieMounkala/macro-dashboard
cd macro-dashboard
npm install
npm run dev
```

## Déploiement Vercel

```bash
npm run build
# Push sur GitHub → connecter le repo à vercel.com
# Framework preset : Vite — Build : npm run build — Output : dist
```

## Conclusions clés

| Thème | Constat |
|---|---|
| Divergence PIB | USA +120%, Chine +1 270% entre 2000 et 2023 |
| Choc inflationniste 2022 | Jusqu'à 9,1% au Royaume-Uni, 5,9% en France |
| Chômage structurel | L'Allemagne seul grand pays à baisser durablement (11% → 3%) |
| Décennie chinoise | PIB/hab. × 13,7 en 23 ans, inflation maîtrisée |

---

*Projet portfolio — [Loïs-Jérémie Mounkala](https://online-cv-lois.vercel.app)*