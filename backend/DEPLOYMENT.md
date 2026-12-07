# Free-tier deployment notes

## Proposed services

- Frontend: Vercel. Set project root to `frontend`, build command `npm run build`, output directory `dist`.
- API: Render using the root-level `render.yaml` Blueprint. Dockerfile and context are under `backend/`.
- Database: Neon PostgreSQL. Set its connection string as Render `DATABASE_URL` and use SSL settings supplied by Neon.
- Images: Cloudinary is now supported for new issue uploads. Configure the three Cloudinary credentials in Render. Existing local filenames remain served by the legacy `/api/uploads/<filename>` route, but files on Render's container disk are ephemeral and will not become persistent just by deploying this change.

## Environment

- Render: private random `SECRET_KEY`, `DATABASE_URL`, exact `FRONTEND_ORIGINS` Vercel origin, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`.
- Vercel: `VITE_API_BASE_URL=https://<render-service>.onrender.com/api`.
- Cloudinary: create a free account and copy the cloud name, API key, and API secret from its dashboard. Add them only as Render environment variables; never commit real values.
- Signup OTP is not deployable yet: frontend calls `/api/send-otp` and `/api/verify-otp`, but those routes are absent from the inspected backend.

## Image storage behaviour

- New issue images are uploaded to Cloudinary and the returned HTTPS URL is stored in `issues.image_url`.
- Frontend image rendering now accepts both full HTTPS URLs and old local filenames.
- Local development continues to store images under `backend/uploads` if Cloudinary credentials are not set.
- On Render, image creation fails with a clear server response if Cloudinary is not configured; it will not silently save to ephemeral disk.
- The AI prediction endpoint uses a temporary local file only for inference and deletes it afterward. YOLO inference still needs the separate ML dependencies/service described below.

## Database

After Neon is configured, run from `backend/`:

```sh
flask --app manage db upgrade
```

Do not point production at committed SQLite. Repository tracks `backend/instance/app.db`; inspect it for real/personal records and remove it from version control/history before deploying. If it contains real user data, treat it as exposed and rotate credentials/tokens found there. Do not import it into Neon without data review and migration plan.

## ML inference limitation

The main API requirements intentionally omit PyTorch/Ultralytics due to small free-instance memory constraints. The API will return a clear 503 response for prediction requests unless optional ML packages are installed. `requirements-ml.txt` is intended for a separately sized inference service; this branch does not claim YOLO works on Render free tier.

## Remaining blockers

- Signup OTP endpoints are missing in backend.
- Chatbot frontend calls a separate localhost:8000 service; configure `VITE_CHATBOT_API_URL` only if that separate chatbot service is deployed. No matching chatbot API route/service was found in inspected backend.
- Audit tracked `backend/instance/app.db` and `backend/uploads/` for personal data before public deployment.
- Test signup, login, issue creation, tracking, dashboards, and image handling against a staging database.

## Free-tier behaviour

Render free web services can spin down when idle and Neon free compute may also suspend. This is not an always-on deployment; check provider dashboards for current quotas and policies.
