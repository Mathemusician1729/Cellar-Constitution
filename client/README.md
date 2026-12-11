# Cellar Constitution
This manual gives a guide for how to run and use Cellar Constitution on your local device. 

### Table of Contents


## Installation

### Requirements
- [**Node.js**](https://nodejs.org/) 18 or newer
- [**React.js**]() 
- **npm**, included with Node.js
- [**MySQL Community Server & Workbench, 8.0 or newer**](https://dev.mysql.com/downloads/installer/), or a compatible MariaDB server

### 1. Clone project repository

From your terminal run:

```bash
git clone https://github.com/Mathemusician1729/Cellar-Constitution.git
```
and navigate to the project folder:
```bash
cd <folder-name>
```

### 2. Set up MySQL Server

Open MySQL Community Server, then create the database using:

```sql
CREATE DATABASE cellar_constitution_db;
USE cellar_constitution_db;
```

Then asdf.

```js
host: "localhost",
user: "root",
password: "changeme",
database: "cellar_constitution_db"
```

### 3. Install frontend dependencies

Open a terminal in the repository and run:

```bash
cd client
npm install
```

You can use `npm ci` instead when you want to install exactly from `client/package-lock.json`:

```bash
npm ci
```

### 4. Install backend dependencies

Open a second terminal in the repository and run:

```bash
cd backend
npm install
```

You can use `npm ci` instead when you want to install exactly from `backend/package-lock.json`:

```bash
npm ci
```

### 5. Start the application

Start the backend first. Run:

```bash
cd backend
npm start
```

The backend uses port `8080` and is available at:

```text
http://localhost:8080
```

In a second terminal, start the frontend and run:

```bash
cd client
npm start
```

The React development server uses port `3000`. Open it in a browser at:

```text
http://localhost:3000
```

To stop either server, return to its terminal and press `Ctrl+C`.

## Volunteers
### Signing up for the first time?
To 
### Volunteer Dashboard
### Shifts
### Inventory
### Logs
### Recipes
### Request Shifts
### My Account

## Staff
### Staff Dashboard
### Shifts
### Volunteers
### Contacts
### Inventory
### Recipes
### Email System
### Logs
### My Account

## Admin
### Managing User Roles
### Managing Contacts & Email Preferences
### Database
### My Account