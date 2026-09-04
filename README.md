# PawsConnect

PawsConnect is a full-stack web application designed for pet owners ("pet parents") to find nearby pet services, share experiences, track their pets' health records, and connect with other pet parents through a vibrant community.

## Features

* **Community & Meetups:** Share photos, post updates, and organize real-world meetups with other pet parents in the area. 
* **Location-Based Service Finder:** Instantly discover nearby groomers, vets, pet stores, and trainers (Powered by the free OpenStreetMap Overpass API).
* **Pet Management System:** Add your pets to your profile and securely track their health records and vaccinations.
* **Secure Authentication:** Custom-built email-based authentication with JSON Web Tokens (JWT) and secure password hashing.
* **Monetization Ready:** Built-in placeholder components for ad spaces and banners.

## Technology Stack

* **Frontend:** React 18, TypeScript, Vite (Build Tool & Dev Server), Tailwind CSS, Lucide React (Icons)
* **Backend:** Custom PHP API suite
* **Database:** MySQL (Relational schema for Users, Pets, Posts, Comments, Likes, etc.)
* **Mapping/Data:** Geolocation API + OpenStreetMap Overpass API

## Project Structure

* `/src`: Contains the React frontend code managed by Vite (Components, Contexts, Utils).
* `/backend`: Contains the custom PHP backend suite.
  * `/backend/api`: PHP endpoints (`auth.php`, `comments.php`, `config.example.php`, etc.)
  * `/backend/schema.sql`: The database schema needed to recreate the tables.
* `vite.config.ts`: Vite compilation and server parameters.
* `tailwind.config.js` / `postcss.config.js`: Frontend style layouts.
* `LICENSE`: Apache 2.0 open-source legal text protecting product branding.
* `notice`: System copyright attribution file.
* `TRADEMARK.md`: Policy detailing terms for fork branding and code reuse limits.

## Architecture: Cryptography & Security
The authentication layer utilizes a custom JWT engine designed for decentralized validation without database lookups on every route. 
* **Automated Secret Rotation:** To prevent token forgery and minimize exposure windows, the backend environment employs an automated server-side rotation architecture that programmatically updates the core signing keys independently of version control.
* **Cryptographic Signatures:** Token authenticity is verified across endpoints using the `hash_hmac` SHA-256 validation routines inside `config.php`.

## Local Development (Frontend)

1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the root directory pointing to your PHP backend (or leave it to default to `/api` on production):

VITE_API_URL=http://localhost/paws-connect/backend/api

4. Start the Vite development server:
   ```bash
npm run dev
   ```

## Production Deployment (Altervista / cPanel)

PawsConnect's backend is specifically optimized for shared hosting environments like Altervista or cPanel that use Apache, PHP, and MySQL.

1. **Database Setup:** 
* Open phpMyAdmin on your host and import `/backend/schema.sql`.
* Duplicate `/backend/api/config.example.php`, rename the copy to `config.php`, and fill in your production database credentials.
2. **Build Frontend via Vite:**
* Run the Vite build command locally:
  ```bash
  npm run build
  ```
* This compiles your React/TypeScript assets into a static `/dist` directory.
3. **Upload Files:**
* Upload the *contents* of the generated `dist/` folder to the public root of your server (e.g., `htdocs` or `public_html`).
* Upload the `backend/api/` folder to your server so that it sits at `://yoursite.com`.
4. **Apache Configuration:**
* Ensure the `.htaccess` file inside your project root was uploaded. This is required for React Router to function properly under Apache without throwing 404 errors when a user refreshes their browser page on a frontend route.

## Licensing & Trademarks

This project is open-source and licensed under the terms of the **Apache License 2.0**. 

* You are free to study, fork, modify, and redistribute the **software architecture and code layout**.
* The open-source license **does not grant trademark permissions**. You may not use the name **PAWS CONNECT**, our associated logos, or project branding for forks or derivative software installations without explicit written authorization. See `TRADEMARK.md` for full implementation terms.
