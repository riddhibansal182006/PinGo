# PinGo
a # PinGo — Pin it, Find it, Go!

PinGo is a city-based meetup web application. Users can create events, explore events by city, join events, and use event group chats.

This README explains how a team member can download the code, install the required software, connect their own database, and run PinGo on a Windows laptop.

## 1. What you need to install

Install these **once** on your laptop:

1. **Visual Studio Code (VS Code)** — to open and edit the project. Download: https://code.visualstudio.com/
2. **Node.js (LTS)** — includes npm, which installs the project's JavaScript packages. Download: https://nodejs.org/ . Install a version compatible with this project: Node **20.19 or newer in the 20.x line, or 22.12 or newer**. After installation, close and reopen VS Code.
3. **MongoDB Community Server** — this runs the database on your laptop. Download the Windows Community Server: https://www.mongodb.com/try/download/community . During installation, keep the option to install MongoDB as a Windows Service enabled so it starts automatically.
4. **MongoDB Compass** — your database GUI. You said everyone already has Compass installed, so use it to connect to and inspect your local MongoDB database: https://www.mongodb.com/products/tools/compass . Compass is only the visual client; the MongoDB Community Server must also be installed and running.
5. **Git (optional, recommended for working with GitHub)** — https://git-scm.com/downloads . You can download the ZIP from GitHub instead if you do not want to use Git.
4. **Git (optional, recommended for working with GitHub)** — https://git-scm.com/downloads . You can download the ZIP from GitHub instead if you do not want to use Git.

Check Node and npm installation: open VS Code, select **Terminal → New Terminal**, and run:

```bash
node -v
npm -v
```

Both commands should show version numbers.

## 2. Download the project

### Option A — Clone from GitHub (recommended)

1. Open the PinGo repository on GitHub.
2. Click the green **Code** button.
3. Copy the HTTPS repository URL.
4. Open VS Code and select **Terminal → New Terminal**.
5. Navigate to the folder where you want to keep the project. For example:

   ```bash
   cd Desktop
   ```

6. Clone the repository (replace the example URL with the URL copied from GitHub):

   ```bash
   git clone https://github.com/YOUR-USERNAME/PinGo.git
   ```

7. Open the downloaded folder in VS Code:

   ```bash
   code PinGo
   ```

   If the `code` command is not available, use **VS Code → File → Open Folder** and select the `PinGo` folder.

### Option B — Download as ZIP

1. On GitHub, click **Code → Download ZIP**.
2. Find the downloaded ZIP (usually in **Downloads**).
3. Right-click it and select **Extract All**. Do not work directly inside the ZIP.
4. Open VS Code → **File → Open Folder**.
5. Select the extracted **PinGo** folder. The folder you open should contain `server.js`, `package.json`, `client`, `config`, and `models`.

## 3. Connect MongoDB using MongoDB Compass (not Atlas)

For the simplest setup, every teammate will run a **separate local MongoDB database** on their own laptop and connect to it through MongoDB Compass. You do not need to create an Atlas account or cluster for this local setup.

### Step A — Make sure the MongoDB server is installed

MongoDB Compass is the app used to view/manage the database. It does not run the database server by itself. Install **MongoDB Community Server** on your laptop from:

https://www.mongodb.com/try/download/community

Choose Windows and the MSI installer. During setup, keep **Install MongoDB as a Service** enabled. Finish the installation. The MongoDB service should start automatically.

### Step B — Connect through Compass

1. Open **MongoDB Compass**.
2. Click **New Connection** (or **Add new connection**).
3. In the connection string field, enter:

   ```text
   mongodb://127.0.0.1:27017
   ```

4. Click **Connect**.
5. You should see the local MongoDB connection in Compass. If the `pingo` database is not listed yet, that is normal; it is created when PinGo first saves data. You may also create a database named `pingo` in Compass if you want to view it in advance.

### Step C — Configure PinGo to use the local database

In the main PinGo folder (the same folder as `server.js` and the backend `package.json`), create a file named exactly **`.env`**. Add this line:

```env
MONGO_URI=mongodb://127.0.0.1:27017/pingo
```

Save the file. This tells the backend to connect to the local database named `pingo`. The backend reads this exact `MONGO_URI` setting from `.env`.

**Keep `.env` private.** Do not upload it to GitHub or share passwords/connection strings. The project's `.gitignore` ignores `.env`; each teammate should create their own local copy.

### Important: local database vs shared team data

With the connection above, each teammate has their **own local database**. Events, accounts, and chats created on one laptop will not automatically appear on another laptop. This is useful for independent development and avoids Atlas setup.

If the team later needs one database that everyone can see, you will need a shared MongoDB server/connection. Compass can still be used as the interface to connect to that shared server; Compass itself does not host or synchronize the database.

## 4. Install the project packages

The project has **two separate package folders**: the backend at the project root and the React frontend inside `client`.

### Install backend packages

In VS Code, open **Terminal → New Terminal**. Make sure the terminal is in the main `PinGo` folder (not `client`). You can check by running `dir` and confirming you see `server.js` and `package.json`.

Run:

```bash
npm install
```

Wait until installation finishes.

### Install frontend packages

Open a **second terminal** in VS Code (click the `+` beside the terminal tab). Go to the client folder:

```bash
cd client
npm install
```

Wait until installation finishes.

You only need to run `npm install` again if dependencies change, or if you delete the `node_modules` folders.

## 5. Start PinGo

Keep **two terminals open**. The backend and frontend run separately during development.

### Terminal 1 — Backend

The terminal must be in the main `PinGo` folder. Run:

```bash
npm start
```

You should see a MongoDB connection success message and a message similar to:

```text
PinGo server running on port 3000
```

If MongoDB connection fails, check that MongoDB Community Server is installed and running, Compass can connect to `mongodb://127.0.0.1:27017`, and the root `.env` contains the correct `MONGO_URI`.

### Terminal 2 — Frontend

The terminal must be inside the `client` folder. Run:

```bash
npm run dev
```

Vite will display a local address, usually:

```text
http://localhost:5173/
```

Press **Ctrl + click** on the address in the terminal, or copy it into Chrome/Edge. Keep both terminals running while using the application.

To stop either server, click its terminal and press **Ctrl + C**.

## 6. How to use PinGo

1. Open the frontend address shown by Vite (normally `http://localhost:5173`).
2. Create an account from **Sign Up**.
3. Log in using the account you created.
4. Complete your profile when prompted.
5. Open the events page to view/search events by city.
6. Create an event by entering its details and submitting the form.
7. Join an event. The application will take you to that event's group chat.
8. Open the chats page to view your event chats and send messages.

The application uses your configured MongoDB database for account, event, and chat data. Each team member can use a separate database or the same shared development database if the team deliberately configures it. Avoid using real personal information in a shared test database.

## 7. Project folder overview

```text
PinGo/
├── client/             React + Vite frontend
│   ├── src/            React pages and components
│   ├── public/         Public frontend assets
│   ├── package.json    Frontend dependencies and commands
│   └── vite.config.js  Vite configuration and API proxy
├── config/
│   └── db.js           MongoDB connection setup
├── data/               JSON files included with the project
├── models/             Mongoose database models
├── public/              Backend-served static assets/pages
├── server.js            Express backend and API routes
├── package.json         Backend dependencies and start command
├── package-lock.json    Backend dependency lock file
└── .env                 Local MongoDB connection (create on each PC)
```

## 8. Common problems

### `npm` or `node` is not recognized

Node.js may not be installed correctly or VS Code was open during installation. Install/reinstall Node.js LTS, then close and reopen VS Code and check `node -v` and `npm -v`.

### `npm install` fails

Check your internet connection and Node version. Run the command from the correct folder: root for backend, `client` for frontend.

### MongoDB connection failed

- Confirm `.env` is in the root `PinGo` folder, alongside `server.js`.
- Confirm the variable is named exactly `MONGO_URI`.
- Confirm it is set to `mongodb://127.0.0.1:27017/pingo` for the local setup.
- Open Compass and test the connection using `mongodb://127.0.0.1:27017`.
- If Compass cannot connect, make sure MongoDB Community Server is installed and its Windows service is running. Restart the MongoDB service from Windows Services if needed.

### Port 3000 or 5173 is already in use

Another process may already be running. Stop the previous server with **Ctrl + C** in its terminal, then run the command again.

### Frontend opens but API requests fail

Make sure the backend is running on port 3000 and the frontend was started using `npm run dev` from the `client` folder. The Vite configuration forwards `/api` requests to `http://localhost:3000`.

### Changes are not appearing

Save the file in VS Code and check the browser. Vite normally refreshes the frontend automatically. If needed, refresh the page or restart the frontend with `Ctrl + C` followed by `npm run dev`.

## 9. Working with GitHub as a team

Before making changes, update your local copy:

```bash
git pull
```

Create a separate branch for your work (recommended):

```bash
git checkout -b feature-your-change
```

After editing, check the changed files:

```bash
git status
```

Stage and commit your work:

```bash
git add .
git commit -m "Describe your change"
```

Push your branch:

```bash
git push -u origin feature-your-change
```

Then open GitHub and create a **Pull Request** so the team can review and merge your changes. Avoid everyone editing and pushing directly to the same branch at the same time.

Do not add `node_modules`, `.env`, or personal database credentials to commits. Each team member installs packages locally using `npm install` and creates their own `.env` file.

---

If you get stuck, share the exact error message and tell the team which step and terminal you were following. Do not share passwords, private MongoDB connection strings, or other secrets.



