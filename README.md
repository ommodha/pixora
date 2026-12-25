# Pixora

Personal cloud photo gallery app.

## Project Structure

```text
pixora/
├── frontend/
│   ├── public/
│   │   ├── logo.png
│   │   └── favicon.ico
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── PublicGallery.jsx
│   │   │   └── NotFound.jsx
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Hero.jsx
│   │   │   ├── PhotoGrid.jsx
│   │   │   ├── PhotoModal.jsx
│   │   │   ├── FolderPicker.jsx
│   │   │   └── DownloadButton.jsx
│   │   ├── styles/
│   │   │   ├── vip-theme.css
│   │   │   └── gallery.css
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── users.js
│   │   │   ├── gallery.js
│   │   │   └── photos.js
│   │   ├── services/
│   │   │   ├── microsoft.js
│   │   │   └── onedrive.js
│   │   ├── middleware/
│   │   │   └── checkLogin.js
│   │   ├── db/
│   │   │   └── supabase.js
│   │   └── index.js
│   ├── .env
│   └── package.json
├── mobile-app/
│   ├── android/
│   └── capacitor.config.ts
└── README.md
```

## Running Locally (Windows PowerShell)

### 1. Frontend
```powershell
cd frontend
npm.cmd run dev
```

### 2. Backend
```powershell
cd backend
node src/index.js
```

### Notes
- Keep `backend/.env` private and never commit secrets to Git.
- Microsoft / OneDrive and Supabase variables are prepared as commented placeholders in `backend/.env`.
- The existing Google Drive OAuth prototype remains intact in `server/` while you transition to `backend/`.
