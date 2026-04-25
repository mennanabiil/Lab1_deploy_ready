# 3-tier deployment notes

Tiers:
1. Frontend: React app in `frontend/`
2. Backend: Express API in `backend/`
3. Database: MySQL

Backend environment variables:
- MYSQL_HOST
- MYSQL_PORT
- MYSQL_USER
- MYSQL_PASSWORD
- MYSQL_DATABASE
- MYSQL_SSL (`true` for hosted MySQL that requires SSL; `false` for local MySQL/Railway internal MySQL)
- PORT (cloud provider usually sets this automatically)

Frontend environment variable:
- REACT_APP_API_BASE_URL = deployed backend URL, for example `https://your-backend.up.railway.app`
