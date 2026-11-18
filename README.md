# Performance Review Cycle

## Setup

1. Copy `.env.example` to `.env` and fill in the values.
2. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```

## Run

```bash
cd backend
npm start
```

## Project layout

- `docs/` – architecture, module interfaces, data model, test plan, contribution log
- `backend/shared/` – auth, config, AWS clients, validation shared by all modules
- `backend/modules/` – one folder per feature module (cycle-org, self-assessment, review-reporting)
- `frontend/` – pages, components and API calls to the backend
