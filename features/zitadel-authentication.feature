Fonctionnalité: authentification Zitadel
  Afin de sécuriser les comptes Participabooks
  En tant qu’utilisateur
  Je veux créer un compte, vérifier mon adresse e-mail et me connecter avec Zitadel

  Scénario: retour après une connexion réussie
    Étant donné qu’un utilisateur ouvre la page de connexion
    Quand il termine l’authentification Zitadel avec succès
    Alors il est redirigé vers l’accueil de Participabooks

  Scénario: confirmation de l’adresse e-mail
    Étant donné qu’un utilisateur a reçu un lien de vérification
    Quand Zitadel le redirige avec le statut "success"
    Alors Participabooks affiche que son adresse e-mail est confirmée
