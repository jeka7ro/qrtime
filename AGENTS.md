# Agent Rules — QR Time (Belgia)

## 1. KARPATHY GUIDELINES (REGULI OBLIGATORII DE CODARE ȘI COMPORTAMENT)
Derivare din `.agents/skills/karpathy-guidelines/SKILL.md`:

1. **Think Before Coding:** Nu presupune și nu ascunde confuzia. Declară presupunerile explicit înainte de implementare. Dacă există mai multe interpretări sau abordări mai simple, prezintă-le și întreabă înainte de a alege tacit.
2. **Simplicity First:** Cod minim care rezolvă problema. Fără funcționalități speculative, fără abstracții pentru cod folosit o singură dată, fără configurabilitate necerută.
3. **Surgical Changes:** Atinge exclusiv ce este necesar pentru cerință. Nu „îmbunătăți” cod, comentarii sau formatare adiacentă. Curăță doar importurile/variabilele devenite nefolosite din cauza modificărilor tale.
4. **Goal-Driven Execution:** Transformă cerințele în criterii verificabile (teste, build, măsurători DOM/Playwright) și verifică până la confirmare.

## 2. IERARHIA DE PRIORITATE DESIGN UI/UX (APPLE SKILLS = PRIORITATE MAXIMĂ)
La orice decizie de design, layout, componentă, interacțiune, revizuire UI/UX sau audit, se aplică strict următoarea ordine de prioritate:

1. **PRIORITATE MAXIMĂ (Tier 1) — Apple Design Skill (`.agents/skills/apple-design/SKILL.md`):**
   - Guvernează estetica, arhitectura vizuală, ierarhia, Apple Human Interface Guidelines (HIG), accesibilitatea (contrast minim 4.5:1 text normal / 3:1 text mare, ținte tactile 44×44pt), Dark Mode, modale/sheets, navigare iOS Safari / iPadOS Kiosk / macOS, feedback, writing și rafinamentul non-generic (Craft & Delight).
   - Se citește obligatoriu `SKILL.md` + referințele relevante din `.agents/skills/apple-design/references/` înainte de orice decizie sau review de design. În orice conflict estetic sau de UX cu alte tipare generice, **Apple Design Skill câștigă**.
2. **PRIORITATE 2 (Tier 2) — Vercel Web Interface Guidelines (`.agents/skills/web-design-guidelines/SKILL.md` & `references/command.md`):**
   - Guvernează regulile stricte Web & iOS Safari: `font-size >= 16px` pe `<input>` / `<select>` pe mobil (anti auto-zoom), aliniere cursor/line-height în input-uri, `min-w-0` pe copii flex/grid (protecție text multilingv FR/NL/EN/DE), `touch-action: manipulation`, `overscroll-behavior: contain` în modale, `tabular-nums` pe cifre/tarife, `focus-visible`, ARIA & HTML semantic.
3. **PRIORITATE 3 (Tier 3) — Frontend Design & Design System (`.agents/skills/frontend-design/SKILL.md` & `.agents/skills/design/SKILL.md`):**
   - Guvernează compoziția vizuală distinctivă și convențiile tehnice ale aplicației (variabile CSS `--color-primary` per tenant, tabele admin cu paginare/sortare/totaluri/export Excel).

## 3. REGULI DE DEBUGGING, TESTARE HEADLESS ȘI VERIFICARE FINALĂ
- **Systematic Debugging (`.agents/skills/systematic-debugging/SKILL.md`):** NICIODATĂ fixuri pe ghicite. Identifică cauza rădăcină înainte de a propune sau aplica orice reparație.
- **Webapp Testing Real (`.agents/skills/webapp-testing/SKILL.md` + `references/mobile-viewport-checklist.md`):** Pentru orice modificare UI, pornește browser headless real (Playwright / Chrome CDP), emulează ecranele de mobil (`320px` iPhone SE, `375px` iPhone Mini, `390px` iPhone 16, `430px` Pro Max) și desktop, deschide toate modalele afectate și verifică matematic DOM-ul (`getBoundingClientRect()`, `scrollWidth <= clientWidth`, `lineHeight`, `padding`, fără text tăiat sau pe 2 rânduri în butoane/badge-uri) înainte de a răspunde.
- **Verification Before Completion (`.agents/skills/verification-before-completion/SKILL.md`):** Nicio afirmație de finalizare sau succes fără dovadă proaspătă din rularea comenzilor de verificare/test/build în runda curentă.

## 4. CONSTRÂNGERI STRICTE ALE PROIECTULUI (NENEGOCIABILE)
- **NICIODATĂ BUTOANE SAU BADGE-URI PE 2 RÂNDURI:** Orice buton, badge, tag, pastilă sau element interactiv (în tabele, carduri, header-e) trebuie să rămână obligatoriu pe un singur rând (`whitespace-nowrap shrink-0`). Format tarife în tabele: `9.90 € / angajat` (sau formatul configurat pe un singur rând).
- **FĂRĂ FONTURI ROBOTIZATE ȘI FĂRĂ EMOJI:** Este strict interzisă folosirea `font-mono` și a caracterelor emoji oriunde în aplicație (UI, butoane, texte, notificări). Se folosesc exclusiv iconițe SVG/Lucide.
- **DESIGN SYSTEM (ROUNDED CORNERS):** Butoanele, pastilele și input-urile au colțuri rotunjite (`rounded-full`), cardurile și modalele `rounded-2xl`. Fără stil pătrățos și fără modificări de design/layout fără acordul utilizatorului.
- **FĂRĂ NOTIFICĂRI NATIVE DE BROWSER:** Este strict interzisă folosirea `alert()`, `confirm()`, `prompt()`. Se folosesc exclusiv componente UI custom (Toast, ConfirmModal).
- **FĂRĂ GIT PUSH:** Nu se execută niciodată `git push` fără permisiunea expresă a utilizatorului.
- **INTERZISĂ INTRODUCEREA DE DATE MOCK ÎN BAZA DE DATE:** Este strict interzisă inserarea de tenanți falși, persoane inventate, emailuri/telefoane/firme fabricate în baza de date. Testarea API se face exclusiv cu mocking izolat în memorie (unit tests).
- **LIMITARE LA FOLDERUL CURENT (WORKSPACE):** Agentul citește, scrie și rulează comenzi exclusiv în folderul rădăcină al acestui workspace și sub-folderele lui.
