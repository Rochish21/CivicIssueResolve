import os
import uuid

from flask import current_app
from werkzeug.utils import secure_filename


def save_issue_image(file_storage):
    """Persist an issue image and return either its hosted URL or local filename."""
    if not (file_storage.mimetype or "").lower().startswith("image/"):
        raise ValueError("Only image uploads are accepted.")

    original_name = secure_filename(file_storage.filename or "issue-image")
    if not original_name:
        original_name = "issue-image"

    cloudinary_config = (
        current_app.config.get("CLOUDINARY_CLOUD_NAME"),
        current_app.config.get("CLOUDINARY_API_KEY"),
        current_app.config.get("CLOUDINARY_API_SECRET"),
    )

    if all(cloudinary_config):
        import cloudinary
        from cloudinary.uploader import upload

        cloudinary.config(
            cloud_name=cloudinary_config[0],
            api_key=cloudinary_config[1],
            api_secret=cloudinary_config[2],
            secure=True,
        )
        result = upload(
            file_storage,
            folder=current_app.config.get("CLOUDINARY_FOLDER", "civic-issue-resolve"),
            public_id=uuid.uuid4().hex,
            resource_type="image",
            overwrite=False,
        )
        return result["secure_url"]

    # Render's container disk is ephemeral. Fail rather than silently storing
    # production uploads somewhere that will disappear after a restart.
    if os.environ.get("RENDER", "").lower() == "true":
        raise RuntimeError("Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.")

    upload_folder = current_app.config.get(
        "UPLOAD_FOLDER", os.path.join(os.getcwd(), "uploads")
    )
    os.makedirs(upload_folder, exist_ok=True)
    extension = os.path.splitext(original_name)[1].lower()
    stored_name = f"{uuid.uuid4().hex}{extension}"
    file_storage.save(os.path.join(upload_folder, stored_name))
    return stored_name
