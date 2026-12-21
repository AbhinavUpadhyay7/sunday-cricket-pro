# Sunday Cricket Pro

Mobile-first, sunlight-readable React + Vite + Tailwind CSS web app for Sunday & gully cricket scoring with automatic `localStorage` persistence.

## Project Structure
```text
sunday-cricket-pro/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── public/
│   └── favicon.svg
└── src/
    ├── main.jsx
    ├── index.css
    ├── App.jsx
    ├── utils/
    │   ├── storage.js
    │   └── cricketLogic.js
    └── components/
        ├── Header.jsx
        ├── BottomNav.jsx
        ├── MatchSetup.jsx
        ├── LiveScorer.jsx
        ├── Scorecard.jsx
        ├── ResultsTab.jsx
        ├── StatsTab.jsx
        └── Modals.jsx
```

## Rules Implemented
- **Editable Team A & Team B Names** (in setup & mid-match)
- **Toss Section at the Top** (Who won toss + Bat/Bowl 1st)
- **1D & 2D**: Legal ball, adds 1 or 2 runs, **same batsman keeps strike**
- **6 (OUT)**: No 6 runs — hitting 6 counts as OUT (0 runs, legal ball, wicket to bowler)
- **No Last Man**: Team is All Out at `Players - 1` wickets
- **NB + Run Out**: Counts as a **legal ball**, adds **only +1 NB run**, records Run Out
- **Bowler Tracking, Auto Strike Rotation, Full Undo, Results History & Career Stats**

## Run Locally
```bash
npm install
npm run dev
```

## Build for Production
```bash
npm run build
```

---
**Developed by Abhinav**
