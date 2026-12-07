# Passation SecureGuide.fr

À lire en premier par toute nouvelle conversation Claude qui reprend le projet.
Dernière mise à jour : 15/11/2026.

**Aucun mot de passe, jeton ni clé API ne figure ici, et il ne faut jamais en ajouter.** Les accès passent par les connecteurs de Stéphane (Brevo, Adspirer, invideo, Google Drive, Canva) et par son navigateur Chrome, déjà connecté à Facebook, Brevo, YouTube et Etsy.

## Le projet

- **Quoi** : SecureGuide.fr, « le Radar des arnaques » pour la France, la Belgique et le Luxembourg.
- **Pour qui** : Stéphane, expert réseau et sécurité certifié Cisco CCNP, qui travaille au Luxembourg.
- **Comment ça rapporte** : affiliation (NordVPN, NordPass, Bitdefender, 1Password) et e-books PDF vendus sur Etsy.
- **Budget** : 100 € par mois.
- **Ton** : simple, rassurant, sans jargon ni alarmisme. Aucun chiffre sans source, aucun faux témoignage, aucun prix inventé.
- **Règle de travail** : Stéphane veut que Claude fasse tout lui-même. Il faut toutefois **son « ok » explicite avant** :
  - toute publication sur Facebook ;
  - tout déploiement du site ;
  - toute dépense.

## Le site

- **Dépôt** : https://github.com/theoremedefermat-web/SecureGuide.
- **Branches** :
  - `main` : les sources ;
  - `gh-pages` : le site publié (GitHub Pages, domaine secureguide.fr).
- **Générer** : `python3 build.py` produit `dist/`.
- **Publier** : `./publish.sh "message"` génère le site puis pousse `dist/` sur `gh-pages`. Uniquement après validation de Stéphane.
- **Pages** :
  - `/` : accueil, avec « Faire le test » comme bouton principal ;
  - `/radar/` : le Radar (données dans `src/alerts.js`) ;
  - `/test-protection/` : le test en 5 questions (`src/quiz.html`) ;
  - `/ebooks/` : les e-books ; l'ancienne adresse `/boutique/` y redirige ;
  - `/guides/…` : les articles (`src/guides/*.html`) ;
  - `/kit/`, `/kit/merci/` : le tunnel du kit gratuit.
- **Fichiers de données** :
  - `src/products.json` : les 4 e-books et leurs liens Etsy (boutique SecureGuideFR) ;
  - `src/affiliate.json` : les liens d'affiliation ;
  - `src/brevo_form.html` : le formulaire Brevo, avec un script d'envoi maison.
- **Tests du parcours** : `outils/test.js` (Playwright, mobile et ordinateur). Il suppose `python3 -m http.server 8765 -d dist`.
- **Outils de génération** (`outils/`) : `kit.js` (PDF du kit), `ads.js` et `adkit.js` (visuels des pubs), `logo.js`. Les chemins y sont écrits pour `/home/claude/` : il faut les adapter sur l'ordinateur.

## E-mails : Brevo

- **Liste** : n°2 « Votre première liste ».
- **Expéditeur** : id 2, SecureGuide, radar@secureguide.fr.
- **Formulaire** « Radar des arnaques » : id `6ad127192a018b8e9ad7b3c0`, inscription simple sans double opt-in. Après inscription, la page `/kit/merci/` renvoie vers la boîte email.
- **Automatisation n°1** « Tunnel kit gratuit » (active) :
  1. déclenchement : ajout à la liste 2 ;
  2. modèle 9 (le kit) ;
  3. attente de 2 jours, puis modèle 10 (seniors) ;
  4. attente de 3 jours, puis modèle 11 (test et guides) ;
  5. attente de 4 jours, puis modèle 15 (« Faut-il payer un antivirus ? », bouton vers l'avis Bitdefender) ;
  6. attente de 5 jours, puis modèle 16 (les 4 e-books). Étapes 5 et 6 ajoutées le 02/11.
- **Sources des emails** : `emails/e1.html` à `e5.html`. Les modèles 13 et 14 sont les originaux de e4 et e5 ; l'automatisation utilise leurs copies 15 et 16, à modifier en priorité.
- **Piloter l'éditeur d'automatisation** (captures d'écran impossibles) : en JavaScript, onglet « Règles » ou « Actions », DragEvent `dragstart` sur l'élément, `dragover` sur `.react-flow__pane` pour faire apparaître les zones `[class*="dropzoneWrapper"]`, puis `drop` sur la zone voulue. Pour un e-mail : « Ajouter un message » → « Créer un nouveau message » → « Utiliser ce template » → « Utiliser ce modèle pour l'automatisation », puis remplir le nom d'expéditeur « SecureGuide » et « Enregistrer ».
- **Attention** : une adresse déjà présente dans la liste ne redéclenche pas l'automatisation. Pour tester, utiliser une adresse nouvelle (par exemple avec `+test`).

## Publicité Meta (via Adspirer, offre gratuite de 15 actions par mois)

- **Compte** : 988056564712575.
- **Campagne** : 120251361275970185 « SecureGuide - Guide anti-arnaques seniors - Sprint 14j ».
- **Ensemble A (35-60 ans)** : 120251361276130185, pub kit A 120251365319900185.
- **Ensemble B (62 ans et plus)** : 120251361277540185, pub kit B 120251365320320185.
- **Visuel** : `src/ads/pub-4-kit.png`. Les anciennes pubs sont désactivées.

## Facebook

- **Page** : « SecureGuide », id 1239294215931177.
- **Fonctionnement** : un post par jour, toujours validé par Stéphane avant publication.
- **Où est tout** :
  - posts : `social/posts/AAAA-MM-JJ.{json,png,txt}` ;
  - générateur de visuel : `social/post.js` ;
  - calendrier et règles : `social/README.md`.
- **Constat du 27/10**, d'après la liste des posts publiés dans Meta Business Suite :
  - publiés : le 25/10 (« Radar de la semaine ») et le 27/10 (« verrouillez votre WhatsApp », publié par Stéphane depuis son téléphone) ;
  - jamais publiés : le 22/10 (« 516 M€ »), le 23/10, le 24/10 et le 26/10. Ils sont dans `social/posts/` et peuvent être réutilisés ;
  - avant ça, le dernier post datait du 26 août.
- **Cause** : la routine cloud préparait les posts mais ne pouvait pas les publier, faute d'accès à Chrome.
- **Pour vérifier ce qui est publié** : ouvrir https://business.facebook.com/latest/posts/published_posts?asset_id=1239294215931177. Le profil public charge mal les posts.
- **Depuis le 27/10** : une tâche planifiée tourne sur le PC de Stéphane, « Post Facebook du jour SecureGuide » (`post-facebook-secureguide`), tous les jours vers 7 h 45. Elle prépare le post, attend le « ok », puis publie via Claude in Chrome. L'application Claude doit être ouverte. La routine cloud `trig_01RX6XbETPZDWtRoLPqSm178` est désactivée.
- **Piège Meta Business Suite** : sur Facebook, read_page, find et les captures échouent. Il faut piloter la page en JavaScript : un ClipboardEvent 'paste' dans le `[contenteditable]` pour le texte. L'outil `file_upload` ne marche pas sur Facebook, et la page bloque fetch, iframes et images extérieures.
- **Visuel du post (résolu le 09/11)** :
  1. Réduire le PNG (ffmpeg palettegen/paletteuse, 64 couleurs, environ 45 Ko).
  2. Le servir en local avec un petit serveur Node.
  3. Ouvrir une page locale qui lit l'image et redirige vers `business.facebook.com/latest/composer?asset_id=…#sgimg=<base64>`.
  4. Dans l'éditeur, relire le fragment avec `performance.getEntriesByType('navigation')[0].name` et en faire un `File`.
  5. Remplacer `HTMLInputElement.prototype.click` pour capturer l'input créé par « Ajouter une photo/vidéo ».
  6. L'insérer dans le DOM à côté du bouton, lui donner le fichier (DataTransfer) et déclencher `change`. « 1080 x 1350 » s'affiche alors.
- **Programmer un post** : cocher « Définir la date et l'heure ». Pour la date, focus sur l'input `jj/mm/aaaa`, puis taper au clavier et appuyer sur Entrée. Pour l'heure, focus sur les spinbuttons `heures` et `minutes`, puis taper au clavier.
- **Posts du 09/11** : Engie publié le 09/11 vers 21 h 30, quiz IBAN publié le 10/11 à 10 h.
- **Programmés le 10/11 (à 10 h)** : 11/11 SMS contrôle technique, 12/11 faux agent LuxTrust, 13/11 fuite Pluxee, 14/11 quiz « prêter son compte ». Après le 14/11, rien n’est prêt.
- **Visuel sous Windows** : `post.js` prend Chrome via `CHROME`, avec `PW_MODULE=playwright-core` et `NODE_PATH` pointant sur les outils.

## YouTube

- **Chaîne** : SecureGuide, id `UCK884YEWXcYr2x-3N4_dUqg`.
- **Réglages faits** :
  - mots-clés (arnaque, faux conseiller bancaire, phishing, Wero, itsme…) ;
  - pays : Luxembourg ;
  - chaîne déclarée non destinée aux enfants.
- **Shorts publiés le 24/10** :
  - « Votre banque vous appelle ? » ;
  - « Coucou maman, j'ai changé de numéro ».
- **Short n°3** « Passez à Wero » (`social/shorts/003-wero.*`) : publié le 25/10 à 18 h.
- **Short n°4** « Fausse confirmation de réservation d'hôtel » (`social/shorts/004-reservation-hotel.*`) : programmé le 26/10 à 18 h.
- **Fichiers** : `social/shorts/`. Rendu avec `social/short2.js`, assemblage avec `social/assemble.py` ou `social/assemble.js` (même chose en Node, pour un poste sans Python). Voix ElevenLabs « Sébastien » via invideo, images Nano Banana en 9:16.
- **Sous Windows** : `short2.js` prend Chrome via la variable `CHROME` et accepte `playwright-core` ; ffmpeg/ffprobe doivent être dans le PATH. Garder les outils dans un dossier au chemin court (limite de 260 caractères).
- **Programmer un Short** : vidIQ bloque l'outil dès que la fenêtre d'édition s'ouvre. Lancer un script en tâche de fond dans la page, qui écrit son journal dans `localStorage` puis recharge la page. Date : `ytcp-date-picker.validateDateText()` puis `commitDate(value)`. Heure : `ytcp-datetime-picker.commitTimeOfDay(secondes)`, 18:00 = 64800 ; `validateTimeOfDayText` renvoie une heure de trop.
- **Visuels de la chaîne** : `social/youtube/`.
- **Piège** : l'extension vidIQ bloque l'automatisation de la fenêtre d'envoi. Il faut agir en un seul script JavaScript juste après l'ouverture.
- **À faire par Stéphane** : la validation par téléphone (Paramètres → Chaîne → Accès aux fonctionnalités), sinon les liens des descriptions ne sont pas cliquables.
- **Shorts témoignages v2** (moteur `social/short3.js`), programmés le 27/10 à la demande de Stéphane, à 17 h :
  - 28/10 : n°5, Mireille et le faux conseiller ;
  - 29/10 : n°7, itsme ;
  - 30/10 : n°10, le vote WhatsApp ;
  - 31/10 : n°8, « Coucou maman » ;
  - 01/11 : n°6, LuxTrust ;
  - 02/11 : n°9, Booking et l'hôtel.
- **Rythme demandé (27/10)** : un Short par jour à 17 h.
- **Shorts alertes, version gratuite** (03/11) : invideo refuse désormais les générations gratuites (`free_generation_gate`). Voix Windows « Hortense » phrase par phrase et images reprises des Shorts précédents. Programmés à 17 h :
  - 03/11 : n°11, le faux livreur (`011-faux-livreur.*`) ;
  - 04/11 : n°12, les faux pompiers et le calendrier (`012-faux-pompiers-calendrier.*`).
- **Programmés le 07/12** : Shorts n°23 à 27 du 7 au 11/12 à 17 h (itsme compte bloqué, SMS 269 €, faux facteur LU, fausses pubs deepfake, colis bloqué 9,99 €) ; posts Facebook du 7 au 11/12 à 10 h (faux gendarme et coursier, faux facteur, quiz deepfake, cartes copiées en Alsace, SMS 269 €). Newsletter Radar n°8 : campagne Brevo n°18 programmée le 07/12 à 9 h (20 inscrits).
- **Prononciation d’« itsme »** (07/12) : à l’anglaise. Dans phrases.json, écrire « itse mi » côté voix (Hortense lisait « it’s me » à la française). Le n°23 a été refait et reprogrammé le 07/12 à 17 h, l’ancien supprimé.
- **Pas de publicité payante** (décision de Stéphane, 07/12) : ne jamais booster un post ni relancer de campagne Meta.
- **Style demandé (03/11)** : intro « Attention, voici une nouvelle arnaque… », outro différente à chaque Short.
- **Shorts n°13 à 17** (tirés du Radar n°4, specs générées par `specs5.js`, programmés le 10/11 à 17 h) : 11/11 SMS contrôle technique, 12/11 faux agent LuxTrust et la carte, 13/11 mule financière, 14/11 fuite Pluxee, 15/11 faux « service fraude » Arkéa. Après le 15/11, rien n’est prêt.
- **Envoi en série** : la fonction d’envoi est gardée dans `localStorage.sgRun` sur studio.youtube.com. On l’arme avant `file_upload`, elle attend le champ titre puis 5 s, vérifie le titre, programme et recharge la liste. Le journal se lit dans un second onglet Studio (`localStorage.sgLog`), car l’onglet d’envoi est bloqué par vidIQ.
- **Piège à l'envoi** : si le script remplit le titre dès que le champ apparaît, YouTube l'écrase avec le nom du fichier et la vidéo reste en brouillon. Attendre 4 s, puis vérifier le titre et réessayer. Un brouillon se reprend avec « Modifier le brouillon ».
- **Envoi depuis le PC** : `file_upload` est limité à 10 Mo et n'accepte que les fichiers du projet. Il faut donc ré-encoder en copie légère (ffmpeg, `-b:v 2000k`, environ 7 Mo) dans un dossier temporaire du projet, puis le supprimer après l'envoi. Le titre doit faire 100 caractères au plus, sinon « Suivant » reste grisé. Heure : `commitTimeOfDay(61200)` = 17:00. Passer à l'étape Visibilité avec `#next-button` (les badges d'étape ne marchent pas pendant le traitement). Le script finit par recharger la liste, et le journal se lit dans `localStorage.sgLog`.

## Cycle hebdomadaire (depuis le 15/11)

Une seule validation de Stéphane par semaine, au lieu d’un « ok » par contenu.

| Quand | Quoi | Où |
|---|---|---|
| dimanche 6 h 50 | Radar, 2 articles, brouillon de newsletter | routine cloud `trig_011UUSQCs3zYchYQWJyp8uan` |
| dimanche 14 h | pack de la semaine : 5 Shorts, 5 posts Facebook, newsletter. Envoi à Stéphane, un seul « ok », puis tout est programmé (Shorts à 17 h, posts à 10 h, du lundi au vendredi) et la newsletter part | tâche locale `pack-hebdo-secureguide` |
| lundi 10 h | bilan chiffré d’une page, en lecture seule, écrit dans `social/bilans/` | tâche locale `analyse-rendements-secureguide` |

- **Tâches locales** : elles tournent sur le PC, application Claude ouverte, et Chrome ouvert pour YouTube, Facebook et Brevo.
- **Tâche quotidienne `post-facebook-secureguide`** : désactivée le 15/11 (elle n’avait rien publié depuis le 27/10).
- **Outils** : les scripts de fabrication sont dans `social/outils/` (`voix.js`, `tts2.ps1`, `specs5.js` comme modèle de spec, `fb-serveur.js` et `fb-go.html` pour l’image Facebook, `photos.ps1` pour les photos des articles, sans outil à installer). ffmpeg, ffprobe et playwright-core sont dans `C:\Users\Noah\outils-secureguide` (`bin`, `node_modules`). Réinstallés le 29/11 depuis npm (`playwright-core`, `ffmpeg-static`, `ffprobe-static`), car l'ancien dossier temporaire a été vidé par Windows le 23/11. Variables : PATH avec `bin`, `NODE_PATH=C:/Users/Noah/outils-secureguide/node_modules` (chemin Windows obligatoire), `PW_MODULE=playwright-core`.
- **Ce qui marche (vues YouTube au 15/11)** : les alertes à chaud avec une marque connue dans le titre. Pluxee 1 136 vues, faux employé LuxTrust 343, faux livreur 206 ; les sujets généraux restent sous 35 vues.
- **Newsletters** : les Radar n°3, 4 et 5 sont restés en brouillon ; seul le n°2 a été envoyé. L’envoi fait maintenant partie du pack du dimanche.
- **Revenus** : ventes Etsy et commissions d’affiliation non suivies au 15/11 ; Stéphane doit les communiquer.

## Tâches planifiées (elles tournent dans le cloud, indépendamment des conversations)

| Tâche | Quand | Rôle |
|---|---|---|
| Post Facebook du jour SecureGuide (tâche locale `post-facebook-secureguide`) | désactivée le 15/11 | remplacée par le pack du dimanche |
| Radar des arnaques hebdo (`trig_011UUSQCs3zYchYQWJyp8uan`) | dimanche à 6 h 50, heure de Bruxelles | veille, Radar, 2 articles, publication, newsletter, bilan |
| Bilan J+5 campagne Meta (`trig_013CNpdjirpvZHApUnf66LWa`) | 25/10 à 17 h, heure de Bruxelles | compare A et B, coupe la plus chère, envoie le bilan |

Le bilan Meta arrive dans l'ancienne conversation cloud, pas dans la nouvelle.

- **Radar hebdo, correction du 26/10** : le dépôt manquait dans les sources de la tâche, si bien que le Radar n°2 n'a pas pu être publié le 25/10. Il a été republié le 26/10 par une tâche ponctuelle (« Radar n°2 – rattrapage ponctuel », désactivée, à supprimer sur claude.ai/code/routines). Le dépôt est maintenant dans les sources de la tâche du dimanche.
- **Attention** : via l'API, la mise à jour d'une tâche (`job_config`) remplace toute la configuration ; il faut renvoyer la configuration complète (événements, modèle, sources, mode auto).

## Publication automatique du site (depuis le 27/10)

- **Fonctionnement** : chaque push sur `main` lance GitHub Actions (`.github/workflows/publier.yml`), qui exécute `build.py` puis `publish.sh`. Aucun push à faire depuis le PC ou le cloud, et pas besoin de Python en local.
- **Ce qui ne déclenche rien** : `social/**` et `PASSATION.md`. On peut aussi relancer la publication à la main dans l'onglet Actions (« Run workflow »).
- **Validation** : Stéphane l'a demandé le 27/10, donc tout push qui touche le site est publié sans nouvelle confirmation. Il ne faut donc pousser sur `main` que des modifications validées.
- **Sur le PC** : la règle qui autorise `git push` est dans `.claude/settings.local.json`, non versionné.

## Sécurité (audit du 28/10)

- **Dans le code** :
  - CSP, Referrer et refus d'affichage dans un cadre sont posés par `build.py` (`SECURITY_HEAD`). Toute nouvelle ressource externe (script, image, formulaire) doit y être ajoutée, sinon le navigateur la bloque. Si l'adresse du formulaire Brevo change, il faut mettre à jour `BREVO_HOST`.
  - Les polices sont hébergées sur le site (`src/fonts/`, `src/fonts.css`), sans appel à Google.
  - L'adresse de contact est assemblée en JavaScript (`MAIL`), pour la cacher aux robots.
  - Le Radar n'accepte que des sources en `https://` et des fiches internes commençant par `/`.
  - La publication automatique passe le message de commit par une variable, et les modules GitHub sont figés par leur empreinte.
- **Fait le 01/11 chez OVH et GitHub** :
  - SPF `v=spf1 include:spf.brevo.com ~all` et CAA `0 issue "letsencrypt.org"` ajoutés ;
  - domaine vérifié sur GitHub (TXT `_github-pages-challenge-theoremedefermat-web`, à ne pas supprimer).
- **Reste à faire** :
  - DMARC à passer en `quarantine` vers mi-novembre, après surveillance ;
  - double authentification : **non activée** sur GitHub et OVH au 01/11 (Stéphane l'active lui-même) ; Brevo et Gmail non contrôlés.
- **OVH dans Chrome** : la zone DNS est dans une iframe, et les captures d'écran échouent. Il faut piloter le formulaire en JavaScript et relire l'écran de confirmation avant « Valider ».

## Référencement (Search Console, 01/11)

- **Accès** : propriété de domaine `secureguide.fr` validée pour nzeale.stephane@gmail.com (TXT `google-site-verification=Xg5z…`, à ne pas supprimer). Une autre balise Google (`B4_G…`) existait déjà et a été laissée en place. Sitemap envoyé.
- **Chiffres du 12 au 30/10** : 1 clic, 107 impressions, position moyenne 36,2. 15 pages indexées, 26 non indexées.
- **Anciennes adresses** : le domaine portait un site WordPress avant le site actuel. Google montre encore `/antivirus/` (65 impressions), `/password-managers/` (17) et `/vpn/` (6), qui renvoient une erreur 404.
- **Bing Webmaster Tools** : pas fait, Stéphane n'y est pas connecté.

## Points ouverts

- Ne plus utiliser « 16 fiches » pour le guide seniors : ce chiffre n'est pas vérifié. L'ancienne pub B, désactivée, le contient encore.
- Validation téléphone YouTube (par Stéphane).
- Prochains Shorts : 3 par semaine, à faire valider.
