# Free-tier deployment notes

## Proposed services

- Frontend: Vercel. Set project root to `frontend`, build command `npm run build`, output directory `dist`.
- API: Render using the root-level `render.yaml` Blueprint. Dockerfile and context are under `backend/`.
- Database: Neon PostgreSQL. Set its connection string as Render `DATABASE_URL` and use SSL settings supplied by Neon.
- Images: durable object storage is still required. Current routes write to local `backend/uploads`; Render container filesystem is ephemeral, so uploaded images may disappear on restart/redeploy. Cloudinary/object storage is not implemented in this branch.

## Environment

- Render: private random `SECRET_KEY`, `DATABASE_URL`, exact `FRONTEND_ORIGINS` Vercel origin.
- Vercel: `VITE_API_BASE_URL=https://<render-service>.onrender.com/api`.
- Signup OTP is not deployable yet: frontend calls `/api/send-otp` and `/api/verify-otp`, but those routes are absent from inspected backend.

## Database

After Neon is configured, run from `backend/`:

```sh
flask --app manage db upgrade
```

Do not point production at committed SQLite. Repository tracks `backend/instance/app.db`; inspect it for real/personal records and remove it from version control/history before deploying. If it contains real user data, treat it as exposed and rotate credentials/tokens found there. Do not import it into Neon without data review and migration plan.

## ML inference limitation

The main API requirements intentionally omit PyTorch/Ultralytics due to small free-instance memory constraints. The API will return a clear 503 response for prediction requests unless optional ML packages are installed. `requirements-ml.txt` is intended for a separately sized inference service; this branch does not claim YOLO works on Render free tier.

## Remaining blockers

- Persistent image storage is not implemented; local uploads are ephemeral on Render.
- Signup OTP endpoints are missing in backend.
- Chatbot frontend calls a separate localhost:8000 service; configure `VITE_CHATBOT_API_URL` only if that separate chatbot service is deployed. No matching chatbot API route/service was found in inspected backend.
- Audit tracked `backend/instance/app.db` and `backend/uploads/` for personal data before public deployment.
- Test signup, login, issue creation, tracking, dashboards, and image handling against a staging database.

## Free-tier behaviour

Render free web services can spin down when idle and cold-start on the next request. Neon free compute may also suspend after inactivity. This is not an always-on deployment; check provider dashboards for current quotas and policies.
