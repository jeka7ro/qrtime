import React, { useState, useEffect } from 'react';
import { 
  TabletSmartphone, 
  X, 
  Settings, 
  Sun, 
  Power, 
  CheckCircle2, 
  Copy, 
  Sparkles,
  KeyRound,
  Smartphone,
  ScanLine,
  Tv,
  CheckCheck
} from 'lucide-react';
import { useTranslation } from '../utils/i18n.jsx';

const GUIDE_TEXTS = {
  fr: {
    ipad: `Configuration iPad QR (Accès guidé / Guided Access)

Si vous utilisez un iPad (Pro, Air ou standard), c'est idéal ! Apple propose nativement l'Accès guidé, qui verrouille l'iPad uniquement sur l'écran de pointage. Les employés ne peuvent pas quitter la page ni accéder aux photos, e-mails ou autres applications.

Étape 1 : Activer la fonction dans Réglages
1. Ouvrez Réglages (Settings) sur l'iPad.
2. Allez dans Accessibilité (Accessibility).
3. Touchez Accès guidé (Guided Access) et activez l'interrupteur (vert).
4. Dans Réglages des codes, choisissez un code PIN à 4 chiffres (ex. : 1234).

Étape 2 : Empêcher l'extinction de l'écran
1. Dans le même menu Accès guidé, cherchez Verrouillage automatique (Display Auto-Lock).
2. Choisissez Jamais (Never).

Étape 3 : Verrouiller l'écran sur QR Time
1. Ouvrez Safari sur l'iPad et chargez le lien de votre Kiosk.
2. Appuyez rapidement 3 fois sur le bouton physique d'alimentation (Power).
3. Touchez Démarrer en haut à droite.

Pour quitter le mode verrouillé :
Appuyez de nouveau 3 fois rapidement sur le bouton Power, saisissez le code PIN puis touchez Fin (End).`,
    android: `Configuration tablette Android (Épinglage d'application / App Pinning)

Sur toute tablette Android (Samsung Galaxy Tab, Lenovo, Xiaomi, etc.) :

Étape 1 : Activer l'épinglage d'écran (App Pinning)
1. Ouvrez Paramètres -> Sécurité et confidentialité (ou Écran de verrouillage).
2. Recherchez « Épinglage d'application » (App Pinning / Épingler les fenêtres) et activez l'option.
3. Cochez « Demander le code PIN/mot de passe avant de désépingler ».

Étape 2 : Garder l'écran allumé
1. Dans Paramètres -> Affichage -> Mise en veille de l'écran.
2. Choisissez la durée maximale (ou branchez la tablette sur secteur et activez « Rester activé pendant la charge » dans les Options développeur).

Étape 3 : Épingler le navigateur sur le QR code
1. Ouvrez Google Chrome sur la tablette et accédez au lien Kiosk.
2. Ouvrez la vue Applications récentes.
3. Touchez l'icône Chrome en haut de l'aperçu et sélectionnez « Épingler cette application ».`,
    tv: `Configuration Smart TV ou PC / Mini PC

Si vous installez un Smart TV ou un écran relié à un mini PC / ordinateur à l'entrée :

Étape 1 : Ouvrir le navigateur du téléviseur
1. Ouvrez l'application Web Browser (LG webOS, Samsung Tizen ou Android TV).
2. Saisissez le lien de votre Kiosk QR Time.

Étape 2 : Plein écran (Full Screen)
1. Cliquez sur l'icône Plein écran dans le navigateur TV ou appuyez sur F11 sur un clavier PC.
2. Désactivez la mise en veille automatique (Eco Standby) dans les paramètres du téléviseur.`,
    employee: `Comment les employés pointent (sans aucune application à installer)

1. L'employé ouvre l'appareil photo natif de son smartphone (iPhone ou Android).
2. Il vise le QR code dynamique affiché sur la tablette Kiosk.
3. Un lien web apparaît à l'écran : il appuie dessus.
4. Il choisit « Entrée » (à l'arrivée) ou « Sortie » (au départ).
5. Le pointage est enregistré instantanément avec horodatage et vérification GPS !

Si un employé n'a pas son téléphone :
Il peut utiliser le bouton « Pointage par PIN » directement sur l'écran de la tablette.`
  },
  nl: {
    ipad: `iPad QR-instellingen (Begeleide toegang / Guided Access)

Hebt u een iPad (Pro, Air of standaard), dan is dat ideaal! Apple biedt standaard Begeleide toegang, waarmee de iPad uitsluitend op het prikklokscherm wordt vergrendeld. Medewerkers kunnen de pagina niet verlaten en geen foto's, e-mails of andere apps openen.

Stap 1: Schakel de functie in via Instellingen
1. Ga naar Instellingen (Settings) op de iPad.
2. Kies Toegankelijkheid (Accessibility).
3. Tik op Begeleide toegang (Guided Access) en zet de schakelaar aan.
4. Kies onder Toegangscode-instellingen een 4-cijferige pincode (bijv. 1234).

Stap 2: Voorkom dat het scherm uitschakelt
1. Zoek in hetzelfde menu Begeleide toegang naar Automatisch slot (Display Auto-Lock).
2. Kies Nooit (Never).

Stap 3: Vergrendel het scherm op QR Time
1. Open Safari op de iPad en ga naar uw Kiosk-link.
2. Druk 3 keer snel op de fysieke aan/uit-knop (Power).
3. Tik rechtsboven op Start.

Vergrendelde modus verlaten:
Druk opnieuw 3 keer snel op de aan/uit-knop, voer de pincode in en tik linksboven op Stop (End).`,
    android: `Android-tablet instellen (App vastzetten / App Pinning)

Op elke Android-tablet (Samsung Galaxy Tab, Lenovo, Xiaomi, enz.):

Stap 1: App vastzetten inschakelen
1. Open Instellingen -> Beveiliging en privacy (of Vergrendelscherm).
2. Zoek naar 'App vastzetten' (App Pinning / Vensters vastzetten) en activeer dit.
3. Schakel 'Pincode of wachtwoord vragen voor losmaken' in.

Stap 2: Scherm ingeschakeld houden
1. Ga naar Instellingen -> Scherm -> Schermtime-out.
2. Kies de langste duur (of sluit de tablet aan op netstroom en activeer 'Scherm aan tijdens opladen' bij Opties voor ontwikkelaars).

Stap 3: Browser vastzetten op de QR-code
1. Open Google Chrome op de tablet en open de Kiosk-link.
2. Open het overzicht Recente apps.
3. Tik op het Chrome-icoon bovenaan het venster en kies 'Deze app vastzetten' (Pin).`,
    tv: `Smart TV of PC / Mini-PC instellen

Als u bij de ingang een Smart TV of een scherm met mini-PC/laptop plaatst:

Stap 1: Open de tv-browser
1. Open de Web Browser-app (LG webOS, Samsung Tizen of Android TV).
2. Voer de link van uw QR Time Kiosk in.

Stap 2: Volledig scherm (Full Screen)
1. Klik op het icoon Volledig scherm in de browserbalk of druk op F11 op een toetsenbord.
2. Schakel automatische eco-slaapstand uit in de tv-instellingen.`,
    employee: `Hoe medewerkers inklokken (zonder app te installeren)

1. De medewerker opent de gewone camera-app op zijn smartphone (iPhone of Android).
2. Richt de camera op de dynamische QR-code op de kiosktablet.
3. Er verschijnt een weblink op het scherm; tik erop.
4. Kies 'Inklokken' (bij aankomst) of 'Uitklokken' (bij vertrek).
5. De registratie wordt meteen opgeslagen met tijdstempel en GPS-controle!

Heeft een medewerker geen telefoon bij zich?
Gebruik dan de knop 'Prikken met pincode' rechtstreeks op de tablet.`
  },
  en: {
    ipad: `iPad QR Settings (Guided Access)

If you have an iPad (Pro, Air, or standard), it's ideal! Apple natively provides Guided Access, locking the iPad strictly to the time-tracking kiosk screen. Staff cannot exit the page or open photos, mail, or other apps.

Step 1: Enable Guided Access in Settings
1. Open Settings on your iPad.
2. Go to Accessibility.
3. Tap Guided Access and toggle it on.
4. Under Passcode Settings, set a 4-digit PIN (e.g. 1234).

Step 2: Keep the display awake
1. In the Guided Access menu, tap Display Auto-Lock.
2. Select Never.

Step 3: Lock the screen on QR Time
1. Open Safari and load your Kiosk URL.
2. Triple-press the physical Power/Top button quickly.
3. Tap Start in the top-right corner.

To exit Guided Access:
Triple-press the Power button again, enter your PIN, and tap End in the top-left corner.`,
    android: `Android Tablet Settings (App Pinning)

On any Android tablet (Samsung Galaxy Tab, Lenovo, Xiaomi, etc.):

Step 1: Enable App Pinning
1. Open Settings -> Security & Privacy (or Lock Screen).
2. Search for 'App Pinning' (or Pin Windows) and enable it.
3. Enable 'Ask for PIN/password before unpinning'.

Step 2: Keep the screen on
1. Open Settings -> Display -> Screen timeout.
2. Set the longest timeout (or keep plugged in and enable 'Stay awake while charging' in Developer Options).

Step 3: Pin Chrome to the QR code
1. Open Google Chrome and open your Kiosk URL.
2. Open Recent Apps.
3. Tap the Chrome icon at the top of the card and select 'Pin this app'.`,
    tv: `Smart TV or PC / Mini PC Setup

If you mount a Smart TV or monitor connected to a mini PC / laptop at your entrance:

Step 1: Open the TV browser
1. Launch the Web Browser app (LG webOS, Samsung Tizen, or Android TV).
2. Enter your QR Time Kiosk URL.

Step 2: Full Screen
1. Select Fullscreen in the TV browser bar or press F11 on a keyboard.
2. Disable Eco Standby / sleep timers in TV settings so the screen remains active.`,
    employee: `How Employees Clock In (No app installation needed)

1. The employee opens their phone's native Camera app (iPhone or Android).
2. Points the camera at the dynamic QR code on the kiosk tablet.
3. Taps the link prompt that appears on screen.
4. Taps 'Clock In' on arrival or 'Clock Out' when leaving.
5. Attendance is logged instantly with timestamp and GPS check!

If an employee doesn't have their phone:
They can tap 'Clock In with PIN' directly on the kiosk tablet.`
  }
};

const GUIDE_UI = {
  fr: {
    badge: 'Guide complet Kiosk & Tablette',
    title: 'Comment utiliser l’écran de pointage',
    close: 'Fermer',
    tabIpad: 'Apple iPad (Accès guidé)',
    tabAndroid: 'Tablettes Android (Épingler)',
    tabTv: 'Smart TV & PC (Plein écran)',
    tabEmployee: 'Comment les employés pointent',
    ipadHeroTitle: 'Un iPad fixé au mur ou à l’accueil ?',
    ipadHeroPre: 'C’est la solution recommandée ! Apple intègre la fonction ',
    ipadHeroStrong: 'Accès guidé (Guided Access)',
    ipadHeroPost: ', qui verrouille l’écran sur le pointage. Les employés ne peuvent pas revenir à l’écran d’accueil ni ouvrir d’autres applications.',
    ipadStepsTitle: 'Configuration iPad en 3 étapes rapides',
    ipadS1Title: 'Activer l’Accès guidé dans Réglages',
    ipadS1P1a: '1. Sur l’iPad, ouvrez ',
    ipadS1P1b: 'Réglages (Settings)',
    ipadS1P1c: 'Accessibilité (Accessibility)',
    ipadS1P2a: '2. Faites défiler vers ',
    ipadS1P2b: 'Accès guidé (Guided Access)',
    ipadS1P2c: ' et activez l’interrupteur vert.',
    ipadS1P3a: '3. Touchez ',
    ipadS1P3b: 'Réglages des codes',
    ipadS1P3c: ' et définissez un code PIN à 4 chiffres facile à retenir.',
    ipadS2Title: 'Maintenir l’écran allumé en permanence',
    ipadS2Pa: 'Dans ce même menu Accès guidé, réglez ',
    ipadS2Pb: 'Verrouillage automatique (Display Auto-Lock)',
    ipadS2Pc: ' sur ',
    ipadS2Pd: 'Jamais (Never)',
    ipadS3Title: 'Verrouiller l’iPad sur la page de pointage',
    ipadS3P1a: '1. Ouvrez ',
    ipadS3P1b: 'Safari',
    ipadS3P1c: ' et accédez à votre lien Kiosk.',
    ipadS3P2a: '2. Appuyez ',
    ipadS3P2b: '3 fois rapidement sur le bouton physique Power',
    ipadS3P3a: '3. Touchez ',
    ipadS3P3b: 'Démarrer',
    ipadS3P3c: ' en haut à droite.',
    ipadUnlockStrong: 'Comment déverrouiller l’iPad : ',
    ipadUnlockPost: 'Appuyez de nouveau 3 fois rapidement sur le bouton Power, saisissez votre code PIN et touchez ',
    ipadUnlockEnd: 'Fin (End)',
    ipadUnlockTail: ' en haut à gauche.',
    andHeroTitle: 'Vous utilisez une tablette Samsung, Lenovo ou Xiaomi Android ?',
    andHeroPre: 'Android dispose de la fonction native ',
    andHeroStrong: 'Épinglage d’application (App Pinning)',
    andHeroPost: ', qui empêche de fermer le navigateur ou de quitter l’écran de pointage sans le code PIN administrateur.',
    andStepsTitle: 'Configuration Android en 3 étapes',
    andS1Title: 'Activer l’épinglage d’application (App Pinning)',
    andS1P1a: '1. Ouvrez ',
    andS1P1b: 'Paramètres (Settings)',
    andS1P1c: ' sur la tablette.',
    andS1P2a: '2. Allez dans ',
    andS1P2b: 'Sécurité et confidentialité',
    andS1P2c: 'Autres paramètres de sécurité',
    andS1P3a: '3. Activez ',
    andS1P3b: 'Épingler les fenêtres / App Pinning',
    andS1P3c: ' et cochez la demande de PIN au déverrouillage.',
    andS2Title: 'Ouvrir le QR code dans Google Chrome',
    andS2P: 'Ouvrez Google Chrome sur la tablette et chargez le lien de votre Kiosk.',
    andS3Title: 'Épingler la fenêtre',
    andS3P1: '1. Ouvrez la liste des applications récentes.',
    andS3P2a: '2. Touchez l’icône ronde Chrome au-dessus de la fenêtre et choisissez ',
    andS3P2b: 'Épingler cette application',
    tvHeroTitle: 'Affichage sur Smart TV ou grand écran d’accueil',
    tvHeroDesc: 'Utilisez n’importe quel Smart TV connecté en Wi-Fi (LG webOS, Samsung Tizen, Android TV) ou un écran relié en HDMI à un mini PC ou ordinateur portable.',
    tvSmartTitle: 'Activer sur Smart TV :',
    tvSmart1a: '1. Ouvrez l’application ',
    tvSmart1b: 'Web Browser',
    tvSmart1c: ' sur la TV.',
    tvSmart2: '2. Saisissez le lien de votre Kiosk QR Time.',
    tvSmart3a: '3. Cliquez sur l’icône ',
    tvSmart3b: 'Plein écran (Fullscreen)',
    tvSmart3c: ' dans la barre du navigateur.',
    tvSmart4: '4. Désactivez les options de mise en veille automatique (Eco Standby) dans les paramètres du téléviseur.',
    tvPcTitle: 'Activer sur PC / Ordinateur portable :',
    tvPc1: 'Ouvrez le lien dans Chrome ou Edge et appuyez sur ',
    tvPc2: ' pour passer en plein écran sans barres de navigation.',
    empHeroTitle: 'Aucune application à installer pour les employés',
    empHeroPre: 'Les employés utilisent uniquement ',
    empHeroStrong: 'l’appareil photo standard de leur téléphone',
    empHeroPost: '. Rien à télécharger depuis l’App Store ou Google Play.',
    empCard1Title: 'Flux normal avec smartphone',
    empCard1_1: '1. L’employé ouvre l’appareil photo du téléphone.',
    empCard1_2: '2. Il vise le QR code affiché sur la tablette.',
    empCard1_3: '3. Il touche le lien qui apparaît à l’écran.',
    empCard1_4: '4. Il appuie sur « Entrée » ou « Sortie ».',
    empCard1_5: 'C’est fait ! L’heure et la géolocalisation sont enregistrées.',
    empCard2Title: 'Sans téléphone ? (Pointage par PIN)',
    empCard2Intro: 'Si un employé n’a pas son téléphone ou a la batterie déchargée :',
    empCard2_1a: '1. Touchez le bouton ',
    empCard2_1b: '« Pointage par PIN »',
    empCard2_1c: ' directement sur l’écran de la tablette.',
    empCard2_2: '2. L’employé saisit son code PIN personnel.',
    empCard2_3: 'Le pointage est enregistré immédiatement sans téléphone.',
    copied: 'Copié dans le presse-papiers !',
    copyBtn: 'Copier les instructions',
    doneBtn: 'Compris, fermer'
  },
  nl: {
    badge: 'Volledige gids voor Kiosk & Tablet',
    title: 'Hoe het prikklokscherm gebruiken',
    close: 'Sluiten',
    tabIpad: 'Apple iPad (Begeleide toegang)',
    tabAndroid: 'Android-tablets (Vastzetten)',
    tabTv: 'Smart TV & PC (Volledig scherm)',
    tabEmployee: 'Hoe medewerkers scannen',
    ipadHeroTitle: 'Hebt u een iPad aan de muur of bij de receptie?',
    ipadHeroPre: 'Dat is de aanbevolen oplossing! Apple biedt standaard ',
    ipadHeroStrong: 'Begeleide toegang (Guided Access)',
    ipadHeroPost: ', waarmee het scherm wordt vergrendeld op de prikklok. Medewerkers kunnen niet terug naar het beginscherm of andere apps openen.',
    ipadStepsTitle: 'iPad instellen in 3 snelle stappen',
    ipadS1Title: 'Begeleide toegang inschakelen via Instellingen',
    ipadS1P1a: '1. Ga op de iPad naar ',
    ipadS1P1b: 'Instellingen (Settings)',
    ipadS1P1c: 'Toegankelijkheid (Accessibility)',
    ipadS1P2a: '2. Scrol omlaag naar ',
    ipadS1P2b: 'Begeleide toegang (Guided Access)',
    ipadS1P2c: ' en zet de groene schakelaar aan.',
    ipadS1P3a: '3. Tik op ',
    ipadS1P3b: 'Toegangscode-instellingen',
    ipadS1P3c: ' en kies een 4-cijferige pincode om te onthouden.',
    ipadS2Title: 'Scherm permanent ingeschakeld houden',
    ipadS2Pa: 'Stel in hetzelfde menu Begeleide toegang de optie ',
    ipadS2Pb: 'Automatisch slot (Display Auto-Lock)',
    ipadS2Pc: ' in op ',
    ipadS2Pd: 'Nooit (Never)',
    ipadS3Title: 'Vergrendel de iPad op het prikklokscherm',
    ipadS3P1a: '1. Open ',
    ipadS3P1b: 'Safari',
    ipadS3P1c: ' en ga naar uw Kiosk-link.',
    ipadS3P2a: '2. Druk ',
    ipadS3P2b: '3 keer snel op de fysieke aan/uit-knop (Power)',
    ipadS3P3a: '3. Tik rechtsboven op ',
    ipadS3P3b: 'Start',
    ipadS3P3c: '.',
    ipadUnlockStrong: 'iPad ontgrendelen wanneer u wilt afsluiten: ',
    ipadUnlockPost: 'Druk opnieuw 3 keer snel op de Power-knop, voer uw pincode in en tik linksboven op ',
    ipadUnlockEnd: 'Stop (End)',
    ipadUnlockTail: '.',
    andHeroTitle: 'Gebruikt u een Samsung-, Lenovo- of Xiaomi-Android-tablet?',
    andHeroPre: 'Android biedt de standaardfunctie ',
    andHeroStrong: 'App vastzetten (App Pinning)',
    andHeroPost: ', zodat de browser of het prikklokscherm niet gesloten kan worden zonder de beheerderspincode.',
    andStepsTitle: 'Android instellen in 3 stappen',
    andS1Title: 'App vastzetten inschakelen (App Pinning)',
    andS1P1a: '1. Open ',
    andS1P1b: 'Instellingen (Settings)',
    andS1P1c: ' op de tablet.',
    andS1P2a: '2. Ga naar ',
    andS1P2b: 'Beveiliging en privacy',
    andS1P2c: 'Overige beveiligingsinstellingen',
    andS1P3a: '3. Schakel ',
    andS1P3b: 'App vastzetten (Pin App / Pin Windows)',
    andS1P3c: ' in en vink pincode vragen bij losmaken aan.',
    andS2Title: 'Open de QR-code in Google Chrome',
    andS2P: 'Open Google Chrome op de tablet en open uw Kiosk-link.',
    andS3Title: 'Venster vastzetten',
    andS3P1: '1. Open het overzicht Recente apps.',
    andS3P2a: '2. Tik op het ronde Chrome-pictogram boven het venster en kies ',
    andS3P2b: 'Deze app vastzetten (Pin)',
    tvHeroTitle: 'Weergave op Smart TV of groot receptiescherm',
    tvHeroDesc: 'Gebruik elke Smart TV op Wi-Fi (LG webOS, Samsung Tizen, Android TV) of een scherm dat via HDMI is aangesloten op een mini-PC of laptop.',
    tvSmartTitle: 'Activeren op Smart TV:',
    tvSmart1a: '1. Open de ',
    tvSmart1b: 'Web Browser',
    tvSmart1c: '-app op de televisie.',
    tvSmart2: '2. Voer de link van uw QR Time Kiosk in.',
    tvSmart3a: '3. Klik op het icoon ',
    tvSmart3b: 'Volledig scherm (Fullscreen)',
    tvSmart3c: ' in de browserbalk.',
    tvSmart4: '4. Schakel energiebesparing / automatische slaapstand (Eco Standby) uit in de tv-instellingen.',
    tvPcTitle: 'Activeren op PC / Laptop:',
    tvPc1: 'Open de link in Chrome of Edge en druk op ',
    tvPc2: ' voor volledig scherm zonder navigatiebalken.',
    empHeroTitle: 'Geen enkele app te installeren voor medewerkers',
    empHeroPre: 'Medewerkers gebruiken alleen ',
    empHeroStrong: 'de standaardcamera van hun smartphone',
    empHeroPost: '. Niets te downloaden uit de App Store of Google Play.',
    empCard1Title: 'Standaardflow met smartphone',
    empCard1_1: '1. De medewerker opent de camera van de telefoon.',
    empCard1_2: '2. Richt de camera op de QR-code op de tablet.',
    empCard1_3: '3. Tikt op de weblink die op het scherm verschijnt.',
    empCard1_4: '4. Tikt op ‘Inklokken’ of ‘Uitklokken’.',
    empCard1_5: 'Klaar! Tijdstip en locatie worden direct opgeslagen.',
    empCard2Title: 'Geen telefoon? (Prikken met pincode)',
    empCard2Intro: 'Als een medewerker geen telefoon bij zich heeft of de batterij leeg is:',
    empCard2_1a: '1. Tik direct op de tablet op de knop ',
    empCard2_1b: '‘Prikken met pincode’',
    empCard2_1c: '.',
    empCard2_2: '2. De medewerker voert zijn persoonlijke pincode in.',
    empCard2_3: 'De registratie wordt meteen zonder telefoon verwerkt.',
    copied: 'Gekopieerd naar klembord!',
    copyBtn: 'Instructies kopiëren',
    doneBtn: 'Begrepen, sluiten'
  },
  en: {
    badge: 'Complete Kiosk & Tablet Guide',
    title: 'How to use the attendance screen',
    close: 'Close',
    tabIpad: 'Apple iPad (Guided Access)',
    tabAndroid: 'Android Tablets (App Pinning)',
    tabTv: 'Smart TV & PC (Fullscreen)',
    tabEmployee: 'How employees scan',
    ipadHeroTitle: 'Have an iPad mounted at the wall or reception?',
    ipadHeroPre: 'It is the recommended setup! Apple natively provides ',
    ipadHeroStrong: 'Guided Access',
    ipadHeroPost: ', locking the iPad onto the attendance app so staff cannot return to the home screen or open other apps.',
    ipadStepsTitle: 'iPad Setup in 3 Quick Steps',
    ipadS1Title: 'Turn on Guided Access in Settings',
    ipadS1P1a: '1. On your iPad, go to ',
    ipadS1P1b: 'Settings',
    ipadS1P1c: 'Accessibility',
    ipadS1P2a: '2. Scroll down to ',
    ipadS1P2b: 'Guided Access',
    ipadS1P2c: ' and switch it on.',
    ipadS1P3a: '3. Tap ',
    ipadS1P3b: 'Passcode Settings',
    ipadS1P3c: ' and choose an easy-to-remember 4-digit PIN.',
    ipadS2Title: 'Keep the screen permanently awake',
    ipadS2Pa: 'In the same Guided Access menu, set ',
    ipadS2Pb: 'Display Auto-Lock',
    ipadS2Pc: ' to ',
    ipadS2Pd: 'Never',
    ipadS3Title: 'Lock the iPad on the attendance page',
    ipadS3P1a: '1. Open ',
    ipadS3P1b: 'Safari',
    ipadS3P1c: ' and load your Kiosk URL.',
    ipadS3P2a: '2. ',
    ipadS3P2b: 'Triple-press the physical Power button quickly',
    ipadS3P3a: '3. Tap ',
    ipadS3P3b: 'Start',
    ipadS3P3c: ' in the top-right corner.',
    ipadUnlockStrong: 'How to unlock when leaving kiosk mode: ',
    ipadUnlockPost: 'Triple-press the Power button again, enter your PIN, and tap ',
    ipadUnlockEnd: 'End',
    ipadUnlockTail: ' in the top-left corner.',
    andHeroTitle: 'Using a Samsung, Lenovo, or Xiaomi Android tablet?',
    andHeroPre: 'Android includes native ',
    andHeroStrong: 'App Pinning',
    andHeroPost: ', preventing anyone from closing the browser or leaving the kiosk screen without the admin PIN.',
    andStepsTitle: 'Android Setup in 3 Steps',
    andS1Title: 'Enable App Pinning',
    andS1P1a: '1. Open ',
    andS1P1b: 'Settings',
    andS1P1c: ' on your tablet.',
    andS1P2a: '2. Open ',
    andS1P2b: 'Security & Privacy',
    andS1P2c: 'Other security settings',
    andS1P3a: '3. Turn on ',
    andS1P3b: 'App Pinning / Pin Windows',
    andS1P3c: ' and require PIN before unpinning.',
    andS2Title: 'Open the QR code in Google Chrome',
    andS2P: 'Open Google Chrome on the tablet and navigate to your Kiosk URL.',
    andS3Title: 'Pin the window',
    andS3P1: '1. Open Recent Apps view.',
    andS3P2a: '2. Tap the Chrome icon at the top of the card and choose ',
    andS3P2b: 'Pin this app',
    tvHeroTitle: 'Display on a Smart TV or Reception Monitor',
    tvHeroDesc: 'Use any Wi-Fi Smart TV (LG webOS, Samsung Tizen, Android TV) or a monitor connected via HDMI to a mini PC or laptop.',
    tvSmartTitle: 'Enable on Smart TV:',
    tvSmart1a: '1. Open the ',
    tvSmart1b: 'Web Browser',
    tvSmart1c: ' app on your TV.',
    tvSmart2: '2. Enter your QR Time Kiosk URL.',
    tvSmart3a: '3. Click the ',
    tvSmart3b: 'Fullscreen',
    tvSmart3c: ' icon in the browser toolbar.',
    tvSmart4: '4. Turn off Eco Standby / automatic sleep timers in your TV settings.',
    tvPcTitle: 'Enable on PC / Laptop:',
    tvPc1: 'Open the link in Chrome or Edge and press ',
    tvPc2: ' to enter distraction-free Full Screen mode.',
    empHeroTitle: 'Zero app installation required for employees',
    empHeroPre: 'Staff only need ',
    empHeroStrong: 'their phone’s standard camera',
    empHeroPost: '. Nothing to download from the App Store or Google Play.',
    empCard1Title: 'Standard phone workflow',
    empCard1_1: '1. Employee opens the phone camera.',
    empCard1_2: '2. Points the camera at the tablet’s QR code.',
    empCard1_3: '3. Taps the web link prompt on screen.',
    empCard1_4: '4. Taps “Clock In” or “Clock Out”.',
    empCard1_5: 'Done! Time and location are saved instantly.',
    empCard2Title: 'No phone? (PIN clock-in)',
    empCard2Intro: 'If an employee forgot their phone or their battery died:',
    empCard2_1a: '1. Tap ',
    empCard2_1b: '“Clock In with PIN”',
    empCard2_1c: ' right on the kiosk tablet.',
    empCard2_2: '2. Employee enters their personal PIN code.',
    empCard2_3: 'The clock event is logged immediately without a phone.',
    copied: 'Copied to clipboard!',
    copyBtn: 'Copy instructions',
    doneBtn: 'Got it, close'
  }
};

export default function IpadGuideModal({ isOpen, onClose, themeColor = '#18181B', initialTab = 'ipad' }) {
  const { language } = useTranslation();
  const [activeTab, setActiveTab] = useState(initialTab);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const lang = GUIDE_TEXTS[language] ? language : 'fr';
  const T = GUIDE_TEXTS[lang];
  const U = GUIDE_UI[lang];

  const handleCopyCurrent = () => {
    let text = T.ipad;
    if (activeTab === 'android') text = T.android;
    if (activeTab === 'tv') text = T.tv;
    if (activeTab === 'employee') text = T.employee;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div
      className="fixed inset-0 ui-sheet-backdrop z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto overscroll-contain animate-in fade-in duration-200"
      onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }}
    >
      <div 
        className="ui-sheet w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden my-auto overscroll-contain"
        onClick={e => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="px-6 py-5 border-b border-[var(--ui-separator)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div 
              className="w-11 h-11 rounded-2xl flex items-center justify-center ui-accent-solid shrink-0"
            >
              <TabletSmartphone size={22} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-black uppercase tracking-wider ui-accent-badge px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0">
                  {U.badge}
                </span>
              </div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight mt-0.5 truncate">
                {U.title}
              </h3>
            </div>
          </div>
          <button 
            type="button"
            onClick={onClose}
            aria-label={U.close}
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
            title={U.close}
          >
            <X size={20} />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 py-2.5 bg-slate-100/70 dark:bg-slate-800/60 border-b border-slate-200/60 dark:border-slate-800 overflow-x-auto flex items-center gap-2 scrollbar-none shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('ipad')}
            className={`px-4 py-2 text-xs font-bold rounded-full transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'ipad'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm border border-slate-200 dark:border-slate-700'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <TabletSmartphone size={14} className="ui-accent-text shrink-0" />
            <span>{U.tabIpad}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('android')}
            className={`px-4 py-2 text-xs font-bold rounded-full transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'android'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm border border-slate-200 dark:border-slate-700'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Smartphone size={14} className="text-emerald-500 shrink-0" />
            <span>{U.tabAndroid}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('tv')}
            className={`px-4 py-2 text-xs font-bold rounded-full transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'tv'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm border border-slate-200 dark:border-slate-700'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Tv size={14} className="text-purple-500 shrink-0" />
            <span>{U.tabTv}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('employee')}
            className={`px-4 py-2 text-xs font-bold rounded-full transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'employee'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm border border-slate-200 dark:border-slate-700'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <ScanLine size={14} className="text-amber-500 shrink-0" />
            <span>{U.tabEmployee}</span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto overscroll-contain p-6 space-y-6 text-slate-700 dark:text-slate-300 text-sm">

          {activeTab === 'ipad' && (
            <>
              <div className="relative overflow-hidden ui-inset-card p-5">
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-xl ui-accent-badge flex items-center justify-center shrink-0 mt-0.5">
                    <Sparkles size={20} />
                  </div>
                  <div className="space-y-2 min-w-0">
                    <h4 className="font-bold text-slate-900 dark:text-white text-base">
                      {U.ipadHeroTitle}
                    </h4>
                    <p className="leading-relaxed">
                      {U.ipadHeroPre}<strong className="text-slate-900 dark:text-white">{U.ipadHeroStrong}</strong>{U.ipadHeroPost}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-black text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <span>{U.ipadStepsTitle}</span>
                  <div className="h-px bg-slate-200 dark:bg-slate-800 flex-1"></div>
                </h4>

                <div className="ui-card p-5 space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full ui-accent-solid font-black text-xs flex items-center justify-center shrink-0">1</span>
                    <h5 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Settings size={16} className="ui-accent-text shrink-0" />
                      <span>{U.ipadS1Title}</span>
                    </h5>
                  </div>
                  <div className="space-y-2 pl-10 text-xs sm:text-sm">
                    <p>{U.ipadS1P1a}<strong className="text-slate-900 dark:text-white">{U.ipadS1P1b}</strong> → <strong className="text-slate-900 dark:text-white">{U.ipadS1P1c}</strong>.</p>
                    <p>{U.ipadS1P2a}<strong className="text-slate-900 dark:text-white">{U.ipadS1P2b}</strong>{U.ipadS1P2c}</p>
                    <p>{U.ipadS1P3a}<strong className="text-slate-900 dark:text-white">{U.ipadS1P3b}</strong>{U.ipadS1P3c}</p>
                  </div>
                </div>

                <div className="ui-card p-5 space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full ui-accent-solid font-black text-xs flex items-center justify-center shrink-0">2</span>
                    <h5 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Sun size={16} className="text-amber-500 shrink-0" />
                      <span>{U.ipadS2Title}</span>
                    </h5>
                  </div>
                  <div className="space-y-2 pl-10 text-xs sm:text-sm">
                    <p>{U.ipadS2Pa}<strong className="text-slate-900 dark:text-white">{U.ipadS2Pb}</strong>{U.ipadS2Pc}<strong className="ui-accent-text font-bold">{U.ipadS2Pd}</strong>.</p>
                  </div>
                </div>

                <div className="ui-card p-5 space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full ui-accent-solid font-black text-xs flex items-center justify-center shrink-0">3</span>
                    <h5 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Power size={16} className="text-emerald-500 shrink-0" />
                      <span>{U.ipadS3Title}</span>
                    </h5>
                  </div>
                  <div className="space-y-2 pl-10 text-xs sm:text-sm">
                    <p>{U.ipadS3P1a}<strong className="text-slate-900 dark:text-white">{U.ipadS3P1b}</strong>{U.ipadS3P1c}</p>
                    <p>{U.ipadS3P2a}<strong className="text-slate-900 dark:text-white">{U.ipadS3P2b}</strong>.</p>
                    <p>{U.ipadS3P3a}<strong className="text-emerald-600 dark:text-emerald-400 font-bold">{U.ipadS3P3b}</strong>{U.ipadS3P3c}</p>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40 text-emerald-900 dark:text-emerald-200 flex items-start gap-3">
                <CheckCircle2 size={18} className="text-emerald-500 shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed">
                  <strong>{U.ipadUnlockStrong}</strong>{U.ipadUnlockPost}<strong>{U.ipadUnlockEnd}</strong>{U.ipadUnlockTail}
                </div>
              </div>
            </>
          )}

          {activeTab === 'android' && (
            <>
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-50 via-teal-50/50 to-white dark:from-slate-800 dark:via-slate-800/70 dark:to-slate-900 p-5 border border-emerald-100 dark:border-emerald-900/30">
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-600/10 dark:bg-emerald-400/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Smartphone size={20} />
                  </div>
                  <div className="space-y-2 min-w-0">
                    <h4 className="font-bold text-slate-900 dark:text-white text-base">
                      {U.andHeroTitle}
                    </h4>
                    <p className="leading-relaxed">
                      {U.andHeroPre}<strong className="text-slate-900 dark:text-white">{U.andHeroStrong}</strong>{U.andHeroPost}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-black text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <span>{U.andStepsTitle}</span>
                  <div className="h-px bg-slate-200 dark:bg-slate-800 flex-1"></div>
                </h4>

                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full bg-emerald-600 text-white font-black text-xs flex items-center justify-center shadow-sm shrink-0">1</span>
                    <h5 className="font-bold text-slate-900 dark:text-white">{U.andS1Title}</h5>
                  </div>
                  <div className="space-y-2 pl-10 text-xs sm:text-sm">
                    <p>{U.andS1P1a}<strong className="text-slate-900 dark:text-white">{U.andS1P1b}</strong>{U.andS1P1c}</p>
                    <p>{U.andS1P2a}<strong className="text-slate-900 dark:text-white">{U.andS1P2b}</strong> → <strong className="text-slate-900 dark:text-white">{U.andS1P2c}</strong>.</p>
                    <p>{U.andS1P3a}<strong className="text-slate-900 dark:text-white">{U.andS1P3b}</strong>{U.andS1P3c}</p>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full bg-emerald-600 text-white font-black text-xs flex items-center justify-center shadow-sm shrink-0">2</span>
                    <h5 className="font-bold text-slate-900 dark:text-white">{U.andS2Title}</h5>
                  </div>
                  <div className="space-y-2 pl-10 text-xs sm:text-sm">
                    <p>{U.andS2P}</p>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full bg-emerald-600 text-white font-black text-xs flex items-center justify-center shadow-sm shrink-0">3</span>
                    <h5 className="font-bold text-slate-900 dark:text-white">{U.andS3Title}</h5>
                  </div>
                  <div className="space-y-2 pl-10 text-xs sm:text-sm">
                    <p>{U.andS3P1}</p>
                    <p>{U.andS3P2a}<strong className="text-emerald-600 dark:text-emerald-400 font-bold">{U.andS3P2b}</strong>.</p>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'tv' && (
            <>
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-50 via-slate-100/60 to-white dark:from-slate-800 dark:via-slate-800/70 dark:to-slate-900 p-5 border border-slate-200 dark:border-slate-700">
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-purple-600/10 dark:bg-purple-400/20 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Tv size={20} />
                  </div>
                  <div className="space-y-2 min-w-0">
                    <h4 className="font-bold text-slate-900 dark:text-white text-base">
                      {U.tvHeroTitle}
                    </h4>
                    <p className="leading-relaxed">
                      {U.tvHeroDesc}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-2 text-xs sm:text-sm">
                  <h5 className="font-bold text-slate-900 dark:text-white">{U.tvSmartTitle}</h5>
                  <p>{U.tvSmart1a}<strong className="text-slate-900 dark:text-white">{U.tvSmart1b}</strong>{U.tvSmart1c}</p>
                  <p>{U.tvSmart2}</p>
                  <p>{U.tvSmart3a}<strong className="text-purple-600 dark:text-purple-400 font-bold">{U.tvSmart3b}</strong>{U.tvSmart3c}</p>
                  <p>{U.tvSmart4}</p>
                </div>

                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-2 text-xs sm:text-sm">
                  <h5 className="font-bold text-slate-900 dark:text-white">{U.tvPcTitle}</h5>
                  <p>{U.tvPc1}<strong className="text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">F11</strong>{U.tvPc2}</p>
                </div>
              </div>
            </>
          )}

          {activeTab === 'employee' && (
            <>
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-50 via-orange-50/50 to-white dark:from-slate-800 dark:via-slate-800/70 dark:to-slate-900 p-5 border border-amber-100 dark:border-amber-900/30">
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-600/10 dark:bg-amber-400/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                    <ScanLine size={20} />
                  </div>
                  <div className="space-y-2 min-w-0">
                    <h4 className="font-bold text-slate-900 dark:text-white text-base">
                      {U.empHeroTitle}
                    </h4>
                    <p className="leading-relaxed">
                      {U.empHeroPre}<strong className="text-slate-900 dark:text-white">{U.empHeroStrong}</strong>{U.empHeroPost}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-2 text-xs">
                  <div className="font-bold text-sm flex items-center gap-1.5 ui-accent-text">
                    <Smartphone size={16} className="shrink-0" /> <span>{U.empCard1Title}</span>
                  </div>
                  <p>{U.empCard1_1}</p>
                  <p>{U.empCard1_2}</p>
                  <p>{U.empCard1_3}</p>
                  <p>{U.empCard1_4}</p>
                  <p className="text-emerald-600 dark:text-emerald-400 font-bold">{U.empCard1_5}</p>
                </div>

                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-2 text-xs">
                  <div className="font-bold text-sm flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                    <KeyRound size={16} className="shrink-0" /> <span>{U.empCard2Title}</span>
                  </div>
                  <p>{U.empCard2Intro}</p>
                  <p>{U.empCard2_1a}<strong className="text-slate-900 dark:text-white">{U.empCard2_1b}</strong>{U.empCard2_1c}</p>
                  <p>{U.empCard2_2}</p>
                  <p className="text-emerald-600 dark:text-emerald-400 font-bold">{U.empCard2_3}</p>
                </div>
              </div>
            </>
          )}

        </div>

        {/* Footer Modal */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50/80 dark:bg-slate-800/40">
          <button
            type="button"
            onClick={handleCopyCurrent}
            className="flex items-center gap-2 px-4 h-10 text-xs font-bold rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <CheckCheck size={15} className="text-emerald-500 shrink-0" />
                <span className="whitespace-nowrap shrink-0">{U.copied}</span>
              </>
            ) : (
              <>
                <Copy size={15} className="text-slate-400 shrink-0" />
                <span className="whitespace-nowrap shrink-0">{U.copyBtn}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="ui-btn-primary px-6 h-10 text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            {U.doneBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
