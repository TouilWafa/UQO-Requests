"""
Script de peuplement de la base de données — UQO-Requests
==========================================================
Utilisation :
    cd backend
    source venv/bin/activate          # (ou venv\\Scripts\\activate sur Windows)
    python manage.py shell < ../seed_data.py

Ce script crée :
    - 1 admin
    - 2 gestionnaires
    - 5 utilisateurs normaux
    - 10 demandes variées (types et statuts différents)
    - des commentaires sur chaque demande
    - l'historique correspondant
"""

from apps.users.models import User
from apps.requests.models import Request
from apps.comments.models import Commentaire
from apps.history.models import Historique

print("🌱 Démarrage du seed...")

# ──────────────────────────────────────────────
# 1. UTILISATEURS
# ──────────────────────────────────────────────

def creer_user(email, matricule, prenom, nom, role, password="Test1234!"):
    if User.objects.filter(email=email).exists():
        print(f"  ⚠️  User déjà existant : {email}")
        return User.objects.get(email=email)
    u = User.objects.create_user(
        email=email,
        password=password,
        matricule=matricule,
        first_name=prenom,
        last_name=nom,
        role=role,
    )
    print(f"  ✅ Créé : {email} ({role})")
    return u

print("\n👤 Création des utilisateurs...")

admin = creer_user(
    "admin@uqo.ca", "ADM001", "Alice", "Admin",
    User.RoleChoices.ADMIN, "Admin1234!"
)

gest1 = creer_user(
    "gestionnaire1@uqo.ca", "GEST001", "Bernard", "Gestion",
    User.RoleChoices.GESTIONNAIRE
)
gest2 = creer_user(
    "gestionnaire2@uqo.ca", "GEST002", "Carole", "Dupont",
    User.RoleChoices.GESTIONNAIRE
)

user1 = creer_user("jean.tremblay@uqo.ca",  "USR001", "Jean",    "Tremblay",  User.RoleChoices.UTILISATEUR)
user2 = creer_user("marie.leblanc@uqo.ca",  "USR002", "Marie",   "Leblanc",   User.RoleChoices.UTILISATEUR)
user3 = creer_user("luc.gagnon@uqo.ca",     "USR003", "Luc",     "Gagnon",    User.RoleChoices.UTILISATEUR)
user4 = creer_user("sophie.martin@uqo.ca",  "USR004", "Sophie",  "Martin",    User.RoleChoices.UTILISATEUR)
user5 = creer_user("pierre.cote@uqo.ca",    "USR005", "Pierre",  "Côté",      User.RoleChoices.UTILISATEUR)

# ──────────────────────────────────────────────
# 2. DEMANDES
# ──────────────────────────────────────────────

demandes_data = [
    {
        "title": "Achat d'un écran supplémentaire",
        "description": "J'ai besoin d'un deuxième écran pour améliorer ma productivité lors du travail à distance. Mon poste actuel n'en dispose que d'un seul.",
        "type": Request.RequestType.MATERIEL,
        "status": Request.RequestStatus.SOUMISE,
        "owner": user1,
    },
    {
        "title": "Remboursement formation Python avancé",
        "description": "J'ai suivi une formation Python avancé le 5 mars 2026. Je demande le remboursement des frais d'inscription de 350$.",
        "type": Request.RequestType.REMBOURSEMENT,
        "status": Request.RequestStatus.EN_COURS,
        "owner": user2,
    },
    {
        "title": "Licence Adobe Acrobat Pro",
        "description": "Le département a besoin d'une licence Adobe Acrobat Pro pour la gestion des documents PDF signés électroniquement.",
        "type": Request.RequestType.LOGICIEL,
        "status": Request.RequestStatus.APPROUVEE,
        "owner": user3,
    },
    {
        "title": "Remplacement clavier mécanique défectueux",
        "description": "Mon clavier ne fonctionne plus correctement depuis deux semaines. Plusieurs touches sont bloquées et impactent mon travail quotidien.",
        "type": Request.RequestType.MATERIEL,
        "status": Request.RequestStatus.REJETEE,
        "owner": user1,
    },
    {
        "title": "Remboursement déplacement conférence UQAM",
        "description": "Je demande le remboursement de mes frais de déplacement pour la conférence INF2026 à Montréal les 10 et 11 avril 2026.",
        "type": Request.RequestType.REMBOURSEMENT,
        "status": Request.RequestStatus.SOUMISE,
        "owner": user4,
    },
    {
        "title": "Accès logiciel de gestion de projet Jira",
        "description": "Notre équipe a besoin d'un accès Jira pour coordonner les sprints et suivre les tickets de développement de façon centralisée.",
        "type": Request.RequestType.LOGICIEL,
        "status": Request.RequestStatus.EN_COURS,
        "owner": user5,
    },
    {
        "title": "Demande d'espace bureau supplémentaire",
        "description": "Suite à l'arrivée de deux nouveaux membres dans l'équipe, nous avons besoin d'un espace de bureau additionnel au 3e étage.",
        "type": Request.RequestType.AUTRE,
        "status": Request.RequestStatus.SOUMISE,
        "owner": user2,
    },
    {
        "title": "Achat casque audio pour réunions",
        "description": "Je participe à de nombreuses réunions en visioconférence. Je demande l'achat d'un casque avec micro intégré pour améliorer la qualité audio.",
        "type": Request.RequestType.MATERIEL,
        "status": Request.RequestStatus.APPROUVEE,
        "owner": user3,
    },
    {
        "title": "Remboursement livres techniques",
        "description": "J'ai acheté deux livres techniques (Clean Code et Design Patterns) pour améliorer mes compétences. Total : 89,99$. Factures jointes.",
        "type": Request.RequestType.REMBOURSEMENT,
        "status": Request.RequestStatus.EN_COURS,
        "owner": user5,
    },
    {
        "title": "Installation logiciel de statistiques SPSS",
        "description": "Pour mes recherches du cours INF4321, j'ai besoin que SPSS soit installé sur mon poste de travail. La licence institutionnelle le couvre.",
        "type": Request.RequestType.LOGICIEL,
        "status": Request.RequestStatus.SOUMISE,
        "owner": user4,
    },
]

print("\n📋 Création des demandes...")
demandes = []
for d in demandes_data:
    if Request.objects.filter(title=d["title"]).exists():
        print(f"  ⚠️  Demande déjà existante : {d['title'][:40]}...")
        demandes.append(Request.objects.get(title=d["title"]))
        continue
    req = Request.objects.create(**d)
    print(f"  ✅ Demande [{req.status}] : {req.title[:50]}")
    demandes.append(req)

# ──────────────────────────────────────────────
# 3. HISTORIQUE DE CRÉATION
# ──────────────────────────────────────────────

print("\n📜 Création des historiques...")
for req in demandes:
    if not Historique.objects.filter(demande=req, event_type=Historique.EventType.CREATION).exists():
        Historique.objects.create(
            demande=req,
            user=req.owner,
            event_type=Historique.EventType.CREATION,
            ancien_statut="",
            nouveau_statut="",
            commentaire="Demande créée.",
        )

# Historique de changements de statut pour les demandes non-SOUMISE
transitions = {
    Request.RequestStatus.EN_COURS:  (Request.RequestStatus.SOUMISE,  Request.RequestStatus.EN_COURS,  gest1),
    Request.RequestStatus.APPROUVEE: (Request.RequestStatus.EN_COURS,  Request.RequestStatus.APPROUVEE, gest1),
    Request.RequestStatus.REJETEE:   (Request.RequestStatus.EN_COURS,  Request.RequestStatus.REJETEE,   gest2),
}

for req in demandes:
    if req.status in transitions:
        ancien, nouveau, gest = transitions[req.status]
        if not Historique.objects.filter(demande=req, event_type=Historique.EventType.STATUT, nouveau_statut=nouveau).exists():
            # Étape intermédiaire si nécessaire (SOUMISE → EN_COURS)
            if req.status in (Request.RequestStatus.APPROUVEE, Request.RequestStatus.REJETEE):
                if not Historique.objects.filter(demande=req, nouveau_statut=Request.RequestStatus.EN_COURS).exists():
                    Historique.objects.create(
                        demande=req,
                        user=gest,
                        event_type=Historique.EventType.STATUT,
                        ancien_statut=Request.RequestStatus.SOUMISE,
                        nouveau_statut=Request.RequestStatus.EN_COURS,
                        commentaire="Demande prise en charge.",
                    )
            Historique.objects.create(
                demande=req,
                user=gest,
                event_type=Historique.EventType.STATUT,
                ancien_statut=ancien,
                nouveau_statut=nouveau,
                commentaire=f"Statut mis à jour vers {nouveau}.",
            )

print("  ✅ Historiques créés")

# ──────────────────────────────────────────────
# 4. COMMENTAIRES
# ──────────────────────────────────────────────

print("\n💬 Création des commentaires...")

commentaires_data = [
    (demandes[0], user1,  "Est-ce que je peux préciser le modèle d'écran souhaité ?"),
    (demandes[0], gest1,  "Oui, merci d'ajouter le modèle et le prix estimé à votre demande."),
    (demandes[1], gest2,  "Pouvez-vous fournir la facture originale de la formation ?"),
    (demandes[1], user2,  "Bien sûr, je l'ai jointe dans les documents de la demande."),
    (demandes[2], gest1,  "Demande approuvée. La licence sera activée sous 48h."),
    (demandes[2], user3,  "Merci beaucoup, je l'attendais avec impatience !"),
    (demandes[3], gest2,  "La demande est rejetée car les claviers standard sont disponibles en stock."),
    (demandes[3], user1,  "D'accord, je vais passer par le matériel en stock alors."),
    (demandes[4], user4,  "Le déplacement inclut aussi le retour en train, est-ce couvert ?"),
    (demandes[5], gest1,  "Nous vérifions les licences disponibles pour votre équipe."),
    (demandes[5], user5,  "Nous avons besoin d'au moins 4 accès pour l'équipe complète."),
    (demandes[6], gest2,  "Nous allons contacter le responsable des locaux pour évaluer la disponibilité."),
    (demandes[7], gest1,  "Approuvé. Le casque sera commandé cette semaine."),
    (demandes[8], gest2,  "Merci de préciser la date d'achat des livres pour le remboursement."),
    (demandes[9], user4,  "La licence institutionnelle SPSS est valide jusqu'en décembre 2026."),
]

for demande, auteur, contenu in commentaires_data:
    if not Commentaire.objects.filter(demande=demande, user=auteur, contenu=contenu).exists():
        Commentaire.objects.create(demande=demande, user=auteur, contenu=contenu)
        # Historique du commentaire
        Historique.objects.create(
            demande=demande,
            user=auteur,
            event_type=Historique.EventType.COMMENTAIRE,
            ancien_statut="",
            nouveau_statut="",
            commentaire=contenu,
        )

print("  ✅ Commentaires créés")

# ──────────────────────────────────────────────
# RÉSUMÉ
# ──────────────────────────────────────────────

print("\n" + "="*50)
print("✅ Seed terminé avec succès !")
print(f"   👤 Utilisateurs : {User.objects.count()}")
print(f"   📋 Demandes     : {Request.objects.count()}")
print(f"   💬 Commentaires : {Commentaire.objects.count()}")
print(f"   📜 Historiques  : {Historique.objects.count()}")
print("="*50)
print("\n📌 Comptes créés :")
print("   admin@uqo.ca          → mot de passe : Admin1234!  (ADMIN)")
print("   gestionnaire1@uqo.ca  → mot de passe : Test1234!   (GESTIONNAIRE)")
print("   gestionnaire2@uqo.ca  → mot de passe : Test1234!   (GESTIONNAIRE)")
print("   jean.tremblay@uqo.ca  → mot de passe : Test1234!   (UTILISATEUR)")
print("   marie.leblanc@uqo.ca  → mot de passe : Test1234!   (UTILISATEUR)")
print("   ... et 3 autres utilisateurs avec Test1234!")
