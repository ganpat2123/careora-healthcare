# Bundelkhand Hospital Website

A React + Vite public hospital website with an Express + MongoDB API and admin, doctor and patient workflows. The visual direction uses a clean white-and-mint hospital palette, with Cardiology and heart-health content prioritised throughout the public experience.

## Project structure

- `frontend/` — React application, public pages and dashboards.
- `backend/` — Express API, MongoDB models, controllers, middleware and routes.

## Run the backend

1. Copy `backend/.env.example` to `backend/.env`. If you already have a working private `.env`, keep it rather than replacing it.
2. Set `MONGO_URI`, a strong `JWT_SECRET`, and the frontend origin in `CLIENT_ORIGIN`.
3. Run `npm install` inside `backend/`.
4. Run `npm run dev` to start the API on port 5000.

## Run the frontend

1. Copy `frontend/.env.example` to `frontend/.env` if the file is not already present.
2. Run `npm install` inside `frontend/`.
3. Run `npm run dev` and open the Vite URL shown in the terminal (normally port 5173).

## Content and doctor management

- Public doctor cards are loaded from active MongoDB doctor profiles, sorted with Cardiology/heart specialists first, and capped at 10 on the homepage. No fictional doctor profiles are inserted. New doctor profiles are eligible for homepage display by default; confirm each doctor's verified name, specialty, qualifications, experience and image in Admin → Doctors.
- The homepage testimonial section remains visible when no patient stories are published. Add only genuine patient feedback after obtaining permission.
- On the first public Health Notes request, the API adds a starter set of general heart-health education articles if the collection is empty. When an administrator opens Admin → Blog & Health Notes, missing starter articles are added by slug only. Existing articles and administrator edits are preserved. These articles are editable in the admin page; clinical review is recommended before publication.
- Homepage content is stored in MongoDB and remains editable through Admin → Home Page Sections.

## Important

Keep `backend/.env` private. It is intentionally excluded from the project ZIP; copy your existing `.env` into the updated project or create it from `.env.example`. `node_modules`, build output and Git metadata are also excluded; install dependencies with `npm install` when required.
