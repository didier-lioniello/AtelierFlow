# AtelierFlow

**Une note vocale. Une contrainte technique. Une décision humaine.**

AtelierFlow illustre un usage métier de l'intelligence artificielle : faciliter les échanges entre un atelier et la création lorsqu'une demande technique impose un arbitrage sur les matières, le temps de travail ou le calendrier.

Projet de démonstration indépendant, conçu pour le portfolio de Didier Lioniello. Toutes les données, matières, dates et adresses présentées sont fictives. Il ne contient aucun workflow client, aucune pièce de collection, aucun secret ni donnée réelle.

## Le problème

Une demande créative peut être techniquement réalisable, mais incompatible avec la date souhaitée. Le savoir-faire appartient à l'atelier ; le choix créatif appartient au créateur. Le système facilite leur dialogue, sans décider pour eux.

## Architecture

![Architecture du workflow AtelierFlow](docs/architecture.svg)

```mermaid
flowchart LR
 A[Note vocale] --> B[Transcription]
 B --> C[Reformulation IA]
 C --> D[Contrôle de structure]
 D --> E[Relecture humaine]
 E --> F{Approuver ?}
 F -->|Oui| G[Transmission SMTP]
 F -->|Non| H[Aucun envoi]
```

Le message sépare le constat, les contraintes, la date souhaitée, les options, les conditions, les inconnues et la question à arbitrer. Il est présenté avec la transcription d'origine. Le créateur reçoit une proposition, pas une décision imposée.

## Démarrer en deux minutes

1. Télécharger `workflows/AtelierFlow-demo.json`.
2. Dans n8n, créer un workflow puis utiliser le menu **Import from File**.
3. Lancer **Execute workflow**. Consulter **Résultat sans envoi** : la proposition fictive et le refus simulé s'affichent.
4. Pour tester une approbation, ouvrir le nœud **Décision simulée**, remplacer REFUSER par APPROUVER, puis relancer.
5. Le mode démo n'appelle aucun service ni n'envoie aucun message, quelle que soit la décision.

## Version avec audio réel

Importer `workflows/AtelierFlow-live.json` dans une instance n8n récente compatible avec Form Trigger 2.2, Form 1, HTTP Request 4.2, IF 2.2 et Send Email 2.1. Le workflow est inactif à l'import.

- Créer une identification n8n de type **Header Auth** avec le nom d'en-tête Authorization et la valeur Bearer suivie de votre clé OpenAI. Associer cette identification aux deux nœuds HTTP.
- Associer une identification **SMTP** au nœud Envoyer au créateur. Les adresses par défaut sont volontairement non distribuables. Modifier exclusivement le nœud **Configurer le destinataire** avec une boîte de test autorisée et une adresse expéditrice autorisée.
- Restreindre l'accès au formulaire **et** aux pages de validation (instance privée, réseau interne ou proxy d'authentification correctement configuré). Ne pas publier les URL de formulaire/révision sur Internet sans contrôle d'accès.
- Ouvrir le formulaire de test du nœud initial puis déposer un enregistrement **fictif**, MP3, WAV, M4A, MP4 ou WebM, de 20 Mo maximum. Les données sont transcrites avec whisper-1 et reformulées avec gpt-4o-mini via OpenAI. Vérifier la disponibilité des modèles et les conditions du fournisseur.
- Comparer la transcription et le projet de message. Choisir REFUSER pour bloquer ou APPROUVER uniquement si le texte est exact. Tester d'abord le refus puis utiliser une boîte de test pour l'approbation.
- N'activer qu'après les tests. Un refus produit aucun envoi ; une erreur de transcription, de structure ou de configuration interrompt le flux.

**Dépendances et limites :** aucun compte ni identifiant n'est fourni. Le modèle peut mal comprendre une note ou introduire des faits inexacts malgré le prompt : le contrôle de structure ne prouve pas la fidélité sémantique. La relecture est indispensable. Cette version ne gère ni signature nominative, ni audit persistant, ni reprise sur incident, ni déduplication d'e-mail. Les délais de soumission/validation dépendent de l'instance n8n et de son proxy. En cas de rejet, soumettre une nouvelle note.

## Cas fictif

Le tissu A demande une reprise manuelle des coutures. Le délai annoncé par l'atelier est le 18 juin. Un tissu B permettrait de viser le 28 mai, sous réserve de validation du rendu. Le créateur doit choisir : conserver le tissu A ou autoriser un essai du tissu B. Les heures de travail ne sont pas chiffrées, car elles ne figurent pas dans la note.

Voir [le jeu de données](examples/cas-fictif.json).

## Confidentialité et mise en production

- Pas de données clients ni d'informations de création confidentielles dans cette démonstration.
- Le mode réel transmet le fichier audio et son texte au prestataire IA. Pour un déploiement, vérifier les contrats, adresses d'hébergement, habilitations, finalités et règles de conservation ; choisir des services approuvés par l'organisation.
- Les exécutions manuelles et historiques de succès/erreur sont configurées pour ne pas être conservés dans le workflow. Les données d'exécution en attente, les logs, sauvegardes et mécanismes de l'instance nécessitent une politique de conservation distincte.
- Avant production, prévoir authentification nominative, traçabilité sécurisée et proportionnée, contrôle des destinataires, prévention des doublons, tests de charge et supervision. Cette démonstration n'est pas une affirmation de conformité RGPD ou AI Act.

## Vérification

Depuis la racine, lancer `node --test tests/workflow.test.cjs`. Les tests exécutent les fonctions Code isolément dans des conditions simulées et vérifient le graphe. Ce n'est pas un test de bout en bout sur un serveur n8n ; l'import et les services externes restent à valider sur une instance équipée.

Documentation officielle :
- [n8n Form Trigger](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.formtrigger/)
- [n8n Form](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.form/)
- [n8n HTTP Request](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.httprequest/)
- [n8n Send Email](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.sendemail/)
