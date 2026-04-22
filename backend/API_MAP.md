# API_MAP.md
This file contains inferred endpoints and assumptions based on analyzing frontend files.

## Inferred endpoints (scaffold)
- POST /api/users
  - payload: {username, email, password}
- GET /api/issues
- POST /api/issues
  - payload: {title, description, latitude, longitude, image_url, created_by_id}
- GET /api/issues/<id>
- PUT /api/issues/<id>
- DELETE /api/issues/<id>
- POST /api/issues/<id>/comments
  - payload: {user_id, content}

## Assumptions
- Frontend shows create/list/view issue flows and user signup/login flows.
- Auth is not implemented in scaffold. If frontend requires JWT-based auth, I can add it.
- File uploads are handled by frontend; scaffold supports storing image URLs. If you want backend upload storage (local S3/MinIO), I can add it.

## Next steps
- Add password hashing (bcrypt) and JWT auth if needed.
- Add file upload endpoint + storage.
- Add pagination and filtering for issues.
