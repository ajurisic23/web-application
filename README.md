# Multimedia Collection Management

This project is a web application for managing personalized and public multimedia collections. The system utilizes external services such as **The Movie Database (TMDB)** for fetching data about movies and series.

---

## Technologies and Architecture

### Backend
* **Runtime:** Node.js
* **Language:** TypeScript (compiled to JavaScript within the `build/` directory)
* **Database:** SQLite 
* **API:** REST service with JSON data exchange support
* **Security:** Two-factor authentication and password hashing with salt during registration
* **Asynchronous Programming:** Use of asynchronous functions for database and external service operations

### Frontend
* **Framework:** Angular
* **Language:** TypeScript & SCSS (Sass preprocessor)
* **Communication:** Fetch API for sending requests to the REST service

---

## Key Functionalities

### User Roles
The system supports 4 authorization levels: **Admin > Moderator > Registered User > Guest**.

* **Guest:** Browsing public collections, registration, login.
* **Registered User:** Managing personal collections (public/private), searching TMDB, adding content, and uploading personal files.
* **Moderator:** Creating new collections and assigning users to them.
* **Admin:** Managing user accounts (blocking/unblocking) and assigning roles.
* **Account Activation:** Mandatory activation via email message before the first login.
* **Pagination:** Implemented on the server-side for optimal performance.

---

## Project Structure

* `posluzitelj/`: Server source code, configuration (`config.json`), and the compiled Angular application.
* `angular/`: Angular project source code (`src/`, `projekti/`).
* `podaci/`: Contains `konfiguracija.csv` and the SQLite database.
* `dokumentacija/`: Detailed service description, ERA database model, and a list of implemented requirements.

---

## Setup and Running

1. **Installation and Preparation:**
   ```bash
   cd posluzitelj
   npm run pripremi
   npm run zadaca
2. **Running Angular:**
   ```bash
   cd angular
   ng serve
   
  **IMPORTANT**
  A valid TMDB API key is required to run the application.
