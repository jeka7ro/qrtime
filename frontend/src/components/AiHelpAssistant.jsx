import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Sparkles, 
  X, 
  Send, 
  TabletSmartphone, 
  Smartphone, 
  Lock, 
  FileSpreadsheet, 
  HelpCircle, 
  Bot, 
  RotateCcw, 
  Minus, 
  MapPin, 
  ExternalLink, 
  ChevronRight, 
  ChevronLeft, 
  BookOpen, 
  CheckCircle2, 
  Tv, 
  ArrowRight, 
  ShieldCheck, 
  Copy, 
  Check,
  Plus,
  Loader2,
  QrCode,
  Users
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useTranslation } from '../utils/i18n.jsx';

const AI_COPY = {
  fr: {
    launcherTitle: 'Ouvrir l’Assistant IA QR Time',
    launcherLabel: 'Assistant IA QR Time',
    winClose: 'Fermer',
    winMin: 'Réduire',
    winReset: 'Réinitialiser',
    assistantTitle: 'Assistant IA',
    backToChat: 'Retour au chat IA',
    openTourTitle: 'Ouvrir la visite guidée de la plateforme',
    quickTourBadge: 'Visite rapide',
    welcomeMsg: 'Bonjour ! Je suis l’assistant IA QR Time. Comment puis-je vous aider aujourd’hui ?',
    errInvalid: 'Réponse invalide reçue du serveur. Veuillez réessayer.',
    errNetwork: 'La connexion à l’assistant IA a été temporairement interrompue. Vous pouvez consulter le guide visuel depuis l’onglet ci-dessus.',
    ipadPrompt: 'Comment configurer l’Accès guidé sur iPad pour le mode Kiosk ?',
    topicsPrompt: 'Choisissez un sujet ou posez votre question :',
    topicTourTitle: 'Visite rapide de la plateforme (4 étapes)',
    topicTourSub: 'Sites • Kiosks • Employés • Rapports',
    topicKioskTitle: 'Configurer une tablette Kiosk',
    topicKioskSub: 'Site requis + ajout d’une borne Kiosk',
    topicKioskQ: 'Configuration tablette Kiosk',
    topicIpadTitle: 'Guide iPad Accès guidé',
    topicIpadSub: 'Verrouillage d’écran anti-sortie',
    topicScanTitle: 'Scan & Pointage des employés',
    topicScanSub: 'Scan QR dynamique via caméra sans application',
    topicScanQ: 'Comment un employé pointe-t-il ?',
    topicExportTitle: 'Export & Rapports de paie',
    topicExportSub: 'Registre mensuel PDF/Excel et paie',
    topicExportQ: 'Comment fonctionnent le registre de présence et l’export de paie ?',
    locActivePrefix: 'Site actif :',
    locActiveDesc: 'L’étape 1 est terminée ! Vous pouvez maintenant créer la tablette Kiosk.',
    locGoKiosk: 'Aller aux tablettes Kiosk (+ Ajouter Kiosk) →',
    nextStepsTitle: 'Étapes de configuration successives',
    screensGuideBtn: 'Guide écrans',
    nextStepsIntro: 'Cliquez sur l’étape souhaitée pour ouvrir directement l’écran de création :',
    step1Badge: 'Étape 1 (Obligatoire)',
    step1Title: 'Site de travail',
    step1Desc: 'Sans site enregistré, le Kiosk ne peut pas être créé.',
    step1Btn: 'Ouvrir la création d’un site',
    step2Badge: 'Étape 2',
    step2Title: 'Tablette Kiosk',
    step2Desc: 'Après avoir enregistré le site, ajoutez la tablette et associez-la.',
    step2Btn: 'Ouvrir la création d’un Kiosk',
    fullGuideLink: 'Guide complet des écrans & verrouillage Accès guidé →',
    thinking: 'L’assistant analyse…',
    inputPlaceholder: 'Posez une question… (ex : Comment connecter un Kiosk ?)',
    sendTitle: 'Envoyer',
    stepNav: ['1. Site', '2. Nouveau Kiosk', '3. Lien tablette', '4. Mode Kiosk'],
    v1Badge: 'ÉTAPE 1 • OBLIGATOIRE AVANT LE KIOSK',
    of4: 'sur 4',
    v1Title: 'Créez le site de travail (adresse physique)',
    v1DescPrefix: 'Un écran Kiosk ',
    v1DescStrong: 'ne peut pas fonctionner sans site associé',
    v1DescSuffix: '. Chaque tablette murale doit savoir sur quel lieu enregistrer les pointages.',
    v1Win: 'Sites de travail (/admin/locations)',
    stepWord: 'Étape',
    v1Alt: 'Sites de travail',
    v1OpenTitle: 'Ouvrir les sites de travail',
    v1GoBtn: 'Aller aux sites de travail',
    nextStepBtn: 'Étape suivante →',
    v2Badge: 'ÉTAPE 2 • CONFIGURATION DU TERMINAL',
    v2Title: 'Ajoutez le Kiosk et associez le site de travail',
    v2Desc1: 'Ouvrez la page ',
    v2DescStrong1: 'Tablettes Kiosk',
    v2Desc2: ', cliquez sur ',
    v2DescStrong2: '+ Ajouter un Kiosk',
    v2Desc3: ', saisissez le nom et sélectionnez le site créé à l’étape 1.',
    v2Win: 'Tablettes Kiosk (/admin/qr)',
    v2Alt: 'Tablettes Kiosk',
    v2OpenTitle: 'Ouvrir les tablettes Kiosk',
    v2GoBtn: 'Aller aux tablettes Kiosk',
    backArrow: '← Retour',
    step3Btn: 'Étape 3 →',
    v3Badge: 'ÉTAPE 3 • LIEN DÉDIÉ À L’ÉCRAN',
    v3Title: 'Copiez le lien et ouvrez-le sur tablette ou TV',
    v3Desc1: 'Chaque Kiosk possède un lien sécurisé unique. Cliquez sur ',
    v3DescStrong: 'Copier le lien tablette',
    v3Desc2: ' dans le tableau et ouvrez-le dans Safari (iPad), Chrome (Android) ou Smart TV.',
    v3Win: 'Terminal Kiosk plein écran',
    v3GoBtn: 'Ouvrir la liste des Kiosks',
    step4Btn: 'Étape 4 (Mode Kiosk) →',
    v4Badge: 'ÉTAPE 4 • ANTI-SORTIE & SÉCURITÉ',
    v4Title: 'Verrouillez l’écran de la tablette (Mode Kiosk)',
    devIpad: 'iPad (Apple)',
    devAndroid: 'Tablette Android',
    devTv: 'Smart TV / PC',
    v4IpadTitle: 'Configurer l’iPad avec l’Accès guidé (Guided Access) :',
    v4Ipad1a: 'Sur iPad, ouvrez ',
    v4Ipad1b: 'Réglages → Accessibilité → Accès guidé',
    v4Ipad1c: ' et activez l’option.',
    v4Ipad2a: 'Ouvrez ',
    v4Ipad2b: 'Safari',
    v4Ipad2c: ' et saisissez le lien copié à l’étape 3.',
    v4Ipad3a: 'Appuyez ',
    v4Ipad3b: '3 fois rapidement sur le bouton physique Power',
    v4Ipad3c: ' (haut ou latéral).',
    v4Ipad4a: 'Touchez le bouton ',
    v4Ipad4b: 'Démarrer',
    v4Ipad4c: ' en haut à droite.',
    v4Ipad5: 'La tablette est maintenant verrouillée sur l’écran de pointage.',
    v4AndTitle: 'Configurer Android via l’épinglage d’application (App Pinning) :',
    v4And1a: 'Sur la tablette, ouvrez ',
    v4And1b: 'Paramètres → Sécurité → Épinglage d’application',
    v4And1c: ' et activez-le.',
    v4And2a: 'Ouvrez ',
    v4And2b: 'Google Chrome',
    v4And2c: ' avec le lien du Kiosk.',
    v4And3a: 'Ouvrez les applications récentes, touchez l’icône Chrome puis ',
    v4And3b: 'Épingler (Pin)',
    v4And3c: '.',
    v4TvTitle: 'Configurer Smart TV ou écran PC :',
    v4Tv1: 'Ouvrez le navigateur du téléviseur et accédez au lien Kiosk.',
    v4Tv2a: 'Appuyez sur ',
    v4Tv2b: 'F11',
    v4Tv2c: ' (sur clavier/PC) ou sur ',
    v4Tv2d: 'Plein écran',
    v4Tv2e: ' dans le navigateur TV.',
    v4Tv3: 'Le QR code se régénère dynamiquement toutes les 5 secondes.',
    prevStep: '← Étape précédente',
    onbHeader: 'Guide de démarrage',
    onbSubSuffix: 'Votre guide étape par étape',
    onbCloseTitle: 'Fermer le guide',
    onbHoverTitle: 'Cliquez pour ouvrir l’écran dans l’application',
    onbHoverBtn: 'Ouvrir cet écran dans l’application',
    onbHowTo: 'Comment procéder (pas à pas) :',
    onbDirectLink: 'Lien direct de la page :',
    copyLinkTitle: 'Copier le lien direct',
    copied: 'Copié !',
    copyLink: 'Copier le lien',
    dontShowAgain: 'Ne plus afficher la prochaine fois',
    goToStep: 'Aller à l’étape',
    backBtn: 'Retour',
    nextBtn: 'Suivant',
    finishBtn: 'Compris, commençons !',
    quickQuestions: [
      { label: 'Visite rapide de la plateforme', action: 'tour', icon: Sparkles },
      { label: 'Étape 1 : Créer un site', action: 'locations_new', icon: MapPin },
      { label: 'Étape 2 : Ajouter un Kiosk', action: 'qr_new', icon: TabletSmartphone },
      { label: 'Guide visuel (4 étapes)', action: 'guide', icon: BookOpen },
      { label: 'Comment connecter un Kiosk ?', icon: TabletSmartphone },
      { label: 'Configurer iPad Accès guidé', action: 'ipad_guide', icon: ShieldCheck },
      { label: 'Comment un employé pointe-t-il ?', icon: Smartphone }
    ],
    slides: [
      {
        id: 'welcome',
        badge: 'Guide de démarrage',
        badgeColor: 'ui-accent-badge',
        title: 'Bienvenue sur QR Time !',
        subtitle: 'Configuration complète de votre entreprise en 4 étapes',
        isLogo: true,
        description: 'La plateforme QR Time intègre un assistant permanent en bas à droite. Suivez les 4 étapes ci-dessous pour configurer votre site, votre tablette Kiosk et votre équipe :',
        windowTitle: 'Tableau de bord • Présences en direct & Suivi',
        screenshot: '/screenshots/fr/dashboard.png',
        guideSteps: [
          { num: '1', title: 'Site de travail', desc: 'Définissez votre adresse et le rayon GPS' },
          { num: '2', title: 'Terminal Kiosk', desc: 'Affichez le QR code dynamique sur tablette ou écran' },
          { num: '3', title: 'Employés', desc: 'Pointage avec l’appareil photo du téléphone, sans application' },
          { num: '4', title: 'Rapports & Export Paie', desc: 'Exportez le registre officiel Excel / CSV pour votre secrétariat social' }
        ],
        actionLabel: 'Commencer par l’étape 1 : Sites',
        actionPath: '/admin/locations',
        actionType: 'next'
      },
      {
        id: 'locations',
        badge: 'Étape 1 sur 4',
        badgeColor: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
        title: 'Création du site de travail',
        subtitle: 'L’adresse physique où s’effectue le pointage',
        icon: MapPin,
        iconBg: 'ui-accent-solid',
        description: 'Avant de lancer une tablette Kiosk, créez votre site (ex : Siège, Entrepôt, Chantier). Chaque site possède des coordonnées GPS pour prévenir le pointage à distance non autorisé.',
        windowTitle: 'Sites de travail • Adresses & Rayon GPS',
        screenshot: '/screenshots/fr/locations.png',
        guideSteps: [
          { num: '1', title: 'Ouvrez Sites de travail', desc: 'Cliquez sur « Sites de travail » dans le menu de gauche.' },
          { num: '2', title: 'Cliquez sur Ajouter', desc: 'Appuyez sur le bouton bleu « + Ajouter un site ».' },
          { num: '3', title: 'Complétez et enregistrez', desc: 'Saisissez le nom du site et l’adresse physique.' }
        ],
        actionLabel: 'Ouvrir Sites de travail',
        actionPath: '/admin/locations',
        actionType: 'navigate'
      },
      {
        id: 'kiosks',
        badge: 'Étape 2 sur 4',
        badgeColor: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400',
        title: 'Ajout de la tablette Kiosk',
        subtitle: 'L’écran fixe scanné par les employés à l’entrée',
        icon: TabletSmartphone,
        iconBg: 'bg-gradient-to-tr from-emerald-600 to-teal-500 text-white',
        description: 'Le Kiosk est l’écran placé à l’entrée du site. Il affiche un QR code dynamique renouvelé toutes les 5 secondes afin d’empêcher l’envoi de photos entre collègues.',
        windowTitle: 'Tablettes Kiosk • Terminal & Sécurité',
        screenshot: '/screenshots/fr/qr.png',
        guideSteps: [
          { num: '1', title: 'Accédez à Kiosks QR', desc: 'Allez dans « Kiosks QR » puis cliquez sur « + Nouveau Kiosk ».' },
          { num: '2', title: 'Associez le site', desc: 'Sélectionnez le site créé à l’étape 1 et nommez le terminal.' },
          { num: '3', title: 'Ouvrez sur tablette', desc: 'Copiez le lien sécurisé sur iPad, tablette Android ou Smart TV.' }
        ],
        actionLabel: 'Ouvrir Tablettes Kiosk',
        actionPath: '/admin/qr',
        actionType: 'navigate'
      },
      {
        id: 'employees',
        badge: 'Étape 3 sur 4',
        badgeColor: 'bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-400',
        title: 'Gestion & Pointage des employés',
        subtitle: 'Aucune application à installer sur les smartphones',
        icon: Users,
        iconBg: 'bg-gradient-to-tr from-purple-600 to-pink-500 text-white',
        description: 'Les travailleurs n’ont besoin ni de compte complexe ni d’application dédiée : ils scannent simplement le QR code avec l’appareil photo standard de leur téléphone.',
        windowTitle: 'Module RH • Équipe & Accès',
        screenshot: '/screenshots/fr/employees.png',
        guideSteps: [
          { num: '1', title: 'Ajoutez vos employés', desc: 'Dans « Équipe Employés », renseignez nom, NISS/ID et régime horaire.' },
          { num: '2', title: 'Scan avec la caméra', desc: 'L’employé ouvre la caméra du téléphone et vise le QR code du Kiosk.' },
          { num: '3', title: 'Validation instantanée', desc: 'Il confirme Entrée ou Sortie : l’heure et la position GPS sont enregistrées.' }
        ],
        actionLabel: 'Ouvrir Équipe Employés',
        actionPath: '/admin/employees',
        actionType: 'navigate'
      },
      {
        id: 'reports',
        badge: 'Étape 4 sur 4',
        badgeColor: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400',
        title: 'Registre de présence & Export Paie',
        subtitle: 'Conformité UE / Belgique et export pour secrétariat social',
        icon: FileSpreadsheet,
        iconBg: 'bg-gradient-to-tr from-amber-500 to-orange-500 text-white',
        description: 'La plateforme calcule automatiquement les heures prestées, heures de nuit/dimanche et heures supplémentaires, avec export officiel Excel / CSV conforme à l’arrêt CJUE C-55/18.',
        windowTitle: 'Registre de présence • Rapports & Export',
        screenshot: '/screenshots/fr/timesheets.png',
        guideSteps: [
          { num: '1', title: 'Suivez le direct', desc: 'Consultez les présences en temps réel dans « Rapports & Pointages ».' },
          { num: '2', title: 'Téléchargez le registre officiel', desc: 'Générez le relevé mensuel prêt pour contrôle SPF Emploi.' },
          { num: '3', title: 'Exportez pour la paie', desc: 'Téléchargez la synthèse Excel / CSV pour votre secrétariat social.' }
        ],
        actionLabel: 'Ouvrir Rapports & Pointages',
        actionPath: '/admin/timesheets',
        actionType: 'navigate'
      }
    ]
  },
  nl: {
    launcherTitle: 'Open QR Time AI-assistent',
    launcherLabel: 'QR Time AI-assistent',
    winClose: 'Sluiten',
    winMin: 'Minimaliseren',
    winReset: 'Resetten',
    assistantTitle: 'AI-assistent',
    backToChat: 'Terug naar AI-chat',
    openTourTitle: 'Rondleiding openen',
    quickTourBadge: 'Snelle gids',
    welcomeMsg: 'Hallo! Ik ben de QR Time AI-assistent. Waarmee kan ik u vandaag helpen?',
    errInvalid: 'Ongeldig antwoord van de server ontvangen. Probeer het opnieuw.',
    errNetwork: 'De verbinding met de AI-assistent werd tijdelijk onderbroken. Raadpleeg de visuele gids via het tabblad hierboven.',
    ipadPrompt: 'Hoe stel ik Begeleide toegang op iPad in voor Kiosk-modus?',
    topicsPrompt: 'Kies een onderwerp of stel een vraag:',
    topicTourTitle: 'Snelle platformrondleiding (4 stappen)',
    topicTourSub: 'Locaties • Kiosken • Werknemers • Rapporten',
    topicKioskTitle: 'Kiosk-tablet instellen',
    topicKioskSub: 'Verplichte locatie + Kiosk toevoegen',
    topicKioskQ: 'Kiosk-tablet configureren',
    topicIpadTitle: 'iPad Begeleide toegang gids',
    topicIpadSub: 'Scherm vergrendelen tegen verlaten',
    topicScanTitle: 'Scannen & Tijdregistratie werknemers',
    topicScanSub: 'Dynamische QR scannen met camera zonder app',
    topicScanQ: 'Hoe klokt een werknemer in?',
    topicExportTitle: 'Export & Loonrapporten',
    topicExportSub: 'Maandelijks PDF/Excel-register en verloning',
    topicExportQ: 'Hoe werkt het aanwezigheidsregister en de loonexport?',
    locActivePrefix: 'Actieve locatie:',
    locActiveDesc: 'Stap 1 is voltooid! U kunt nu uw Kiosk-tablet aanmaken.',
    locGoKiosk: 'Naar Kiosk-tablets (+ Kiosk toevoegen) →',
    nextStepsTitle: 'Volgende configuratiestappen',
    screensGuideBtn: 'Schermgids',
    nextStepsIntro: 'Klik op een stap om het aanmaakscherm direct te openen:',
    step1Badge: 'Stap 1 (Verplicht)',
    step1Title: 'Werklocatie',
    step1Desc: 'Zonder opgeslagen locatie kan er geen Kiosk worden aangemaakt.',
    step1Btn: 'Scherm Werklocatie toevoegen openen',
    step2Badge: 'Stap 2',
    step2Title: 'Kiosk-tablet',
    step2Desc: 'Voeg na de locatie de tablet toe en koppel deze.',
    step2Btn: 'Scherm Kiosk toevoegen openen',
    fullGuideLink: 'Volledige schermgids & vergrendeling Begeleide toegang →',
    thinking: 'De assistent denkt na…',
    inputPlaceholder: 'Stel een vraag… (bijv.: Hoe koppel ik een Kiosk?)',
    sendTitle: 'Verzenden',
    stepNav: ['1. Locatie', '2. Nieuwe Kiosk', '3. Tablet-link', '4. Kioskmodus'],
    v1Badge: 'STAP 1 • VERPLICHT VOOR KIOSK',
    of4: 'van 4',
    v1Title: 'Maak uw werklocatie aan (fysiek adres)',
    v1DescPrefix: 'Een Kiosk-scherm ',
    v1DescStrong: 'werkt niet zonder gekoppelde locatie',
    v1DescSuffix: '. Elke wandtablet moet weten op welke vestiging registraties worden opgeslagen.',
    v1Win: 'Werklocaties (/admin/locations)',
    stepWord: 'Stap',
    v1Alt: 'Werklocaties',
    v1OpenTitle: 'Werklocaties openen',
    v1GoBtn: 'Nu naar Werklocaties',
    nextStepBtn: 'Volgende stap →',
    v2Badge: 'STAP 2 • TERMINAL CONFIGUREREN',
    v2Title: 'Voeg de Kiosk toe en koppel de werklocatie',
    v2Desc1: 'Ga naar ',
    v2DescStrong1: 'Kiosk-tablets',
    v2Desc2: ', klik op ',
    v2DescStrong2: '+ Nieuwe Kiosk',
    v2Desc3: ', vul een naam in en kies de locatie uit stap 1.',
    v2Win: 'Kiosk-tablets (/admin/qr)',
    v2Alt: 'Kiosk-tablets',
    v2OpenTitle: 'Kiosk-tablets openen',
    v2GoBtn: 'Naar Kiosk-tablets',
    backArrow: '← Terug',
    step3Btn: 'Stap 3 →',
    v3Badge: 'STAP 3 • UNIEKE SCHERMLINK',
    v3Title: 'Kopieer de link en open deze op Tablet of TV',
    v3Desc1: 'Elke Kiosk heeft een unieke beveiligde link. Klik op ',
    v3DescStrong: 'Tablet-link kopiëren',
    v3Desc2: ' en open deze in Safari (iPad), Chrome (Android) of Smart TV.',
    v3Win: 'Kiosk-terminal volledig scherm',
    v3GoBtn: 'Kiosk-overzicht openen',
    step4Btn: 'Stap 4 (Kioskmodus) →',
    v4Badge: 'STAP 4 • BEVEILIGING & VERGRENDELING',
    v4Title: 'Vergrendel het tabletscherm (Kioskmodus)',
    devIpad: 'iPad (Apple)',
    devAndroid: 'Android-tablet',
    devTv: 'Smart TV / PC',
    v4IpadTitle: 'iPad instellen via Begeleide toegang (Guided Access):',
    v4Ipad1a: 'Ga op uw iPad naar ',
    v4Ipad1b: 'Instellingen → Toegankelijkheid → Begeleide toegang',
    v4Ipad1c: ' en schakel de optie in.',
    v4Ipad2a: 'Open ',
    v4Ipad2b: 'Safari',
    v4Ipad2c: ' en voer de gekopieerde link uit stap 3 in.',
    v4Ipad3a: 'Druk ',
    v4Ipad3b: '3 keer snel op de fysieke Power-knop',
    v4Ipad3c: ' (boven- of zijkant).',
    v4Ipad4a: 'Tik rechtsboven op ',
    v4Ipad4b: 'Start',
    v4Ipad4c: '.',
    v4Ipad5: 'De tablet is nu volledig vergrendeld op het prikklokscherm.',
    v4AndTitle: 'Android instellen via App vastzetten (App Pinning):',
    v4And1a: 'Ga op de tablet naar ',
    v4And1b: 'Instellingen → Beveiliging → App vastzetten',
    v4And1c: ' en schakel dit in.',
    v4And2a: 'Open ',
    v4And2b: 'Google Chrome',
    v4And2c: ' met de Kiosk-link.',
    v4And3a: 'Open recente apps, tik op het Chrome-icoon en kies ',
    v4And3b: 'Vastzetten (Pin)',
    v4And3c: '.',
    v4TvTitle: 'Smart TV of PC-scherm instellen:',
    v4Tv1: 'Open de tv-browser en ga naar de Kiosk-link.',
    v4Tv2a: 'Druk op ',
    v4Tv2b: 'F11',
    v4Tv2c: ' (toetsenbord/PC) of op ',
    v4Tv2d: 'Volledig scherm',
    v4Tv2e: ' in de tv-browser.',
    v4Tv3: 'De QR-code vernieuwt automatisch elke 5 seconden.',
    prevStep: '← Vorige stap',
    onbHeader: 'Startgids',
    onbSubSuffix: 'Uw stap-voor-stap gids',
    onbCloseTitle: 'Gids sluiten',
    onbHoverTitle: 'Klik om dit scherm in de app te openen',
    onbHoverBtn: 'Scherm openen in de app',
    onbHowTo: 'Zo gaat u te werk (stap voor stap):',
    onbDirectLink: 'Directe paginalink:',
    copyLinkTitle: 'Directe link kopiëren',
    copied: 'Gekopieerd!',
    copyLink: 'Link kopiëren',
    dontShowAgain: 'Volgende keer niet meer tonen',
    goToStep: 'Ga naar stap',
    backBtn: 'Vorige',
    nextBtn: 'Volgende',
    finishBtn: 'Begrepen, aan de slag!',
    quickQuestions: [
      { label: 'Snelle rondleiding (4 stappen)', action: 'tour', icon: Sparkles },
      { label: 'Stap 1: Werklocatie aanmaken', action: 'locations_new', icon: MapPin },
      { label: 'Stap 2: Nieuwe Kiosk toevoegen', action: 'qr_new', icon: TabletSmartphone },
      { label: 'Visuele gids (4 stappen)', action: 'guide', icon: BookOpen },
      { label: 'Hoe koppel ik een Kiosk?', icon: TabletSmartphone },
      { label: 'iPad Begeleide toegang instellen', action: 'ipad_guide', icon: ShieldCheck },
      { label: 'Hoe klokt een werknemer in?', icon: Smartphone }
    ],
    slides: [
      {
        id: 'welcome',
        badge: 'Startgids',
        badgeColor: 'ui-accent-badge',
        title: 'Welkom bij QR Time!',
        subtitle: 'Volledige bedrijfsconfiguratie in 4 eenvoudige stappen',
        isLogo: true,
        description: 'QR Time beschikt over een permanente AI-assistent rechtsonder. Volg de 4 onderstaande stappen om uw locatie, Kiosk-tablet en team in te stellen:',
        windowTitle: 'Dashboard • Live aanwezigheden & Opvolging',
        screenshot: '/screenshots/nl/dashboard.png',
        guideSteps: [
          { num: '1', title: 'Werklocatie', desc: 'Stel het bedrijfsadres en GPS-bereik in' },
          { num: '2', title: 'Kiosk-terminal', desc: 'Toon de dynamische QR-code op een tablet of monitor' },
          { num: '3', title: 'Medewerkers', desc: 'Scannen rechtstreeks met de telefooncamera, zonder app' },
          { num: '4', title: 'Rapporten & Loonexport', desc: 'Exporteer het officiële maandregister in Excel / CSV' }
        ],
        actionLabel: 'Start met stap 1: Werklocatie',
        actionPath: '/admin/locations',
        actionType: 'next'
      },
      {
        id: 'locations',
        badge: 'Stap 1 van 4',
        badgeColor: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
        title: 'Werklocatie aanmaken',
        subtitle: 'De fysieke locatie waar medewerkers inklokken',
        icon: MapPin,
        iconBg: 'ui-accent-solid',
        description: 'Definieer eerst een vestiging of werf (bijv. Hoofdkantoor, Magazijn, Werf) voordat u een Kiosk opstart. Elke locatie krijgt GPS-coördinaten.',
        windowTitle: 'Werklocaties • Adressen & GPS-radius',
        screenshot: '/screenshots/nl/locations.png',
        guideSteps: [
          { num: '1', title: 'Open Werklocaties', desc: 'Kies « Werklocaties » in het linkermenu.' },
          { num: '2', title: 'Klik op Toevoegen', desc: 'Druk op de blauwe knop « + Locatie toevoegen ».' },
          { num: '3', title: 'Vul in en sla op', desc: 'Geef de naam en het fysieke adres in.' }
        ],
        actionLabel: 'Werklocaties openen',
        actionPath: '/admin/locations',
        actionType: 'navigate'
      },
      {
        id: 'kiosks',
        badge: 'Stap 2 van 4',
        badgeColor: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400',
        title: 'Kiosk-tablet toevoegen',
        subtitle: 'Het vaste scherm bij de ingang voor QR-registratie',
        icon: TabletSmartphone,
        iconBg: 'bg-gradient-to-tr from-emerald-600 to-teal-500 text-white',
        description: 'De Kiosk toont een dynamische QR-code die elke 5 seconden ververst om misbruik met doorgestuurde foto’s te voorkomen.',
        windowTitle: 'Kiosk-tablets • Terminal & Beveiliging',
        screenshot: '/screenshots/nl/qr.png',
        guideSteps: [
          { num: '1', title: 'Open QR Kiosken', desc: 'Ga naar « QR Kiosken » en klik op « + Nieuwe Kiosk ».' },
          { num: '2', title: 'Koppel de locatie', desc: 'Selecteer de locatie uit stap 1 en geef de Kiosk een naam.' },
          { num: '3', title: 'Open op tablet', desc: 'Kopieer de beveiligde link naar uw iPad, Android-tablet of Smart TV.' }
        ],
        actionLabel: 'Kiosk-tablets openen',
        actionPath: '/admin/qr',
        actionType: 'navigate'
      },
      {
        id: 'employees',
        badge: 'Stap 3 van 4',
        badgeColor: 'bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-400',
        title: 'Medewerkers & Tijdregistratie',
        subtitle: 'Geen app vereist op de smartphones van medewerkers',
        icon: Users,
        iconBg: 'bg-gradient-to-tr from-purple-600 to-pink-500 text-white',
        description: 'Medewerkers hebben geen ingewikkeld account of app nodig: ze scannen simpelweg de QR-code op de tablet met hun telefooncamera.',
        windowTitle: 'HR-module • Teambeheer & Toegang',
        screenshot: '/screenshots/nl/employees.png',
        guideSteps: [
          { num: '1', title: 'Voeg medewerkers toe', desc: 'Vul onder « Personeel » naam, NISS/ID en werkrooster in.' },
          { num: '2', title: 'Scannen met camera', desc: 'De medewerker opent de telefooncamera en scant de Kiosk-QR.' },
          { num: '3', title: 'Direct geregistreerd', desc: 'Na een tik op In of Uit worden tijdstip en GPS opgeslagen.' }
        ],
        actionLabel: 'Personeel openen',
        actionPath: '/admin/employees',
        actionType: 'navigate'
      },
      {
        id: 'reports',
        badge: 'Stap 4 van 4',
        badgeColor: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400',
        title: 'Aanwezigheidsregister & Loonexport',
        subtitle: 'EU / Belgische naleving en export voor sociaal secretariaat',
        icon: FileSpreadsheet,
        iconBg: 'bg-gradient-to-tr from-amber-500 to-orange-500 text-white',
        description: 'Het platform berekent automatisch gewerkte uren, nacht-/zondaguren en overuren en levert een officieel Excel/CSV-overzicht conform HvJ C-55/18.',
        windowTitle: 'Aanwezigheidsregister • Rapportage & Export',
        screenshot: '/screenshots/nl/timesheets.png',
        guideSteps: [
          { num: '1', title: 'Live opvolgen', desc: 'Bekijk actuele aanwezigheden in « Urenstaten & Rapporten ».' },
          { num: '2', title: 'Officieel register', desc: 'Download het maandoverzicht klaar voor inspectie (FOD WASO).' },
          { num: '3', title: 'Loonexport', desc: 'Exporteer naar Excel / CSV voor uw sociaal secretariaat.' }
        ],
        actionLabel: 'Urenstaten openen',
        actionPath: '/admin/timesheets',
        actionType: 'navigate'
      }
    ]
  },
  en: {
    launcherTitle: 'Open QR Time AI Assistant',
    launcherLabel: 'QR Time AI Assistant',
    winClose: 'Close',
    winMin: 'Minimize',
    winReset: 'Reset',
    assistantTitle: 'AI Assistant',
    backToChat: 'Back to AI Chat',
    openTourTitle: 'Open Platform Guided Tour',
    quickTourBadge: 'Quick Tour',
    welcomeMsg: 'Hello! I am the QR Time AI assistant. How can I help you today?',
    errInvalid: 'Invalid response received from server. Please try again.',
    errNetwork: 'Connection to the AI assistant was temporarily interrupted. You can use the visual guide tab above.',
    ipadPrompt: 'How do I set up Guided Access on iPad for Kiosk mode?',
    topicsPrompt: 'Pick a topic or ask any question:',
    topicTourTitle: 'Quick Platform Tour (4 Steps)',
    topicTourSub: 'Locations • Kiosks • Employees • Reports',
    topicKioskTitle: 'Configure Kiosk Tablet',
    topicKioskSub: 'Required location + add a Kiosk screen',
    topicKioskQ: 'Configure Kiosk Tablet',
    topicIpadTitle: 'iPad Guided Access Guide',
    topicIpadSub: 'Lock tablet screen on attendance view',
    topicScanTitle: 'Employee QR Scan & Clocking',
    topicScanSub: 'Scan dynamic QR with phone camera, no app',
    topicScanQ: 'How does an employee clock in?',
    topicExportTitle: 'Payroll Export & Reports',
    topicExportSub: 'Monthly register PDF/Excel and payroll',
    topicExportQ: 'How do the attendance register and payroll export work?',
    locActivePrefix: 'Active location:',
    locActiveDesc: 'Step 1 is complete! You can now create your Kiosk tablet.',
    locGoKiosk: 'Go to Kiosk Tablets (+ Add Kiosk) →',
    nextStepsTitle: 'Guided Setup Steps',
    screensGuideBtn: 'Screen Guide',
    nextStepsIntro: 'Click any step below to open the creation screen directly:',
    step1Badge: 'Step 1 (Required)',
    step1Title: 'Work Location',
    step1Desc: 'A Kiosk cannot be created without at least one saved location.',
    step1Btn: 'Open Create Location Form',
    step2Badge: 'Step 2',
    step2Title: 'Kiosk Tablet',
    step2Desc: 'After saving the site, add the tablet and assign it to the location.',
    step2Btn: 'Open Create Kiosk Form',
    fullGuideLink: 'Full screen guide & Guided Access lock →',
    thinking: 'Assistant is thinking…',
    inputPlaceholder: 'Ask a question… (e.g. How do I connect a Kiosk?)',
    sendTitle: 'Send',
    stepNav: ['1. Location', '2. New Kiosk', '3. Tablet Link', '4. Kiosk Mode'],
    v1Badge: 'STEP 1 • REQUIRED BEFORE KIOSK',
    of4: 'of 4',
    v1Title: 'Create your Work Location (Physical site)',
    v1DescPrefix: 'A Kiosk screen ',
    v1DescStrong: 'cannot work without a linked location',
    v1DescSuffix: '. Each wall-mounted tablet must know which site attendance belongs to.',
    v1Win: 'Locations (/admin/locations)',
    stepWord: 'Step',
    v1Alt: 'Locations',
    v1OpenTitle: 'Open Locations',
    v1GoBtn: 'Go to Locations now',
    nextStepBtn: 'Next Step →',
    v2Badge: 'STEP 2 • TERMINAL SETUP',
    v2Title: 'Add Kiosk and link Work Location',
    v2Desc1: 'Go to ',
    v2DescStrong1: 'Kiosk Tablets',
    v2Desc2: ', click ',
    v2DescStrong2: '+ Add Kiosk',
    v2Desc3: ', enter a name, and pick the location created in Step 1.',
    v2Win: 'Kiosk Tablets (/admin/qr)',
    v2Alt: 'Kiosk Tablets',
    v2OpenTitle: 'Open Kiosk Tablets',
    v2GoBtn: 'Go to Kiosk Tablets',
    backArrow: '← Back',
    step3Btn: 'Step 3 →',
    v3Badge: 'STEP 3 • DEDICATED DISPLAY URL',
    v3Title: 'Copy the URL and open it on Tablet or TV',
    v3Desc1: 'Each Kiosk has a unique secure link. Click ',
    v3DescStrong: 'Copy Tablet Link',
    v3Desc2: ' and open it in Safari (iPad), Chrome (Android), or Smart TV.',
    v3Win: 'Kiosk Terminal Full Screen',
    v3GoBtn: 'Open Kiosks table',
    step4Btn: 'Step 4 (Kiosk Mode) →',
    v4Badge: 'STEP 4 • LOCKDOWN & SECURITY',
    v4Title: 'Lock Tablet Screen (Kiosk Mode)',
    devIpad: 'iPad (Apple)',
    devAndroid: 'Android Tablet',
    devTv: 'Smart TV / PC',
    v4IpadTitle: 'iPad Setup with Guided Access:',
    v4Ipad1a: 'On iPad, go to ',
    v4Ipad1b: 'Settings → Accessibility → Guided Access',
    v4Ipad1c: ' and enable it.',
    v4Ipad2a: 'Open ',
    v4Ipad2b: 'Safari',
    v4Ipad2c: ' and load the link copied in Step 3.',
    v4Ipad3a: 'Quickly ',
    v4Ipad3b: 'triple-press the physical Power button',
    v4Ipad3c: '.',
    v4Ipad4a: 'Tap ',
    v4Ipad4b: 'Start',
    v4Ipad4c: ' in the top-right corner.',
    v4Ipad5: 'The tablet is now locked on the attendance screen.',
    v4AndTitle: 'Android Setup with App Pinning:',
    v4And1a: 'On tablet, open ',
    v4And1b: 'Settings → Security → App Pinning',
    v4And1c: ' and turn it on.',
    v4And2a: 'Open ',
    v4And2b: 'Google Chrome',
    v4And2c: ' with the Kiosk URL.',
    v4And3a: 'Open Recent Apps, tap the Chrome icon and choose ',
    v4And3b: 'Pin',
    v4And3c: '.',
    v4TvTitle: 'Smart TV or PC Display Setup:',
    v4Tv1: 'Open the TV browser and go to the Kiosk link.',
    v4Tv2a: 'Press ',
    v4Tv2b: 'F11',
    v4Tv2c: ' (PC keyboard) or click ',
    v4Tv2d: 'Fullscreen',
    v4Tv2e: ' in the TV browser.',
    v4Tv3: 'The QR code refreshes dynamically every 5 seconds.',
    prevStep: '← Previous Step',
    onbHeader: 'Getting Started',
    onbSubSuffix: 'Your step-by-step guide',
    onbCloseTitle: 'Close guide',
    onbHoverTitle: 'Click to open this screen in the app',
    onbHoverBtn: 'Open Live Screen in App',
    onbHowTo: 'How it works (step by step):',
    onbDirectLink: 'Direct Page Link:',
    copyLinkTitle: 'Copy direct link',
    copied: 'Copied!',
    copyLink: 'Copy link',
    dontShowAgain: 'Do not show again next time',
    goToStep: 'Go to step',
    backBtn: 'Back',
    nextBtn: 'Next',
    finishBtn: 'Got it, let’s start!',
    quickQuestions: [
      { label: 'Quick Platform Tour', action: 'tour', icon: Sparkles },
      { label: 'Step 1: Create Location', action: 'locations_new', icon: MapPin },
      { label: 'Step 2: Add New Kiosk', action: 'qr_new', icon: TabletSmartphone },
      { label: 'Visual Guide (4 Steps)', action: 'guide', icon: BookOpen },
      { label: 'How do I connect a Kiosk?', icon: TabletSmartphone },
      { label: 'iPad Guided Access Setup', action: 'ipad_guide', icon: ShieldCheck },
      { label: 'How does an employee clock in?', icon: Smartphone }
    ],
    slides: [
      {
        id: 'welcome',
        badge: 'Getting Started',
        badgeColor: 'ui-accent-badge',
        title: 'Welcome to QR Time!',
        subtitle: 'Complete company setup in 4 simple steps',
        isLogo: true,
        description: 'QR Time includes a persistent assistant in the bottom-right corner. Follow these 4 steps to configure your site, Kiosk tablet, and staff:',
        windowTitle: 'Dashboard • Live Attendance & Monitoring',
        screenshot: '/screenshots/en/dashboard.png',
        guideSteps: [
          { num: '1', title: 'Work Location', desc: 'Set your company site address and GPS radius' },
          { num: '2', title: 'Kiosk Terminal', desc: 'Display a live dynamic QR code on tablet or screen' },
          { num: '3', title: 'Employees', desc: 'Scan directly with any phone camera, zero app required' },
          { num: '4', title: 'Reports & Payroll Export', desc: 'Download official Excel / CSV timesheets for payroll' }
        ],
        actionLabel: 'Start with Step 1: Location',
        actionPath: '/admin/locations',
        actionType: 'next'
      },
      {
        id: 'locations',
        badge: 'Step 1 of 4',
        badgeColor: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
        title: 'Create Work Location',
        subtitle: 'The physical site where clocking takes place',
        icon: MapPin,
        iconBg: 'ui-accent-solid',
        description: 'Before starting a Kiosk tablet, define a site (e.g. HQ, Warehouse, Job Site). GPS coordinates verify on-site attendance.',
        windowTitle: 'Locations • Addresses & GPS Perimeter',
        screenshot: '/screenshots/en/locations.png',
        guideSteps: [
          { num: '1', title: 'Open Locations', desc: 'Select “Locations” in the left navigation menu.' },
          { num: '2', title: 'Click Add', desc: 'Press the blue “+ Add Location” button.' },
          { num: '3', title: 'Fill and Save', desc: 'Enter site name and physical address.' }
        ],
        actionLabel: 'Open Locations',
        actionPath: '/admin/locations',
        actionType: 'navigate'
      },
      {
        id: 'kiosks',
        badge: 'Step 2 of 4',
        badgeColor: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400',
        title: 'Add Kiosk Tablet',
        subtitle: 'The entrance display employees scan',
        icon: TabletSmartphone,
        iconBg: 'bg-gradient-to-tr from-emerald-600 to-teal-500 text-white',
        description: 'The Kiosk shows a dynamic QR code regenerating every 5 seconds, preventing buddy-punching and shared photos.',
        windowTitle: 'Kiosk Tablets • Terminal & Security',
        screenshot: '/screenshots/en/qr.png',
        guideSteps: [
          { num: '1', title: 'Open QR Kiosks', desc: 'Open “QR Kiosks” and click “+ New Kiosk”.' },
          { num: '2', title: 'Assign Location', desc: 'Pick the site from Step 1 and name the Kiosk.' },
          { num: '3', title: 'Open on Tablet', desc: 'Copy the secure link to iPad, Android tablet, or Smart TV.' }
        ],
        actionLabel: 'Open Kiosk Tablets',
        actionPath: '/admin/qr',
        actionType: 'navigate'
      },
      {
        id: 'employees',
        badge: 'Step 3 of 4',
        badgeColor: 'bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-400',
        title: 'Employees & Clocking',
        subtitle: 'No mobile apps for employees to install',
        icon: Users,
        iconBg: 'bg-gradient-to-tr from-purple-600 to-pink-500 text-white',
        description: 'Workers only need their phone’s built-in camera app to scan the QR code displayed on the kiosk screen.',
        windowTitle: 'HR Module • Staff & Access',
        screenshot: '/screenshots/en/employees.png',
        guideSteps: [
          { num: '1', title: 'Add Employees', desc: 'Under “Employees”, enter name, national ID, and shift schedule.' },
          { num: '2', title: 'Scan with Camera', desc: 'Employee opens the phone camera and scans the tablet QR code.' },
          { num: '3', title: 'Instant Log', desc: 'Tap Clock In or Out — time and GPS position are saved.' }
        ],
        actionLabel: 'Open Employees',
        actionPath: '/admin/employees',
        actionType: 'navigate'
      },
      {
        id: 'reports',
        badge: 'Step 4 of 4',
        badgeColor: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400',
        title: 'Attendance Register & Payroll Export',
        subtitle: 'EU / Belgian compliance and payroll-ready Excel exports',
        icon: FileSpreadsheet,
        iconBg: 'bg-gradient-to-tr from-amber-500 to-orange-500 text-white',
        description: 'Worked hours, night/Sunday premiums, and overtime are computed automatically, with CJEU C-55/18 compliant Excel/CSV registers ready for export.',
        windowTitle: 'Attendance Register • Reports & Export',
        screenshot: '/screenshots/en/timesheets.png',
        guideSteps: [
          { num: '1', title: 'Track Live', desc: 'View live attendance in “Timesheets & Reports”.' },
          { num: '2', title: 'Download Register', desc: 'Export compliant monthly PDF/Excel inspection logs.' },
          { num: '3', title: 'Payroll Export', desc: 'Download Excel / CSV summaries for payroll processing.' }
        ],
        actionLabel: 'Open Timesheets & Reports',
        actionPath: '/admin/timesheets',
        actionType: 'navigate'
      }
    ]
  }
};

export default function AiHelpAssistant({ tenant, themeColor = '#18181B', pageContext = '' }) {
  const { language } = useTranslation();
  const langCode = ['fr', 'nl', 'en'].includes(language) ? language : 'fr';
  const A = AI_COPY[langCode] || AI_COPY.fr;
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('chat'); // 'chat' | 'visualGuide'
  const [guideStep, setGuideStep] = useState(1);
  const [devicePlatform, setDevicePlatform] = useState('ipad'); // 'ipad' | 'android' | 'tv'
  const [copiedLink, setCopiedLink] = useState(false);
  const chatWindowRef = useRef(null);
  const launcherRef = useRef(null);

  // Logo-ul oficial QR Time sau cel personalizat al companiei
  const brandLogoUrl = (tenant?.logo_url && !tenant.logo_url.includes('default') && !tenant.logo_url.includes('1792931780859'))
    ? tenant.logo_url
    : '/favicon.png';

  // Stare pentru modalul de Onboarding la prima încărcare
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(0);
  const [dontShowAgain, setDontShowAgain] = useState(false);

  // Verificare la prima încărcare a aplicației (dacă utilizatorul nu a văzut încă ghidul)
  useEffect(() => {
    try {
      const seen = localStorage.getItem('qrp_onboarding_assistant_seen');
      if (!seen) {
        const timer = setTimeout(() => {
          setShowOnboarding(true);
        }, 650);
        return () => clearTimeout(timer);
      }
    } catch (e) {
      // Ignorăm eventualele restricții de localStorage
    }
  }, []);

  // Ascultare evenimente globale pentru deschiderea ghidului din Sidebar sau alte butoane externe
  useEffect(() => {
    const handleOpenVisualGuide = (e) => {
      setIsOpen(true);
      setActiveTab('visualGuide');
      if (e?.detail?.step) {
        setGuideStep(e.detail.step);
      }
    };

    const handleOpenTour = () => {
      handleOpenOnboarding();
    };

    window.addEventListener('open-visual-guide', handleOpenVisualGuide);
    window.addEventListener('open-platform-tour', handleOpenTour);

    return () => {
      window.removeEventListener('open-visual-guide', handleOpenVisualGuide);
      window.removeEventListener('open-platform-tour', handleOpenTour);
    };
  }, []);

  // Închidere automată a ferestrei de chat la accesarea oricărei pagini pe site (schimbare de rută)
  useEffect(() => {
    setIsOpen(false);
  }, [pageContext]);

  // Închidere la click în afara ferestrei de chat sau la tasta Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event) => {
      if (
        chatWindowRef.current && 
        !chatWindowRef.current.contains(event.target) &&
        (!launcherRef.current || !launcherRef.current.contains(event.target))
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);


  const onboardingSlides = A.slides;

  const handleOpenOnboarding = () => {
    setOnboardingStep(0);
    setDontShowAgain(false);
    setShowOnboarding(true);
  };

  const handleCloseOnboarding = () => {
    if (dontShowAgain) {
      try {
        localStorage.setItem('qrp_onboarding_assistant_seen', 'true');
      } catch (e) {}
    }
    setShowOnboarding(false);
  };

  const handleSlideAction = (slide) => {
    if (slide.actionType === 'navigate' && slide.actionPath) {
      handleCloseOnboarding();
      handleNavigateTo(slide.actionPath);
    } else if (slide.actionType === 'next') {
      setOnboardingStep(prev => Math.min(prev + 1, onboardingSlides.length - 1));
    }
  };

  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      isWelcome: true,
      text: A.welcomeMsg
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    setMessages(prev =>
      prev.map((m, idx) => (idx === 0 && m.isWelcome ? { ...m, text: A.welcomeMsg } : m))
    );
  }, [language]);

  const quickQuestions = A.quickQuestions;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen && activeTab === 'chat') {
      scrollToBottom();
    }
  }, [messages, isOpen, activeTab]);

  const handleSend = async (customText = null) => {
    const textToSend = (typeof customText === 'string' ? customText : input).trim();
    if (!textToSend || loading) return;

    const newHistory = [
      ...messages,
      { role: 'user', text: textToSend }
    ];

    setMessages(newHistory);
    setInput('');
    setLoading(true);

    try {
      const baseUrl = import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001');
      const res = await fetch(`${baseUrl}/api/ai/assistant`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: textToSend,
          tenantId: tenant?.id,
          language,
          pageContext: pageContext || window.location.pathname,
          history: newHistory.slice(-6).map(m => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            text: m.text
          }))
        })
      });

      if (!res.ok) {
        throw new Error(A.errInvalid);
      }

      const data = await res.json();
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          text: data.answer || A.errInvalid
        }
      ]);
    } catch (err) {
      console.error('[AiAssistant] Error:', err);
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          text: A.errNetwork
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleResetChat = () => {
    setMessages([
      {
        role: 'assistant',
        isWelcome: true,
        text: A.welcomeMsg
      }
    ]);
  };

  const handleNavigateTo = (path) => {
    try {
      navigate(path);
      setIsOpen(false);
    } catch (e) {
      window.location.href = path;
    }
  };

  const handleQuickQuestionClick = (q) => {
    if (q.action === 'tour') {
      handleOpenOnboarding();
    } else if (q.action === 'locations_new') {
      handleNavigateTo('/admin/locations?action=new');
    } else if (q.action === 'qr_new') {
      handleNavigateTo('/admin/qr?action=new');
    } else if (q.action === 'guide') {
      setActiveTab('visualGuide');
    } else if (q.action === 'ipad_guide') {
      handleSend(A.ipadPrompt);
    } else {
      handleSend(q.label);
    }
  };

  // Formatare simplă text markdown fără fonturi robotizate și fără emoji
  const renderFormattedText = (text) => {
    if (!text) return null;
    const lines = text.split('\n');
    return lines.map((line, idx) => {
      // Bold handling
      const parts = line.split(/(\*\*.*?\*\*)/g);
      const formattedParts = parts.map((part, pIdx) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={pIdx} className="font-bold text-slate-900 dark:text-white">{part.slice(2, -2)}</strong>;
        }
        return part;
      });

      if (line.trim().startsWith('### ')) {
        return (
          <h4 key={idx} className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm mt-2 mb-1 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--tenant-accent)] shrink-0"></span>
            <span>{line.replace('### ', '')}</span>
          </h4>
        );
      }

      if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
        return (
          <div key={idx} className="flex items-start gap-2 ml-2 my-1 text-slate-700 dark:text-slate-300">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--tenant-accent)] mt-2 shrink-0"></span>
            <span>{formattedParts}</span>
          </div>
        );
      }

      if (/^\d+\./.test(line.trim())) {
        return (
          <div key={idx} className="my-1.5 text-slate-800 dark:text-slate-200">
            {formattedParts}
          </div>
        );
      }

      if (line.trim() === '') {
        return <div key={idx} className="h-1.5"></div>;
      }

      return (
        <p key={idx} className="my-1 text-slate-700 dark:text-slate-300 leading-relaxed">
          {formattedParts}
        </p>
      );
    });
  };

  const isKioskRelated = (text) => {
    if (!text) return false;
    const lower = text.toLowerCase();
    return lower.includes('kiosk') || lower.includes('tablet') || lower.includes('ecran') || lower.includes('écran') || lower.includes('scherm') || lower.includes('screen') || lower.includes('locati') || lower.includes('site de travail');
  };

  return (
    <>
      {/* Keyframe styles pentru animațiile QR-ului și efectul de atenție periodică */}
      <style>{`
        @keyframes smoothQrLaser {
          0% {
            top: 10%;
            opacity: 0.2;
          }
          18% {
            opacity: 1;
          }
          50% {
            top: 80%;
            opacity: 1;
          }
          82% {
            opacity: 1;
          }
          100% {
            top: 10%;
            opacity: 0.2;
          }
        }
        @keyframes qrBreathe {
          0%, 100% {
            transform: scale(1);
            filter: drop-shadow(0 0 0px rgba(255,255,255,0));
          }
          50% {
            transform: scale(1.05);
            filter: drop-shadow(0 0 4px rgba(255,255,255,0.7));
          }
        }
        @keyframes attentionWiggle {
          0%, 82%, 100% {
            transform: scale(1) rotate(0deg);
          }
          85% {
            transform: scale(1.04) rotate(-2deg);
          }
          88% {
            transform: scale(1.05) rotate(2.5deg);
          }
          91% {
            transform: scale(1.03) rotate(-1.5deg);
          }
          94% {
            transform: scale(1.02) rotate(1deg);
          }
          97% {
            transform: scale(1) rotate(0deg);
          }
        }
        @keyframes haloWave {
          0%, 82% {
            opacity: 0;
            transform: scale(0.96);
          }
          86% {
            opacity: 0.65;
          }
          95% {
            opacity: 0;
            transform: scale(1.18);
          }
          100% {
            opacity: 0;
            transform: scale(1.22);
          }
        }
      `}</style>

      {/* macOS Style Floating Launcher Pill */}
      <div className="fixed bottom-6 right-6 z-40">
        {!isOpen && (
          <div className="relative">
            {/* Halo fin de lumină sincronizat cu mișcarea periodică de atenție */}
            <div 
              className="absolute inset-0 rounded-full border border-[var(--tenant-accent-border)] pointer-events-none"
              style={{ animation: 'haloWave 6.5s ease-out infinite' }}
            />

            <button
              ref={launcherRef}
              type="button"
              onClick={() => setIsOpen(true)}
              aria-label={A.launcherLabel}
              className="relative flex items-center gap-3 pl-2 pr-4 py-2 rounded-full bg-slate-900 hover:bg-slate-800 text-white shadow-[0_14px_36px_-4px_rgba(0,0,0,0.5)] border border-slate-700/80 hover:border-[var(--tenant-accent)] ring-1 ring-white/15 transition-all duration-200 hover:scale-105 active:scale-95 whitespace-nowrap shrink-0 group cursor-pointer"
              style={{ animation: 'attentionWiggle 6.5s ease-in-out infinite' }}
              title={A.launcherTitle}
            >
              {/* Logo Oficial QR Time cu respirație luminoasă și laser optic */}
              <div className="relative w-9 h-9 rounded-full ui-accent-solid flex items-center justify-center shrink-0 border border-white/20 group-hover:scale-105 transition-transform overflow-hidden">
                <div className="animate-qr-breathe">
                  <QrCode size={19} strokeWidth={2.4} />
                </div>
                <div 
                  className="absolute left-1 right-1 h-[2px] bg-gradient-to-r from-transparent via-cyan-300 to-transparent rounded-full shadow-[0_0_8px_2px_rgba(56,189,248,0.95)] z-20 pointer-events-none animate-qr-laser"
                />
              </div>

              <span className="font-bold text-xs sm:text-sm tracking-tight text-white whitespace-nowrap shrink-0 pr-1">
                {A.launcherLabel}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* macOS Window Card */}
      {isOpen && (
        <div 
          ref={chatWindowRef}
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[415px] h-[525px] max-h-[82vh] ui-glass-popover rounded-2xl shadow-[0_20px_50px_-10px_rgba(0,0,0,0.32)] flex flex-col overflow-hidden animate-in slide-in-from-bottom-5 fade-in duration-200"
        >
          
          {/* macOS Title Bar with Traffic Lights */}
          <div className="px-3.5 py-2.5 bg-slate-100/80 dark:bg-slate-800/70 border-b border-slate-200/70 dark:border-slate-800 flex items-center justify-between select-none shrink-0">
            {/* Traffic Lights */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsOpen(false)}
                className="w-3 h-3 rounded-full bg-[#FF5F56] border border-[#E0443E] hover:opacity-80 active:opacity-60 transition-opacity cursor-pointer shadow-xs flex items-center justify-center group"
                title={A.winClose}
                aria-label={A.winClose}
              >
                <X size={8} className="text-[#4A0002] opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="w-3 h-3 rounded-full bg-[#FFBD2E] border border-[#DEA123] hover:opacity-80 active:opacity-60 transition-opacity cursor-pointer shadow-xs flex items-center justify-center group"
                title={A.winMin}
                aria-label={A.winMin}
              >
                <Minus size={8} className="text-[#5B3E00] opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
              <button
                onClick={handleResetChat}
                className="w-3 h-3 rounded-full bg-[#27C93F] border border-[#1AAB29] hover:opacity-80 active:opacity-60 transition-opacity cursor-pointer shadow-xs flex items-center justify-center group"
                title={A.winReset}
                aria-label={A.winReset}
              >
                <RotateCcw size={7} className="text-[#004A0E] opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            </div>

            {activeTab === 'chat' ? (
              <div className="flex items-center gap-1.5 shrink-0">
                <Bot size={13} className="ui-accent-text shrink-0" />
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100 whitespace-nowrap shrink-0">
                  {A.assistantTitle}
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setActiveTab('chat')}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-2xs"
              >
                <ChevronLeft size={13} className="shrink-0 ui-accent-text" />
                <span className="whitespace-nowrap shrink-0">{A.backToChat}</span>
              </button>
            )}

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleOpenOnboarding}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-slate-700 dark:text-slate-300 hover:ui-accent-text bg-slate-100 dark:bg-slate-800 transition-colors whitespace-nowrap shrink-0 border border-slate-200/80 dark:border-slate-700/60 cursor-pointer"
                title={A.openTourTitle}
              >
                <img src={brandLogoUrl} alt="Logo" className="w-3.5 h-3.5 object-contain rounded-full shrink-0" />
                <span>{A.quickTourBadge}</span>
              </button>
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                <span className="hidden sm:inline">Online</span>
              </div>
            </div>
          </div>

          {/* TAB 1: Conversație Chat AI */}
          {activeTab === 'chat' && (
            <>
              {/* Quick Questions macOS Segmented Chips (afișate doar în conversație activă) */}
              {messages.length > 1 && (
                <div className="px-3 py-2 bg-slate-50/80 dark:bg-slate-900/60 border-b border-slate-200/60 dark:border-slate-800/60 overflow-x-auto flex items-center gap-1.5 scrollbar-none shrink-0">
                  {quickQuestions.map((q, qIdx) => {
                    const IconComp = q.icon;
                    return (
                      <button
                        type="button"
                        key={qIdx}
                        onClick={() => handleQuickQuestionClick(q)}
                        disabled={loading}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-[var(--tenant-accent)] hover:ui-accent-text transition-all whitespace-nowrap shrink-0 shadow-xs disabled:opacity-50 cursor-pointer"
                      >
                        <IconComp size={11} className="ui-accent-text shrink-0" />
                        <span className="whitespace-nowrap shrink-0">{q.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-slate-50/30 dark:bg-slate-950/20">
                {messages.map((msg, mIdx) => {
                  const isUser = msg.role === 'user';
                  // Cardul de pași apare DOAR după ce utilizatorul întreabă sau alege un topic (niciodată la deschidere pe mIdx === 0)
                  const showInteractiveCard = !isUser && mIdx > 0 && (isKioskRelated(msg.text) || msg.actionType === 'show_inline_create');
                  const isLocationSuccess = !isUser && msg.actionType === 'location_created';

                  return (
                    <div 
                      key={mIdx} 
                      className={`flex items-start gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
                    >
                      {!isUser && (
                        <div className="relative w-7 h-7 rounded-full overflow-hidden shadow-xs shrink-0 mt-0.5 border border-slate-200/60 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center justify-center p-0.5">
                          <img 
                            src={brandLogoUrl} 
                            alt="Logo" 
                            className="w-full h-full object-contain rounded-full" 
                          />
                          <div 
                            className="absolute left-0.5 right-0.5 h-[1.5px] bg-gradient-to-r from-transparent via-cyan-200 to-transparent rounded-full shadow-[0_0_5px_1px_rgba(56,189,248,0.9)] z-20 pointer-events-none"
                            style={{ animation: 'smoothQrLaser 2.2s ease-in-out infinite' }}
                          />
                        </div>
                      )}

                      <div 
                        className={`max-w-[88%] text-xs sm:text-sm leading-relaxed ${
                          isUser 
                            ? 'rounded-2xl rounded-br-sm px-4 py-2.5 shadow-xs font-medium' 
                            : 'bg-white/95 dark:bg-slate-800/95 text-slate-800 dark:text-slate-200 rounded-2xl rounded-bl-sm px-4 py-3 border border-slate-200/70 dark:border-white/10 shadow-xs'
                        }`}
                        style={isUser ? { backgroundColor: 'var(--tenant-accent)', color: 'var(--tenant-accent-fg)' } : undefined}
                      >
                        {isUser ? (
                          <p className="whitespace-pre-wrap">{msg.text}</p>
                        ) : (
                          <div className="space-y-1">
                            {renderFormattedText(msg.text)}

                            {mIdx === 0 && messages.length === 1 && (
                              <div className="mt-3 pt-2.5 border-t border-slate-200/60 dark:border-slate-700/60 space-y-2">
                                <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                                  <Sparkles size={12} className="ui-accent-text shrink-0" />
                                  <span>{A.topicsPrompt}</span>
                                </div>

                                <div className="grid grid-cols-1 gap-1.5">
                                  <button
                                    type="button"
                                    onClick={handleOpenOnboarding}
                                    className="w-full flex items-center justify-between p-2 ui-inset-card hover:border-[var(--tenant-accent)] transition-all text-left group cursor-pointer shadow-2xs"
                                  >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      <div className="w-6 h-6 rounded-lg overflow-hidden shrink-0 shadow-xs flex items-center justify-center bg-white dark:bg-slate-800 border border-[var(--ui-separator)] p-0.5">
                                        <img src={brandLogoUrl} alt="Logo" className="w-full h-full object-contain rounded-md" />
                                      </div>
                                      <div className="min-w-0">
                                        <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                                          {A.topicTourTitle}
                                        </div>
                                        <div className="text-[10px] text-slate-600 dark:text-slate-400 truncate">
                                          {A.topicTourSub}
                                        </div>
                                      </div>
                                    </div>
                                    <ChevronRight size={13} className="ui-accent-text group-hover:translate-x-0.5 transition-all shrink-0 ml-1" />
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleSend(A.topicKioskQ)}
                                    className="w-full flex items-center justify-between p-2 rounded-xl bg-slate-50/90 hover:bg-slate-100/80 dark:bg-slate-800/80 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700/70 transition-all text-left group cursor-pointer shadow-2xs"
                                  >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      <div className="ui-accent-badge w-6 h-6 rounded-lg flex items-center justify-center shrink-0">
                                        <TabletSmartphone size={13} />
                                      </div>
                                      <div className="min-w-0">
                                        <div className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                                          {A.topicKioskTitle}
                                        </div>
                                        <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                                          {A.topicKioskSub}
                                        </div>
                                      </div>
                                    </div>
                                    <ChevronRight size={13} className="ui-accent-text group-hover:translate-x-0.5 transition-all shrink-0 ml-1" />
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleSend(A.ipadPrompt)}
                                    className="w-full flex items-center justify-between p-2 rounded-xl bg-slate-50/90 hover:bg-slate-100/80 dark:bg-slate-800/80 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700/70 transition-all text-left group cursor-pointer shadow-2xs"
                                  >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      <div className="ui-accent-badge w-6 h-6 rounded-lg flex items-center justify-center shrink-0">
                                        <ShieldCheck size={13} />
                                      </div>
                                      <div className="min-w-0">
                                        <div className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                                          {A.topicIpadTitle}
                                        </div>
                                        <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                                          {A.topicIpadSub}
                                        </div>
                                      </div>
                                    </div>
                                    <ChevronRight size={13} className="ui-accent-text group-hover:translate-x-0.5 transition-all shrink-0 ml-1" />
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleSend(A.topicScanQ)}
                                    className="w-full flex items-center justify-between p-2 rounded-xl bg-slate-50/90 hover:bg-emerald-50/50 dark:bg-slate-800/80 dark:hover:bg-emerald-950/30 border border-slate-200/80 hover:border-emerald-400/60 dark:border-slate-700/70 transition-all text-left group cursor-pointer shadow-2xs"
                                  >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      <div className="w-6 h-6 rounded-lg bg-emerald-100/80 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                                        <Smartphone size={13} />
                                      </div>
                                      <div className="min-w-0">
                                        <div className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                                          {A.topicScanTitle}
                                        </div>
                                        <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                                          {A.topicScanSub}
                                        </div>
                                      </div>
                                    </div>
                                    <ChevronRight size={13} className="text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all shrink-0 ml-1" />
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleSend(A.topicExportQ)}
                                    className="w-full flex items-center justify-between p-2 rounded-xl bg-slate-50/90 hover:bg-amber-50/50 dark:bg-slate-800/80 dark:hover:bg-amber-950/30 border border-slate-200/80 hover:border-amber-400/60 dark:border-slate-700/70 transition-all text-left group cursor-pointer shadow-2xs"
                                  >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      <div className="w-6 h-6 rounded-lg bg-amber-100/80 dark:bg-amber-900/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                                        <FileSpreadsheet size={13} />
                                      </div>
                                      <div className="min-w-0">
                                        <div className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                                          {A.topicExportTitle}
                                        </div>
                                        <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                                          {A.topicExportSub}
                                        </div>
                                      </div>
                                    </div>
                                    <ChevronRight size={13} className="text-slate-400 group-hover:text-amber-600 group-hover:translate-x-0.5 transition-all shrink-0 ml-1" />
                                  </button>
                                </div>
                              </div>
                            )}

                            {isLocationSuccess && (
                              <div className="mt-3 pt-3 border-t border-slate-200/70 dark:border-slate-700/70">
                                <div className="p-3.5 rounded-2xl bg-emerald-50/90 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 shadow-xs space-y-2">
                                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                                    <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                                    <span>{A.locActivePrefix} {msg.createdLocationName}</span>
                                  </div>
                                  <p className="text-[11px] text-slate-600 dark:text-slate-300">
                                    {A.locActiveDesc}
                                  </p>
                                  <div className="pt-1 flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => handleNavigateTo('/admin/qr?action=new')}
                                      className="ui-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                                    >
                                      <TabletSmartphone size={13} className="shrink-0" />
                                      <span>{A.locGoKiosk}</span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}

                            {showInteractiveCard && (
                              <div className="mt-3 pt-3 border-t border-slate-200/70 dark:border-slate-700/70 space-y-2.5">
                                <div className="ui-inset-card p-3.5 rounded-2xl space-y-2.5">
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-1.5 min-w-0">
                                      <Sparkles size={14} className="ui-accent-text shrink-0" />
                                      <span className="text-xs font-bold text-slate-900 dark:text-white whitespace-nowrap shrink-0">
                                        {A.nextStepsTitle}
                                      </span>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => setActiveTab('visualGuide')}
                                      className="ui-btn-secondary inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold whitespace-nowrap shrink-0 cursor-pointer"
                                    >
                                      <BookOpen size={11} className="ui-accent-text shrink-0" />
                                      <span>{A.screensGuideBtn}</span>
                                    </button>
                                  </div>

                                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-normal">
                                    {A.nextStepsIntro}
                                  </p>

                                  <div className="ui-card p-3 rounded-2xl space-y-2">
                                    <div className="flex items-center gap-1.5">
                                      <span className="ui-accent-badge px-2 py-0.5 rounded-full text-[10px] font-extrabold whitespace-nowrap shrink-0">
                                        {A.step1Badge}
                                      </span>
                                      <span className="text-xs font-bold text-slate-900 dark:text-white whitespace-nowrap shrink-0">
                                        {A.step1Title}
                                      </span>
                                    </div>
                                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-normal">
                                      {A.step1Desc}
                                    </p>
                                    <button
                                      type="button"
                                      onClick={() => handleNavigateTo('/admin/locations?action=new')}
                                      className="ui-btn-primary w-full flex items-center justify-between px-3.5 py-2 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer group"
                                    >
                                      <div className="flex items-center gap-2 min-w-0">
                                        <MapPin size={13} className="shrink-0" />
                                        <span className="whitespace-nowrap shrink-0 truncate">{A.step1Btn}</span>
                                      </div>
                                      <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform shrink-0" />
                                    </button>
                                  </div>

                                  <div className="ui-card p-3 rounded-2xl space-y-2">
                                    <div className="flex items-center gap-1.5">
                                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200 border border-slate-200/80 dark:border-white/10 whitespace-nowrap shrink-0">
                                        {A.step2Badge}
                                      </span>
                                      <span className="text-xs font-bold text-slate-900 dark:text-white whitespace-nowrap shrink-0">
                                        {A.step2Title}
                                      </span>
                                    </div>
                                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-normal">
                                      {A.step2Desc}
                                    </p>
                                    <button
                                      type="button"
                                      onClick={() => handleNavigateTo('/admin/qr?action=new')}
                                      className="ui-btn-secondary w-full flex items-center justify-between px-3.5 py-2 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer group"
                                    >
                                      <div className="flex items-center gap-2 min-w-0">
                                        <TabletSmartphone size={13} className="ui-accent-text shrink-0" />
                                        <span className="whitespace-nowrap shrink-0 truncate">{A.step2Btn}</span>
                                      </div>
                                      <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform shrink-0" />
                                    </button>
                                  </div>

                                  <div className="pt-0.5 text-center">
                                    <button
                                      type="button"
                                      onClick={() => setActiveTab('visualGuide')}
                                      className="text-[11px] font-semibold ui-accent-text hover:underline cursor-pointer whitespace-nowrap shrink-0"
                                    >
                                      {A.fullGuideLink}
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

                {loading && (
                  <div className="flex items-start gap-2.5 justify-start">
                    <div className="ui-accent-solid relative w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 overflow-hidden">
                      <QrCode size={13} className="relative z-10" />
                      <div 
                        className="absolute left-1 right-1 h-[1.5px] bg-gradient-to-r from-transparent via-white/80 to-transparent rounded-full shadow-[0_0_5px_1px_rgba(255,255,255,0.65)] z-20 pointer-events-none"
                        style={{ animation: 'smoothQrLaser 2.2s ease-in-out infinite' }}
                      />
                    </div>
                    <div className="ui-card rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full ui-accent-solid animate-bounce"></div>
                      <div className="w-2 h-2 rounded-full ui-accent-solid animate-bounce [animation-delay:0.2s]"></div>
                      <div className="w-2 h-2 rounded-full ui-accent-solid animate-bounce [animation-delay:0.4s]"></div>
                      <span className="text-xs text-slate-400 font-medium ml-1">{A.thinking}</span>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Input Footer in macOS Spotlight Style */}
              <div className="p-3 bg-white/80 dark:bg-slate-900/80 border-t border-slate-200/70 dark:border-slate-800 shrink-0">
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSend();
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={A.inputPlaceholder}
                    disabled={loading}
                    className="flex-1 px-4 h-10 text-base sm:text-sm rounded-full bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700 text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none transition-shadow font-medium"
                  />
                  <button
                    type="submit"
                    disabled={!input.trim() || loading}
                    className="ui-accent-solid w-10 h-10 rounded-full flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 active:scale-95 transition-opacity shrink-0 cursor-pointer"
                    title={A.sendTitle}
                    aria-label={A.sendTitle}
                  >
                    <Send size={15} />
                  </button>
                </form>
              </div>
            </>
          )}

          {/* TAB 2: Interactive Visual Screen Guide */}
          {activeTab === 'visualGuide' && (
            <div className="flex-1 overflow-y-auto overscroll-contain flex flex-col p-4 bg-slate-50/60 dark:bg-slate-950/40">
              
              {/* Stepper Horizontal Navigation Bar */}
              <div className="ui-segmented grid grid-cols-4 gap-1.5 p-1 rounded-full mb-3.5 shrink-0">
                {[
                  { step: 1, label: A.stepNav[0], icon: MapPin },
                  { step: 2, label: A.stepNav[1], icon: TabletSmartphone },
                  { step: 3, label: A.stepNav[2], icon: Copy },
                  { step: 4, label: A.stepNav[3], icon: Lock }
                ].map((s) => {
                  const IconC = s.icon;
                  const isActive = guideStep === s.step;
                  const isDone = guideStep > s.step;
                  return (
                    <button
                      key={s.step}
                      type="button"
                      onClick={() => setGuideStep(s.step)}
                      className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-full text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'ui-accent-solid shadow-xs'
                          : isDone
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {isDone ? <CheckCircle2 size={11} className="shrink-0" /> : <IconC size={11} className="shrink-0" />}
                      <span className="truncate">{s.label}</span>
                    </button>
                  );
                })}
              </div>

              {guideStep === 1 && (
                <div className="flex-1 flex flex-col space-y-3 animate-in fade-in duration-150">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300/60 whitespace-nowrap shrink-0">
                      {A.v1Badge}
                    </span>
                    <span className="text-xs text-slate-400 font-semibold">1 {A.of4}</span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {A.v1Title}
                  </h3>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {A.v1DescPrefix}<strong>{A.v1DescStrong}</strong>{A.v1DescSuffix}
                  </p>

                  <div className="rounded-2xl border border-slate-300/80 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
                    <div className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between text-[11px] text-slate-500 font-medium">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-red-400"></span>
                        <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                        <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                        <span className="ml-1 font-semibold text-slate-700 dark:text-slate-300">{A.v1Win}</span>
                      </div>
                      <span className="text-[10px] font-bold ui-accent-text">{A.stepWord} 1</span>
                    </div>

                    <div 
                      className="relative group cursor-pointer overflow-hidden bg-white dark:bg-slate-900"
                      onClick={() => handleNavigateTo('/admin/locations')}
                      title={A.v1OpenTitle}
                    >
                      <img 
                        src={`/screenshots/${langCode}/locations.png`} 
                        alt={A.v1Alt} 
                        className="block w-full aspect-[32/19] object-cover object-top group-hover:scale-[1.01] transition-transform duration-200"
                        loading="lazy"
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleNavigateTo('/admin/locations')}
                      className="ui-btn-primary px-4 py-2 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <MapPin size={13} className="shrink-0" />
                      <span>{A.v1GoBtn}</span>
                      <ArrowRight size={13} className="shrink-0" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setGuideStep(2)}
                      className="px-3.5 py-2 rounded-full text-xs font-semibold bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {A.nextStepBtn}
                    </button>
                  </div>
                </div>
              )}

              {guideStep === 2 && (
                <div className="flex-1 flex flex-col space-y-3 animate-in fade-in duration-150">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold ui-accent-badge whitespace-nowrap shrink-0">
                      {A.v2Badge}
                    </span>
                    <span className="text-xs text-slate-400 font-semibold">2 {A.of4}</span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {A.v2Title}
                  </h3>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {A.v2Desc1}<strong>{A.v2DescStrong1}</strong>{A.v2Desc2}<strong>{A.v2DescStrong2}</strong>{A.v2Desc3}
                  </p>

                  <div className="rounded-2xl border border-slate-300/80 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
                    <div className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between text-[11px] text-slate-500 font-medium">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-red-400"></span>
                        <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                        <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                        <span className="ml-1 font-semibold text-slate-700 dark:text-slate-300">{A.v2Win}</span>
                      </div>
                      <span className="text-[10px] font-bold ui-accent-text">{A.stepWord} 2</span>
                    </div>

                    <div 
                      className="relative group cursor-pointer overflow-hidden bg-white dark:bg-slate-900"
                      onClick={() => handleNavigateTo('/admin/qr')}
                      title={A.v2OpenTitle}
                    >
                      <img 
                        src={`/screenshots/${langCode}/qr.png`} 
                        alt={A.v2Alt} 
                        className="block w-full aspect-[32/19] object-cover object-top group-hover:scale-[1.01] transition-transform duration-200"
                        loading="lazy"
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleNavigateTo('/admin/qr')}
                      className="ui-btn-primary px-4 py-2 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <TabletSmartphone size={13} className="shrink-0" />
                      <span>{A.v2GoBtn}</span>
                      <ArrowRight size={13} className="shrink-0" />
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setGuideStep(1)}
                        className="px-3 py-2 rounded-full text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {A.backArrow}
                      </button>
                      <button
                        type="button"
                        onClick={() => setGuideStep(3)}
                        className="px-3.5 py-2 rounded-full text-xs font-semibold bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {A.step3Btn}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {guideStep === 3 && (
                <div className="flex-1 flex flex-col space-y-3 animate-in fade-in duration-150">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200 border border-[var(--ui-separator)] whitespace-nowrap shrink-0">
                      {A.v3Badge}
                    </span>
                    <span className="text-xs text-slate-400 font-semibold">3 {A.of4}</span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {A.v3Title}
                  </h3>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {A.v3Desc1}<strong>{A.v3DescStrong}</strong>{A.v3Desc2}
                  </p>

                  <div className="rounded-2xl border border-slate-300/80 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
                    <div className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between text-[11px] text-slate-500 font-medium">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-red-400"></span>
                        <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                        <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                        <span className="ml-1 font-semibold text-slate-700 dark:text-slate-300">{A.v3Win}</span>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-600">{A.stepWord} 3</span>
                    </div>

                    <div className="relative overflow-hidden bg-slate-950">
                      <img 
                        src={`/screenshots/${langCode}/kiosk.png`} 
                        alt={A.v3Win} 
                        className="block w-full aspect-[32/19] object-cover object-top"
                        loading="lazy"
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleNavigateTo('/admin/qr')}
                      className="ui-btn-primary px-4 py-2 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Copy size={13} className="shrink-0" />
                      <span>{A.v3GoBtn}</span>
                      <ArrowRight size={13} className="shrink-0" />
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setGuideStep(2)}
                        className="px-3 py-2 rounded-full text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {A.backArrow}
                      </button>
                      <button
                        type="button"
                        onClick={() => setGuideStep(4)}
                        className="px-3.5 py-2 rounded-full text-xs font-semibold bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {A.step4Btn}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {guideStep === 4 && (
                <div className="flex-1 flex flex-col space-y-3 animate-in fade-in duration-150">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300/60 whitespace-nowrap shrink-0">
                      {A.v4Badge}
                    </span>
                    <span className="text-xs text-slate-400 font-semibold">4 {A.of4}</span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {A.v4Title}
                  </h3>

                  <div className="grid grid-cols-3 gap-1 p-1 bg-slate-200/80 dark:bg-slate-800/80 rounded-full border border-slate-300/50">
                    <button
                      type="button"
                      onClick={() => setDevicePlatform('ipad')}
                      className={`py-1 rounded-full text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer text-center ${
                        devicePlatform === 'ipad'
                          ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {A.devIpad}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDevicePlatform('android')}
                      className={`py-1 rounded-full text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer text-center ${
                        devicePlatform === 'android'
                          ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {A.devAndroid}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDevicePlatform('tv')}
                      className={`py-1 rounded-full text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer text-center ${
                        devicePlatform === 'tv'
                          ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {A.devTv}
                    </button>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300 shadow-xs">
                    {devicePlatform === 'ipad' && (
                      <div className="space-y-2">
                        <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs">
                          <Lock size={13} className="ui-accent-text shrink-0" />
                          <span>{A.v4IpadTitle}</span>
                        </div>
                        <ol className="list-decimal list-inside space-y-1.5 ml-1 text-slate-600 dark:text-slate-300">
                          <li>{A.v4Ipad1a}<strong>{A.v4Ipad1b}</strong>{A.v4Ipad1c}</li>
                          <li>{A.v4Ipad2a}<strong>{A.v4Ipad2b}</strong>{A.v4Ipad2c}</li>
                          <li>{A.v4Ipad3a}<strong>{A.v4Ipad3b}</strong>{A.v4Ipad3c}</li>
                          <li>{A.v4Ipad4a}<strong>{A.v4Ipad4b}</strong>{A.v4Ipad4c}</li>
                          <li>{A.v4Ipad5}</li>
                        </ol>
                      </div>
                    )}

                    {devicePlatform === 'android' && (
                      <div className="space-y-2">
                        <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs">
                          <ShieldCheck size={13} className="text-emerald-600 shrink-0" />
                          <span>{A.v4AndTitle}</span>
                        </div>
                        <ol className="list-decimal list-inside space-y-1.5 ml-1 text-slate-600 dark:text-slate-300">
                          <li>{A.v4And1a}<strong>{A.v4And1b}</strong>{A.v4And1c}</li>
                          <li>{A.v4And2a}<strong>{A.v4And2b}</strong>{A.v4And2c}</li>
                          <li>{A.v4And3a}<strong>{A.v4And3b}</strong>{A.v4And3c}</li>
                        </ol>
                      </div>
                    )}

                    {devicePlatform === 'tv' && (
                      <div className="space-y-2">
                        <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs">
                          <Tv size={13} className="ui-accent-text shrink-0" />
                          <span>{A.v4TvTitle}</span>
                        </div>
                        <ol className="list-decimal list-inside space-y-1.5 ml-1 text-slate-600 dark:text-slate-300">
                          <li>{A.v4Tv1}</li>
                          <li>{A.v4Tv2a}<strong>{A.v4Tv2b}</strong>{A.v4Tv2c}<strong>{A.v4Tv2d}</strong>{A.v4Tv2e}</li>
                          <li>{A.v4Tv3}</li>
                        </ol>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setGuideStep(3)}
                      className="px-3 py-2 rounded-full text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {A.prevStep}
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('chat')}
                      className="ui-btn-primary px-4 py-2 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {A.backToChat}
                    </button>
                  </div>
                </div>
              )}

            </div>
          )}

        </div>
      )}

      {showOnboarding && (
        <div 
          className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-5 ui-sheet-backdrop animate-in fade-in duration-200"
          onClick={handleCloseOnboarding}
        >
          <div 
            className="relative w-full max-w-2xl ui-sheet overflow-hidden flex flex-col max-h-[92vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 sm:px-6 pt-5 pb-3.5 flex items-center justify-between border-b border-[var(--ui-separator)] shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="relative w-8 h-8 rounded-full ui-accent-solid flex items-center justify-center shrink-0 border border-white/20 overflow-hidden">
                  <div className="animate-qr-breathe">
                    <QrCode size={18} strokeWidth={2.4} />
                  </div>
                  <div 
                    className="absolute left-1 right-1 h-[1.5px] bg-gradient-to-r from-transparent via-cyan-300 to-transparent rounded-full shadow-[0_0_6px_1.5px_rgba(56,189,248,0.95)] z-20 pointer-events-none animate-qr-laser"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider truncate">
                      {A.onbHeader}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap shrink-0 ${onboardingSlides[onboardingStep].badgeColor}`}>
                      {onboardingSlides[onboardingStep].badge}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {tenant?.name ? `${tenant.name} • QR Time` : `QR Time • ${A.onbSubSuffix}`}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCloseOnboarding}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                title={A.onbCloseTitle}
                aria-label={A.onbCloseTitle}
              >
                <X size={17} />
              </button>
            </div>

            {(() => {
              const currentSlide = onboardingSlides[onboardingStep] || onboardingSlides[0];
              const SlideIcon = currentSlide.icon;

              return (
                <div className="p-5 sm:p-6 overflow-y-auto overscroll-contain space-y-4">
                  <div className="flex items-start gap-4">
                    {currentSlide.isLogo ? (
                      <div className="relative w-16 h-16 sm:w-18 sm:h-18 rounded-2xl p-1 bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 shadow-md shrink-0 flex items-center justify-center overflow-hidden">
                        <img 
                          src={brandLogoUrl} 
                          alt={tenant?.name || 'QR Time'} 
                          className="w-full h-full object-contain"
                          style={{ animation: 'qrBreathe 3.2s ease-in-out infinite' }}
                        />
                        <div 
                          className="absolute left-1.5 right-1.5 h-[2px] bg-gradient-to-r from-transparent via-cyan-300 to-transparent rounded-full shadow-[0_0_8px_2px_rgba(56,189,248,0.95)] z-20 pointer-events-none"
                          style={{ animation: 'smoothQrLaser 2.2s ease-in-out infinite' }}
                        />
                      </div>
                    ) : (
                      <div className={`w-13 h-13 sm:w-14 sm:h-14 rounded-2xl ${currentSlide.iconBg} flex items-center justify-center shrink-0 shadow-md`}>
                        <SlideIcon size={26} />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight leading-snug">
                        {currentSlide.title}
                      </h3>
                      <p className="text-xs sm:text-sm font-semibold ui-accent-text mt-0.5">
                        {currentSlide.subtitle}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {currentSlide.description}
                  </p>

                  <div className="rounded-2xl border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
                    <div className="px-3.5 py-1.5 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between text-[11px] text-slate-500 select-none">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56] shrink-0"></span>
                        <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E] shrink-0"></span>
                        <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F] shrink-0"></span>
                        <span className="ml-2 font-bold text-slate-700 dark:text-slate-200 truncate">
                          {currentSlide.windowTitle}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-slate-400 font-medium shrink-0 ml-2">
                        <span className="truncate">{currentSlide.actionPath}</span>
                      </div>
                    </div>

                    <div 
                      className="relative group cursor-pointer overflow-hidden bg-white dark:bg-slate-900 rounded-b-2xl"
                      onClick={() => handleSlideAction(currentSlide)}
                      title={A.onbHoverTitle}
                    >
                      <img 
                        src={currentSlide.screenshot} 
                        alt={currentSlide.windowTitle} 
                        className="block w-full aspect-[32/19] object-cover object-top group-hover:scale-[1.01] transition-transform duration-200"
                        loading="eager"
                      />
                      <div className="absolute inset-0 bg-slate-950/20 group-hover:bg-slate-950/45 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                        <span className="ui-accent-solid px-4 py-2 rounded-full text-xs font-bold shadow-xl flex items-center gap-1.5 whitespace-nowrap shrink-0">
                          <span>{A.onbHoverBtn}</span>
                          <ArrowRight size={13} className="shrink-0" />
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="ui-inset-card p-3.5 sm:p-4 rounded-2xl space-y-2.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {A.onbHowTo}
                    </div>
                    <div className="space-y-2">
                      {currentSlide.guideSteps.map((step, sIdx) => (
                        <div key={sIdx} className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 leading-normal">
                          <span className="ui-accent-solid w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                            {step.num}
                          </span>
                          <div>
                            <strong className="text-slate-900 dark:text-white">{step.title}:</strong>{' '}
                            <span>{step.desc}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {currentSlide.actionPath && (
                    <div className="ui-inset-card p-3.5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="ui-accent-badge w-8 h-8 rounded-full flex items-center justify-center shrink-0">
                          <ExternalLink size={15} />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            {A.onbDirectLink}
                          </div>
                          <a 
                            href={currentSlide.actionPath}
                            onClick={(e) => {
                              e.preventDefault();
                              handleSlideAction(currentSlide);
                            }}
                            className="font-bold ui-accent-text hover:underline truncate block cursor-pointer"
                          >
                            {typeof window !== 'undefined' ? window.location.origin : ''}{currentSlide.actionPath}
                          </a>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto shrink-0 justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            const fullUrl = `${window.location.origin}${currentSlide.actionPath}`;
                            navigator.clipboard.writeText(fullUrl);
                            setCopiedLink(true);
                            setTimeout(() => setCopiedLink(false), 2000);
                          }}
                          className="ui-btn-secondary px-3.5 py-1.5 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                          title={A.copyLinkTitle}
                        >
                          {copiedLink ? <Check size={12} className="text-emerald-500 shrink-0" /> : <Copy size={12} className="shrink-0" />}
                          <span className="whitespace-nowrap shrink-0">{copiedLink ? A.copied : A.copyLink}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSlideAction(currentSlide)}
                          className="ui-btn-primary inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span className="whitespace-nowrap shrink-0">{currentSlide.actionLabel}</span>
                          <ArrowRight size={13} className="shrink-0" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/80 dark:bg-slate-900/80 flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-3 shrink-0">
              <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 order-2 sm:order-1">
                <input
                  type="checkbox"
                  checked={dontShowAgain}
                  onChange={(e) => setDontShowAgain(e.target.checked)}
                  className="w-4 h-4 rounded text-primary-600 border-slate-300 dark:border-slate-700 focus:ring-0 cursor-pointer"
                />
                <span className="whitespace-nowrap shrink-0">{A.dontShowAgain}</span>
              </label>

              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-3 order-1 sm:order-2 w-full sm:w-auto justify-between sm:justify-end">
                <div className="flex items-center gap-1.5 shrink-0">
                  {onboardingSlides.map((_, dotIdx) => (
                    <button
                      key={dotIdx}
                      type="button"
                      onClick={() => setOnboardingStep(dotIdx)}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        onboardingStep === dotIdx
                          ? 'w-5 sm:w-6 ui-accent-solid'
                          : 'w-2 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400'
                      }`}
                      title={`${A.goToStep} ${dotIdx + 1}`}
                      aria-label={`${A.goToStep} ${dotIdx + 1}`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-1.5 sm:gap-2 ml-auto shrink-0">
                  {onboardingStep > 0 && (
                    <button
                      type="button"
                      onClick={() => setOnboardingStep(prev => prev - 1)}
                      className="px-2.5 sm:px-3.5 py-2 rounded-full text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {A.backBtn}
                    </button>
                  )}

                  {onboardingStep < onboardingSlides.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setOnboardingStep(prev => prev + 1)}
                      className="ui-btn-primary flex items-center gap-1.5 px-4 py-2 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>{A.nextBtn}</span>
                      <ChevronRight size={14} className="shrink-0" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleCloseOnboarding}
                      className="ui-btn-primary flex items-center gap-1.5 px-3.5 sm:px-4.5 py-2 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>{A.finishBtn}</span>
                      <Check size={14} className="shrink-0" />
                    </button>
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>
      )}
    </>
  );
}
