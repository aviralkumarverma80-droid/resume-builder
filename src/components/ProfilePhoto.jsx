import { useContext, useRef, useState } from "react";
import { ResumeContext } from "../context/ResumeContext";
import MarqueeText from "./MarqueeText";

const MAX_FILE_SIZE = 2 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

function ProfilePhoto() {
  const { resumeData, setResumeData } = useContext(ResumeContext);
  const fileInputRef = useRef(null);
  const [error, setError] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const loadPhoto = (file) => {
    if (!file) return;

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setError("Choose a JPG, PNG, or WebP image.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Choose an image smaller than 2 MB.");
      return;
    }

    setError("");
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setError("Could not read the selected image. Try another file.");
        return;
      }

      setResumeData((currentData) => ({
        ...currentData,
        profilePhoto: reader.result,
      }));
    };
    reader.onerror = () => setError("Could not read the selected image. Try another file.");
    reader.readAsDataURL(file);
  };

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    loadPhoto(file);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    loadPhoto(event.dataTransfer.files?.[0]);
  };

  const handleDragLeave = (event) => {
    const nextTarget = event.relatedTarget;
    if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) {
      setIsDragging(false);
    }
  };

  const removePhoto = () => {
    setResumeData((currentData) => ({ ...currentData, profilePhoto: "" }));
    setError("");
  };

  return (
    <section className="form-section" id="profile-photo">
      <h3><MarqueeText>📸 Profile Photo</MarqueeText></h3>
      <p className="profile-photo-hint">Optional · JPG, PNG, or WebP · up to 2 MB</p>

      <div
        className={`photo-dropzone${isDragging ? " is-dragging" : ""}`}
        onDragEnter={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {resumeData.profilePhoto ? (
          <img className="profile-photo-avatar" src={resumeData.profilePhoto} alt="Selected profile" />
        ) : (
          <div className="photo-drop-art" aria-hidden="true">
            <svg viewBox="0 0 48 48" role="presentation">
              <rect x="5" y="7" width="38" height="32" rx="7" />
              <circle cx="31" cy="17" r="4" />
              <path d="M8 33l10-10 7 7 5-5 10 10" />
            </svg>
            <span>+</span>
          </div>
        )}

        <span className="photo-drop-divider" aria-hidden="true" />

        <div className="profile-photo-actions">
          <input
            ref={fileInputRef}
            className="profile-photo-input"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            aria-label="Choose a profile photo"
            onChange={handlePhotoChange}
          />
          <div className="photo-drop-instructions">
            <button
              className="photo-upload-button"
              type="button"
              onClick={() => fileInputRef.current?.click()}
            >
              <span aria-hidden="true">↥</span>
              {resumeData.profilePhoto ? "Change Photo" : "Upload Photo"}
            </button>
            <span>Drag &amp; drop your photo here</span>
            {resumeData.profilePhoto && (
              <button className="photo-remove-button" type="button" onClick={removePhoto}>
                Remove photo
              </button>
            )}
          </div>
        </div>
      </div>

      {error && <p className="profile-photo-error" role="alert">{error}</p>}
    </section>
  );
}

export default ProfilePhoto;
