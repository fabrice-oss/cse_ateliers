# Espace documentaire Tatwin

En développement, sans DOCS_SUPABASE_SECRET, le serveur lit .tatwin-data/state.json et les objets du même répertoire. Les fichiers sont hors de public et exclus de Git et Vercel. Sauvegarder ce répertoire avant tout changement. Ne jamais le publier. Le mot de passe local est DOCS_ADMIN_PASSWORD ou, à défaut, la clé formateur QUIZ_HOST_KEY.

## Avant une mise en ligne

1. Vérifier les politiques existantes de storage.objects sur tatwin-ateliers-cse. Aucune politique publique ou authentifiée ne doit autoriser le bucket tatwin-documents. Vérifier aussi les droits des rôles sur le schéma public.
2. Appliquer une seule fois la migration supabase/migrations/202612190001_portail.sql et vérifier que les rôles anon et authenticated ne peuvent lire ni la table ni les fichiers. La migration crée une bibliothèque vide.
3. Configurer exclusivement côté serveur DOCS_SUPABASE_SECRET et un DOCS_ADMIN_PASSWORD unique et aléatoire de 32 caractères ou plus. Le serveur en production refuse le stockage sur disque. Ne pas utiliser de variable NEXT_PUBLIC pour ces secrets.
4. Importer les dossiers depuis la bibliothèque formateur, conserver les corrigés hors des dossiers partagés et créer les sessions fermées. Contrôler les aperçus et tester sur un compte participant avant ouverture. Regénérer les QR depuis le domaine Tatwin. Les liens locaux utilisent localhost.
5. Tester les limites de requêtes de l’hébergeur avant de charger de gros fichiers. Le compteur mesure les fichiers référencés dans cette bibliothèque uniquement. Le ZIP se construit en mémoire dans le navigateur. La limitation des tentatives de connexion est locale à chaque processus.

## Partage

Chaque code est commun à un groupe. Le renouveler invalide les cookies liés à l’ancien code. Fermer suspend l’accès. La réouverture peut rendre à nouveau valables les cookies non expirés. Les cookies expirent après huit heures. Pour révoquer définitivement, renouveler le code.

Un dossier partagé expose tous ses descendants actuels et futurs sauf les éléments privés. Déplacer un fichier peut donc modifier son audience. Remplacer un fichier le met à jour pour toutes les sessions. Le mode aperçu PDF n’empêche pas une copie depuis le lecteur du navigateur. Les liens et QR codes des ateliers exigent le code de session et une autorisation pour l’atelier visé. Les réponses aux exercices restent sur les appareils.

## Code de session

Le code participants existant identifie la session pour les deux espaces. Les anciens codes ateliers ne sont plus acceptés. Les connexions déjà ouvertes avec le code participants restent valides jusqu’à leur expiration. Les personnes connectées uniquement avec l’ancien code ateliers doivent saisir le code participants.

Sur l’accueil ou via le QR de formation, la saisie du code affiche les cartes autorisées. Un QR d’atelier ouvre directement l’activité si elle est autorisée. Dans l’administration, « Espaces autorisés » propose les deux espaces aux mêmes dates, les deux à des dates distinctes ou un seul des deux. Les dates sont inclusives, à l’heure de Paris. Une connexion de huit heures ne prolonge aucun droit. Modifier les dates conserve le code. Renouveler le code invalide la connexion aux deux espaces.
