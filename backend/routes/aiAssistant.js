const express = require('express');
const router = express.Router();
const pool = require('../db');

// Assistant IA QR Time basé sur Google Gemini
router.post('/assistant', async (req, res) => {
  try {
    const { prompt, history = [], tenantId, pageContext, language } = req.body;

    if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
      return res.status(400).json({ error: 'La question est obligatoire.' });
    }

    const pTrim = prompt.trim();
    const pLower = pTrim.toLowerCase();

    // Détection légère de la langue (fr par défaut, nl ou en)
    const detectLang = () => {
      if (language === 'nl' || language === 'en' || language === 'fr') return language;
      if (
        pLower.includes('hoe ') || pLower.includes('kiosk-tablet') || pLower.includes('begeleide') ||
        pLower.includes('werknemer') || pLower.includes('aanwezigheidsregister') || pLower.includes('werklocatie')
      ) return 'nl';
      if (
        pLower.includes('how ') || pLower.includes('configure kiosk') || pLower.includes('employee') ||
        pLower.includes('guided access') || pLower.includes('payroll export')
      ) return 'en';
      return 'fr';
    };
    const lang = detectLang();

    // 1. Clé Gemini depuis sales_settings (ou fallback process.env.GEMINI_API_KEY)
    let apiKey = process.env.GEMINI_API_KEY;
    try {
      const settingsRes = await pool.query('SELECT gemini_api_key FROM sales_settings LIMIT 1');
      if (settingsRes.rows.length > 0 && settingsRes.rows[0].gemini_api_key) {
        apiKey = settingsRes.rows[0].gemini_api_key;
      }
    } catch (dbErr) {
      console.warn('[AI Assistant] Impossible de lire la clé depuis sales_settings :', dbErr.message);
    }

    if (!apiKey) {
      const missingKeyMsg = {
        fr: 'Pour activer l’Assistant IA, veuillez configurer la clé Google Gemini dans le panneau d’administration (Paramètres Harvey / Sales). En attendant, consultez le guide visuel des tablettes Kiosk et du mode Accès guidé iPad dans l’onglet ci-dessus.',
        nl: 'Om de AI-assistent te activeren, configureert u de Google Gemini-sleutel in het beheerpaneel (Harvey / Sales-instellingen). Intussen kunt u de visuele gids voor Kiosk-tablets en iPad Begeleide toegang bovenaan raadplegen.',
        en: 'To activate the AI Assistant, please configure the Google Gemini API key in the admin settings (Harvey / Sales Settings). Meanwhile, you can use the visual Kiosk & iPad Guided Access guide tab above.'
      };
      return res.status(200).json({ answer: missingKeyMsg[lang] || missingKeyMsg.fr });
    }

    // 2. Fast-path instantané (<10ms) pour les boutons prédéfinis FR / NL / EN
    const isExactKioskSetup = [
      'Configuration tablette Kiosk',
      'Comment connecter un Kiosk ?',
      'Kiosk-tablet configureren',
      'Configure Kiosk Tablet'
    ].includes(pTrim);

    const isExactScanGuide = [
      'Comment un employé pointe-t-il ?',
      'Hoe klokt een werknemer in?',
      'How does an employee clock in?'
    ].includes(pTrim);

    const isExactExportGuide = [
      'Comment fonctionnent le registre de présence et l’export de paie ?',
      'Hoe werkt het aanwezigheidsregister en de loonexport?',
      'How do the attendance register and payroll export work?'
    ].includes(pTrim);

    const isExactPinBackup =
      pLower === 'pointage par pin' || pLower === 'pin backup' || pLower === 'prikklok met pincode';

    if (isExactKioskSetup) {
      const kioskAnswers = {
        fr: `Pour installer et afficher une borne de pointage (Kiosk) sur tablette ou écran, suivez ces **4 étapes** :

### Étape 1 : Créer le site de travail (OBLIGATOIRE)
Un écran Kiosk ne peut pas être créé tant qu’aucun site physique n’est enregistré :
1. Ouvrez **Sites de travail** dans le menu de gauche (**\/admin/locations**).
2. Cliquez sur **+ Ajouter un site**.
3. Saisissez le nom (ex. *Siège social*, *Entrepôt*, *Chantier*) et l’adresse GPS, puis enregistrez.

### Étape 2 : Ajouter la tablette Kiosk
Une fois votre site créé :
1. Allez dans **Tablettes Kiosk** (**\/admin/qr**).
2. Cliquez sur **+ Nouveau Kiosk**.
3. Nommez le terminal (ex. *Tablette Accueil*) et associez-le au site créé à l’étape 1.
4. (Optionnel) Activez **Autoriser le pointage par PIN** pour les collaborateurs sans smartphone.
5. Cliquez sur **Enregistrer**.

### Étape 3 : Ouvrir le lien sur la tablette
1. Cliquez sur **Copier le lien tablette** dans la liste des Kiosks.
2. Ouvrez ce lien dans Safari (iPad) ou Chrome (Android) : le QR code dynamique se rafraîchit toutes les 5 secondes.

### Étape 4 : Verrouiller l’écran (Mode Kiosk)
- **Sur iPad** : Activez *Réglages -> Accessibilité -> Accès guidé*, ouvrez Safari et appuyez 3 fois sur le bouton latéral puis touchez *Démarrer*.
- **Sur Android** : Activez *Épingler l’application* dans les paramètres de sécurité.`,
        nl: `Volg deze **4 stappen** om een Kiosk-prikklok op tablet of scherm in te stellen:

### Stap 1: Werklocatie aanmaken (VERPLICHT)
Een Kiosk kan niet worden aangemaakt zonder minstens één opgeslagen werklocatie:
1. Open **Werklocaties** in het linkermenu (**\/admin/locations**).
2. Klik op **+ Locatie toevoegen**.
3. Vul de naam (bijv. *Hoofdkantoor*, *Magazijn*, *Werf*) en het adres in en sla op.

### Stap 2: Kiosk-tablet toevoegen
Zodra de locatie is opgeslagen:
1. Ga naar **Kiosk-tablets** (**\/admin/qr**).
2. Klik op **+ Nieuwe Kiosk**.
3. Geef het scherm een naam en koppel de locatie uit stap 1.
4. (Optioneel) Vink **Prikklok met pincode toestaan** aan als back-up.
5. Klik op **Opslaan**.

### Stap 3: Link openen op de tablet
1. Klik op **Tablet-link kopiëren** naast de aangemaakte Kiosk.
2. Open de link in Safari (iPad) of Chrome (Android): de dynamische QR-code wordt elke 5 seconden vernieuwd.

### Stap 4: Scherm vergrendelen (Kioskmodus)
- **Op iPad**: Schakel *Instellingen -> Toegankelijkheid -> Begeleide toegang* in, druk in Safari 3 keer op de Power-knop en tik op *Start*.
- **Op Android**: Schakel *App vastzetten* in via de beveiligingsinstellingen.`,
        en: `Follow these **4 clear steps** to connect a Kiosk clock-in screen on a tablet or display:

### Step 1: Create a Work Location (REQUIRED)
A Kiosk cannot be created until at least one physical site is saved:
1. Open **Work Locations** in the left menu (**\/admin/locations**).
2. Click **+ Add Location**.
3. Enter the site name (e.g. *Headquarters*, *Warehouse*, *Site*) and address, then save.

### Step 2: Add the Kiosk Tablet
Once the location exists:
1. Go to **Kiosk Tablets** (**\/admin/qr**).
2. Click **+ New Kiosk**.
3. Name the terminal and link it to the location from Step 1.
4. (Optional) Enable **Allow PIN Clock-in** as a fallback without a phone.
5. Click **Save**.

### Step 3: Open the Link on the Device
1. Click **Copy Tablet Link** next to the Kiosk.
2. Open it in Safari (iPad) or Chrome (Android): the dynamic QR code refreshes every 5 seconds automatically.

### Step 4: Lock the Screen (Kiosk Mode)
- **On iPad**: Turn on *Settings -> Accessibility -> Guided Access*, open Safari, triple-click the Power button, and tap *Start*.
- **On Android**: Enable *App Pinning* in Security settings.`
      };
      return res.json({ answer: kioskAnswers[lang] || kioskAnswers.fr });
    }

    if (isExactScanGuide) {
      const scanAnswers = {
        fr: `Procédure de pointage pour les employés (sans application à installer) :

1. **Ouvrir l’appareil photo** :
   - L’employé ouvre simplement l’appareil photo standard de son smartphone (iPhone ou Android), sans rien télécharger.

2. **Scanner le QR code dynamique** :
   - Il vise le QR code affiché sur la tablette Kiosk (renouvelé toutes les 5 secondes contre le partage de photos).

3. **Confirmer le pointage** :
   - Il touche la notification web sécurisée, choisit **Entrée**, **Pause** ou **Sortie** et valide. L’heure exacte et la vérification GPS sont enregistrées instantanément.`,
        nl: `Zo klokken medewerkers in (zonder app te installeren):

1. **Camera openen**:
   - De medewerker opent gewoon de standaardcamera van zijn smartphone (iOS of Android). Er hoeft geen app te worden gedownload.

2. **Dynamische QR-code scannen**:
   - Richt de camera op de QR-code op het Kiosk-scherm (die elke 5 seconden ververst als bescherming tegen misbruik).

3. **Registratie bevestigen**:
   - Tik op de beveiligde weblink, kies **Inklokken**, **Pauze** of **Uitklokken** en bevestig. Tijdstip en GPS-controle worden direct opgeslagen.`,
        en: `How employees clock in (with zero app installation):

1. **Open the phone camera**:
   - The employee uses the standard camera on any iPhone or Android device — no app store download required.

2. **Scan the dynamic QR code**:
   - Point the camera at the Kiosk screen. The QR rotates every 5 seconds to prevent photo-sharing fraud.

3. **Confirm attendance**:
   - Tap the link, choose **Clock In**, **Break**, or **Clock Out**, and confirm. Exact time and GPS validation are recorded immediately.`
      };
      return res.json({ answer: scanAnswers[lang] || scanAnswers.fr });
    }

    if (isExactExportGuide) {
      const exportAnswers = {
        fr: `Le registre de présence et l’export de paie fonctionnent ainsi :

1. **Calcul automatique des heures** :
   - Chaque paire Entrée / Sortie et chaque pause sont totalisées automatiquement (heures prestées, heures de nuit, dimanches/jours fériés et heures supplémentaires).

2. **Registre légal conforme (Belgique / UE)** :
   - Dans **Rapports & Pointages** (**\/admin/timesheets**), consultez les présences en direct et l’historique d’audit imutabilisé conforme à l’arrêt **CJUE C-55/18** et aux exigences **SPF Emploi / FOD WASO**.

3. **Export pour votre secrétariat social** :
   - Exportez en un clic les relevés mensuels au format **Excel** ou **CSV** prêts pour **SD Worx, Liantis, Securex, Partena ou Acerta**.`,
        nl: `Zo werkt het aanwezigheidsregister en de loonexport:

1. **Automatische urenberekening**:
   - Alle in-/uitklokkingen en pauzes worden automatisch opgeteld (gewerkte uren, nacht-/zondaguren en overuren).

2. **Conform wettelijk register (België / EU)**:
   - Onder **Urenstaten & Rapporten** (**\/admin/timesheets**) bekijkt u live aanwezigheden en de onwijzigbare audittrail conform **HvJ C-55/18** en **FOD WASO**.

3. **Export voor uw sociaal secretariaat**:
   - Exporteer maandoverzichten met één klik naar **Excel** of **CSV** voor **SD Worx, Liantis, Securex, Partena of Acerta**.`,
        en: `How the attendance register and payroll export work:

1. **Automatic time calculation**:
   - Every Clock In / Clock Out pair and break is totaled automatically (regular hours, night/Sunday hours, and overtime).

2. **Compliant attendance register (Belgium / EU)**:
   - Under **Timesheets & Reports** (**\/admin/timesheets**), view live attendance and the immutable audit trail aligned with **CJEU C-55/18** and **SPF Emploi / FOD WASO** inspections.

3. **Social secretariat payroll export**:
   - Export monthly summaries in **Excel** or **CSV** ready for **SD Worx, Liantis, Securex, Partena, or Acerta**.`
      };
      return res.json({ answer: exportAnswers[lang] || exportAnswers.fr });
    }

    if (isExactPinBackup) {
      const pinAnswers = {
        fr: `Le pointage de secours par code PIN sur tablette :

1. **Activer l’option** :
   - Lors de la création ou de la modification d’un Kiosk, cochez **Autoriser le pointage par PIN**.

2. **Utilisation sur place** :
   - L’écran Kiosk affiche un bouton **Pointage par PIN** permettant aux collaborateurs sans téléphone (ou sans batterie) de saisir leur code employé / PIN personnel.`,
        nl: `Back-up tijdregistratie met pincode op de tablet:

1. **Optie inschakelen**:
   - Vink bij het aanmaken of bewerken van de Kiosk **Prikklok met pincode toestaan** aan.

2. **Gebruik door de medewerker**:
   - Op het Kiosk-scherm verschijnt een knop voor pincode-invoer zodat medewerkers zonder smartphone of met lege batterij kunnen inklokken.`,
        en: `Backup PIN clock-in on the Kiosk tablet:

1. **Enable the option**:
   - When creating or editing a Kiosk, enable **Allow PIN Clock-in**.

2. **Employee usage**:
   - A dedicated PIN button appears on the Kiosk screen so employees without a phone or battery can still clock in securely.`
      };
      return res.json({ answer: pinAnswers[lang] || pinAnswers.fr });
    }

    // 3. Conversations générales via Google Gemini
    const targetLangName = lang === 'nl' ? 'Dutch (Nederlands)' : lang === 'en' ? 'English' : 'French (français)';
    const systemInstructionText = `You are the official QR Time AI Assistant (qrtime.be) for Belgian businesses.
Respond clearly, concisely, and naturally in the user's language (default: ${targetLangName}, and always support French, Dutch, and English).

ABOUT QR TIME:
- B2B smart time & attendance platform designed for Belgium (SPF Emploi / FOD WASO & CJEU C-55/18 compliant).
- Clock-ins use dynamic anti-fraud QR codes refreshing every 5 seconds.
- Employees need NO mobile app: they scan with their standard iPhone or Android camera.
- Optional GPS geofencing validation and Belgian break management.
- Backup PIN clock-in directly on the Kiosk tablet when enabled.
- Automated monthly attendance registers and payroll exports for Belgian social secretariats (SD Worx, Liantis, Securex, Partena, Acerta) + immutable audit log.
- Multi-site support: unlimited work locations and Kiosk screens per company.

IMPORTANT KIOSK RULE:
- Before creating a Kiosk screen (/admin/qr), at least one Work Location must exist (/admin/locations).
- Recommended devices: iPad with Guided Access (Accès guidé / Begeleide toegang), Android tablet with App Pinning, or Smart TV/monitor.

STRICT OUTPUT RULES:
- NEVER use emoji characters.
- NEVER use monospace markdown styling tricks for UI labels.
- Keep answers actionable and concise.`;

    // 4. Historique pour Google Gemini v1beta
    const contents = [];

    if (Array.isArray(history) && history.length > 0) {
      for (const msg of history.slice(-8)) {
        contents.push({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: String(msg.text || msg.content || '') }]
        });
      }
    }

    let userMessageWithContext = pTrim;
    if (pageContext) {
      userMessageWithContext = `[Page context: ${pageContext}]\n${userMessageWithContext}`;
    }

    contents.push({
      role: 'user',
      parts: [{ text: userMessageWithContext }]
    });

    // 5. Appel des modèles Gemini avec fallback
    const modelsToTry = ['gemini-3.6-flash', 'gemini-3-flash-preview', 'gemini-3.5-flash', 'gemini-3.8-flash'];
    let candidateText = null;

    const requestPayload = {
      systemInstruction: {
        parts: [{ text: systemInstructionText }]
      },
      contents: contents,
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 800,
      }
    };

    for (const modelName of modelsToTry) {
      try {
        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 6500);

        const geminiRes = await fetch(geminiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestPayload),
          signal: controller.signal
        });
        clearTimeout(timeout);

        if (geminiRes.ok) {
          const geminiData = await geminiRes.json();
          const text = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text && text.trim()) {
            candidateText = text;
            console.log(`[AI Assistant] Réponse générée via ${modelName}`);
            break;
          }
        } else {
          console.warn(`[AI Assistant] Le modèle ${modelName} a renvoyé le statut ${geminiRes.status}. Essai du modèle suivant...`);
        }
      } catch (callErr) {
        console.warn(`[AI Assistant] Erreur/timeout modèle ${modelName} (${callErr.message}). Essai du modèle suivant...`);
      }
    }

    if (!candidateText) {
      // Fallback intelligent FR / NL / EN si les modèles sont indisponibles
      const isKioskTopic =
        pLower.includes('tablette') || pLower.includes('tablet') || pLower.includes('tv') ||
        pLower.includes('kiosk') || pLower.includes('écran') || pLower.includes('scherm') || pLower.includes('screen');
      const isScanTopic =
        pLower.includes('point') || pLower.includes('scan') || pLower.includes('cam') ||
        pLower.includes('klok') || pLower.includes('clock');
      const isPinTopic =
        pLower.includes('pin') || pLower.includes('téléphone') || pLower.includes('batter') || pLower.includes('phone');

      if (isKioskTopic) {
        const fb = {
          fr: `Pour afficher la borne de pointage sur tablette ou TV :\n\n1. **Créez un site de travail** : dans Sites de travail, ajoutez l’adresse de votre établissement (étape obligatoire).\n2. **Créez le Kiosk** : dans Tablettes Kiosk, cliquez sur + Nouveau Kiosk et sélectionnez votre site.\n3. **Copiez le lien** : ouvrez le lien tablette dans Safari ou Chrome.\n4. **Verrouillez l’écran** : activez l’Accès guidé sur iPad (3 appuis sur le bouton latéral) ou Épingler l’application sur Android.`,
          nl: `Zo stelt u het prikklokscherm in op tablet of tv:\n\n1. **Maak een werklocatie aan** (verplicht) onder Werklocaties.\n2. **Voeg de Kiosk toe** onder Kiosk-tablets en koppel de locatie.\n3. **Kopieer de link** en open die in Safari of Chrome.\n4. **Vergrendel het scherm** via Begeleide toegang (iPad) of App vastzetten (Android).`,
          en: `To display the attendance terminal on a tablet or monitor:\n\n1. **Create a Work Location** first (required) under Work Locations.\n2. **Add a Kiosk** under Kiosk Tablets and link it to your location.\n3. **Open the tablet link** in Safari or Chrome.\n4. **Lock the screen** using Guided Access on iPad or App Pinning on Android.`
        };
        candidateText = fb[lang] || fb.fr;
      } else if (isScanTopic) {
        const fb = {
          fr: `Procédure de pointage des employés :\n\n1. L’employé ouvre l’appareil photo standard de son smartphone.\n2. Il scanne le QR code dynamique affiché sur la tablette.\n3. Il confirme Entrée, Pause ou Sortie : le pointage est enregistré immédiatement avec horodatage et vérification GPS.`,
          nl: `Prikklokprocedure voor medewerkers:\n\n1. De medewerker opent de gewone telefooncamera.\n2. Scant de dynamische QR-code op de Kiosk-tablet.\n3. Kiest Inklokken, Pauze of Uitklokken en bevestigt met directe GPS- en tijdregistratie.`,
          en: `Employee clock-in flow:\n\n1. Open the standard smartphone camera.\n2. Scan the dynamic QR code shown on the Kiosk tablet.\n3. Tap Clock In, Break, or Clock Out to record the timestamp and GPS verification.`
        };
        candidateText = fb[lang] || fb.fr;
      } else if (isPinTopic) {
        const fb = {
          fr: `Pointage de secours par code PIN sur tablette :\n\n1. Activez l’option Autoriser le pointage par PIN dans les réglages du Kiosk.\n2. Sur l’écran Kiosk, l’employé touche le bouton dédié et saisit son code PIN personnel.`,
          nl: `Back-up inklokken met pincode op de tablet:\n\n1. Schakel Prikklok met pincode toestaan in bij de Kiosk-instellingen.\n2. De medewerker voert zijn persoonlijke pincode rechtstreeks op het Kiosk-scherm in.`,
          en: `Backup PIN clock-in on tablet:\n\n1. Enable Allow PIN Clock-in in the Kiosk settings.\n2. The employee uses the PIN button on the Kiosk screen and enters their assigned PIN.`
        };
        candidateText = fb[lang] || fb.fr;
      } else {
        const fb = {
          fr: 'Je suis à votre disposition pour toute question concernant la configuration du pointage, les tablettes Kiosk, les rapports de présence ou la gestion de votre équipe. Comment puis-je vous aider ?',
          nl: 'Ik help u graag verder met vragen over tijdregistratie, Kiosk-tablets, aanwezigheidsrapporten of personeelsbeheer. Waarmee kan ik u helpen?',
          en: 'I am here to help with configuring time tracking, Kiosk tablets, attendance reports, or team management. What would you like to know?'
        };
        candidateText = fb[lang] || fb.fr;
      }
    }

    // Suppression stricte de tout caractère emoji
    const cleanAnswer = candidateText
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F000}-\u{1F2FF}\u{1F900}-\u{1F9FF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{2300}-\u{23FF}\u{2B50}\u{2B55}]/gu, '')
      .trim();

    return res.json({ answer: cleanAnswer });
  } catch (err) {
    console.error('[AI Assistant] Erreur interne :', err);
    return res.status(500).json({
      error: 'Erreur lors du traitement par l’assistant IA.',
      details: err.message
    });
  }
});

module.exports = router;
