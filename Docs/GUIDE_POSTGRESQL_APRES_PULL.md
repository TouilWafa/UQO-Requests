# Guide local apres un `git pull` vers PostgreSQL

Ce guide explique quoi faire en local apres avoir recupere les changements du projet qui remplacent SQLite par PostgreSQL.

## Objectif

Avant, le backend pouvait tourner avec `db.sqlite3`.
Maintenant, le backend utilise PostgreSQL.

Donc apres un `git pull`, chaque membre doit :

1. avoir PostgreSQL installe et demarre ;
2. avoir une base locale creee pour le projet ;
3. avoir un fichier `backend/.env` configure ;
4. relancer les migrations Django ;
5. verifier que le backend demarre bien.

## 1. Faire le pull du projet


## 2. Verifier que PostgreSQL est installe

Verifier la presence de PostgreSQL :

```bash
psql --version
```
Consultez Google pour l’installation sur Windows ou Mac.

Si besoin, sur Ubuntu/Debian :

```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
```

## 3. Demarrer PostgreSQL


## 4. Creer l'utilisateur et la base locale

Le plus simple est d'utiliser le script du projet :

```bash
bash backend/scripts/setup_postgres.sh
```

Le script suppose que PostgreSQL est deja installe et qu'il peut se relancer avec `sudo -u postgres` si besoin.
Si vous preferez tout faire manuellement, adaptez les commandes a votre installation locale.



## 5. Configurer `backend/.env`

Creer ou mettre a jour le fichier [backend/.env]

```env
SECRET_KEY=remplace-par-une-cle-longue-et-secrete (cle jwt)
DEBUG=True 

DB_ENGINE=django.db.backends.postgresql
DB_NAME=uqorequests
DB_USER=uqorequests
DB_PASSWORD=motdepassefort
DB_HOST=localhost
DB_PORT=5432
```

## 6. Activer l'environnement Python du backend

Depuis `backend/` :



## 7. Installer les dependances Python

```bash
pip install django djangorestframework django-cors-headers djangorestframework-simplejwt psycopg[binary]
```

## 8. Appliquer les migrations

Toujours depuis `backend/` :

```bash
python manage.py migrate
```

## 9. Verifier que tout fonctionne

Verifier la configuration :

```bash
python manage.py check
python manage.py showmigrations
```

## 10. Lancer les tests backend

```bash
python manage.py test apps.tests
```

## 11. Demarrer le backend



## 12. Demarrer le frontend