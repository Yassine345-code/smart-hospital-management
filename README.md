# 🏥 Smart Hospital Voice Assistant

## 📌 Description du projet

Smart Hospital Voice Assistant est une application web intelligente destinée au personnel hospitalier.  
Elle permet de gérer efficacement les patients, les hospitalisations, les lits et la facturation, tout en offrant une interaction moderne via un assistant vocal.

Ce projet a été développé dans le cadre d’un stage académique en **Management et Gouvernance des Systèmes d’Information (MGSI)**.

---

## 🏗️ Architecture du système

L’application repose sur une architecture **3-tiers** :

- 🎨 **Frontend** : Next.js / React  
- ⚙️ **Backend** : Spring Boot (API REST)  
- 🗄️ **Base de données** : MySQL  

### 🔄 Schéma global :

Utilisateur  
↓  
Frontend (React / Next.js)  
↓  
API REST (Spring Boot)  
↓  
Base de données MySQL  

---

## 🚀 Fonctionnalités principales

### 👤 Gestion des patients
- Ajout, modification, suppression
- Consultation des dossiers patients

### 🏥 Gestion hospitalière
- Gestion des hospitalisations
- Attribution et suivi des lits

### 💳 Facturation
- Génération des factures
- Suivi des paiements
- Gestion des factures en retard

### 🎤 Assistant vocal
- Interaction vocale avec l’application
- Commandes pour navigation et actions rapides

### ⏱️ Automatisation
- Tâches planifiées (cron jobs)
- Mise à jour automatique des lits disponibles
- Suivi des factures impayées

---

## 🛠️ Technologies utilisées

### Frontend
- Next.js
- React
- Axios
- Tailwind CSS (si utilisé)

### Backend
- Spring Boot
- Spring Data JPA
- Spring Web
- Maven

### Base de données
- MySQL

---

## ⚙️ Prérequis

Avant de lancer le projet, installer :

- Java 17+
- Maven 3+
- Node.js 18+
- npm ou yarn
- MySQL 8+

---

## 🗄️ Configuration de la base de données

Créer la base de données MySQL :

```sql
CREATE DATABASE assistant_vocal;

Configurer ensuite le fichier :

backend/src/main/resources/application.properties

Exemple :

spring.datasource.url=jdbc:mysql://localhost:3306/assistant_vocal?useSSL=false&serverTimezone=UTC
spring.datasource.username=YOUR_USERNAME
spring.datasource.password=YOUR_PASSWORD

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
▶️ Lancer le projet
🔹 Backend (Spring Boot)
cd backend
mvn clean install
mvn spring-boot:run

Backend accessible sur :

http://localhost:8080
🔹 Frontend (Next.js)
cd frontend
npm install
npm run dev

Frontend accessible sur :

http://localhost:3000
🎤 Utilisation de l’assistant vocal
Ouvrir l’application dans le navigateur
Autoriser l’accès au microphone
Utiliser les commandes vocales pour interagir avec le système

📌 Navigateurs recommandés :

Google Chrome
Microsoft Edge
📁 Structure du projet
Gestion Hospitaliere/
├── frontend/        # Application React / Next.js
├── backend/         # API Spring Boot
├── README.md
└── .gitignore
⚠️ Problèmes courants
Vérifier que MySQL est bien lancé
Vérifier que les ports 8080 et 3000 sont libres
Vérifier les identifiants dans application.properties
Autoriser le micro pour l’assistant vocal
👨‍💻 Auteur

Yassine LAAMARTI
Student – Information Systems Management & Governance
ENSIASD – Morocco

📧 Email : yassinelaamarti362@gmail.com

📌 Remarque

Ce projet est une application académique réalisée dans un cadre de stage.
Il peut être amélioré avec :

Dockerisation
Déploiement cloud (AWS / Azure / Vercel)
Authentification sécurisée (JWT + Spring Security)