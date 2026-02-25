# 🎓 OU Result Extractor & Analytics Dashboard

A full-stack application designed to extract, store, analyze, and export results from university result websites. Specifically targeted at Osmania University results, but adaptable as a SaaS product.

## 🚀 Features

- **Automated Extraction:** Enter a roll number range and automatically scrape results.
- **Robust Backend:** Async job queue and background processes using FastAPI.
- **Analytics Dashboard:** Visual representation of pass percentages, marks distribution, and top rankers.
- **Data Export:** Generate `.csv`, `.xlsx`, and PDF reports in a single click.
- **SQLite DB:** Simple, portable database setup for immediate deployment.
- **Modern UI:** Responsive, dark-mode ready UI utilizing Tailwind CSS, Lucide icons, and Recharts.

---

## 🛠 Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, Recharts, React Router
- **Backend:** Python, FastAPI, SQLAlchemy, Pandas, FPDF, BeautifulSoup
- **Database:** SQLite (SQLAlchemy ORM)
- **Deployment:** Docker, Docker Compose

---

## 🏎 Quick Start (Docker)

The absolute easiest way to start the application is via Docker.

1. **Clone/Navigate** to the repository folder: `cd ou-result-extractor`
2. **Launch Containers:** 
   ```bash
   docker-compose up --build -d
   ```
3. **Access Application:**
   - **Frontend UI:** [http://localhost](http://localhost)
   - **Backend API Docs:** [http://localhost:8000/docs](http://localhost:8000/docs)

*Note: The frontend connects to the backend at `http://localhost:8000/api`.*

---

## 💻 Manual Setup for Local Development

### 1. Backend

Navigate to the `backend/` directory:
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```
*The API is now running on port 8000.*

### 2. Frontend

Open a new terminal and navigate to the `frontend/` directory:
```bash
cd frontend
npm install
npm run dev
```
*The Vite frontend is now running usually on port 5173.*

---

## 📈 Scaling to 10,000+ Roll Numbers

If you want to use this at a large scale, we recommend the following changes:
1. **Database:** Migrate from SQLite to **PostgreSQL**. Update `database.py` and `docker-compose.yml` to use a `postgres:15` container.
2. **Queue System:** Replace FastAPI background tasks with **Celery** and **Redis**. This allows you to distribute scraping tasks across multiple worker servers.
3. **Proxy Rotation:** Use BrightData or ScraperAPI to prevent IP bans if the target server aggressively rate-limits.

## ☁️ Deployment to AWS / Railway

**AWS ECS (Elastic Container Service):**
1. Push your `backend` and `frontend` images to ECR (Elastic Container Registry).
2. Create an ECS Fargate cluster.
3. Use the generated `docker-compose.yml` concepts to define Task Definitions.
4. Set up an Application Load Balancer (ALB) to route `/api` to the backend container and `/` to the frontend container.

**Railway:**
1. Connect this GitHub repository to Railway.
2. Railway will automatically detect the Python backend and Node frontend if configured as a monorepo correctly, or you can deploy them as two separate services.
3. Add a PostgreSQL database add-on and provide the connection URI as an environment variable to the backend service.

## 💼 Converting into a SaaS Tool

To adapt this codebase into a paid multi-university SaaS:
1. **Multi-Tenancy:** Add a `University` model and a `User` (Admin) model. The UI should require Login (JWT).
2. **Scraping adapters:** The `scraper.py` currently targets one specific URL. Create an adapter pattern (e.g., `OsmaniaScraper`, `JNTUScraper`) implementing a generic `ScraperInterface`.
3. **Stripe Integration:** Add a billing layer to restrict extraction count (e.g., 500 rolls free, $10 for 10,000 extractions).
