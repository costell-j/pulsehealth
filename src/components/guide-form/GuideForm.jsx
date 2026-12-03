import "./GuideForm.css";
import { useState } from "react";
import { API_BASE_URL } from "../../config";

const GuideForm = ({ onClose, onGuideAdded, guide, onGuideUpdated }) => {
  const [formError, setFormError] = useState("");
  const [picture, setPicture] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState(
    guide
      ? {
          title: guide.title,
          description: guide.description,
          text: guide.text,
          category: guide.category,
          read_time: guide.read_time,
          img_name: guide.img_name,
          color: guide.color,
        }
      : {
          title: "",
          description: "",
          text: "",
          category: "",
          read_time: "",
          img_name: "/images/icon-guides.png",
          color: "lightteal",
        }
  );

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    const limits = {
      title: [3, 100],
      description: [10, 500],
      category: [3, Infinity],
      read_time: [1, Infinity],
      img_name: [1, Infinity],
      text: [20, Infinity],
    };
    for (const [name, [min, max]] of Object.entries(limits)) {
      if (formData[name].length < min || formData[name].length > max) {
        setFormError(
          `${name.replaceAll("_", " ")} must contain ${min}${
            max === Infinity ? " or more" : ` to ${max}`
          } characters.`
        );
        return;
      }
    }
    if (
      !["lightteal", "lightgold", "lightblue", "lightlavender"].includes(
        formData.color
      )
    ) {
      setFormError("Please select a valid guide color.");
      return;
    }
    if (!guide && !picture) {
      setFormError("Please upload a picture.");
      return;
    }
    if (
      picture &&
      (!["image/jpeg", "image/png", "image/webp"].includes(picture.type) ||
        picture.size > 5 * 1024 * 1024)
    ) {
      setFormError("Choose a JPG, PNG, or WebP picture, 5 MB or smaller.");
      return;
    }
    setSubmitting(true);

    try {
      const body = new FormData();
      Object.entries(formData).forEach(([name, value]) => {
        if (name !== "img_name") body.append(name, value);
      });
      if (picture) body.append("picture", picture);
      const response = await fetch(
        `${API_BASE_URL}/api/guides${guide ? `/${guide._id}` : ""}`,
        {
          method: guide ? "PUT" : "POST",
          body,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to save guide");
      }

      if (guide) {
        onGuideUpdated(data.guide);
      } else {
        onGuideAdded(data.guide);
      }
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="guide-modal-overlay" onClick={onClose}>
      <section
        className="guide-form-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="guide-form-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header id="guide-form-header">
          <h2 id="guide-form-title">
            {guide ? "Edit Health Guide" : "Add a Health Guide"}
          </h2>
        </header>
        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="guide-title">Guide Title</label>
            <input
              id="guide-title"
              name="title"
              type="text"
              value={formData.title}
              onChange={handleChange}
              required
              minLength={3}
              maxLength={100}
            />
          </div>

          <div className="form-field">
            <label htmlFor="guide-description">Short Description</label>
            <textarea
              id="guide-description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              minLength={10}
              maxLength={500}
              rows={3}
            />
          </div>

          <div className="form-field">
            <label htmlFor="guide-text">Article Content</label>
            <textarea
              id="guide-text"
              name="text"
              value={formData.text}
              onChange={handleChange}
              required
              minLength={20}
              rows={8}
            />
          </div>

          <div className="form-field">
            <label htmlFor="guide-category">Category</label>
            <input
              id="guide-category"
              name="category"
              type="text"
              value={formData.category}
              onChange={handleChange}
              required
              minLength={3}
            />
          </div>

          <div className="form-field">
            <label htmlFor="guide-read-time">Estimated Reading Time</label>
            <input
              id="guide-read-time"
              name="read_time"
              type="text"
              value={formData.read_time}
              onChange={handleChange}
              placeholder="5 minute read"
              required
            />
          </div>
          <div className="form-field">
            <label htmlFor="guide-color">Guide Color</label>
            <select
              id="guide-color"
              name="color"
              value={formData.color}
              onChange={handleChange}
              required
            >
              <option value="lightteal">Teal</option>
              <option value="lightgold">Gold</option>
              <option value="lightblue">Blue</option>
              <option value="lightlavender">Lavender</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="guide-image">Guide Picture</label>
            <input
              id="guide-image"
              name="picture"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              required={!guide}
              onChange={(e) => setPicture(e.target.files[0] || null)}
            />
            <p>
              JPG, PNG, or WebP. Maximum 5 MB.{" "}
              {guide
                ? "Leave blank to keep the current picture."
                : "A picture is required."}
            </p>
            {guide && (
              <img
                src={`${API_BASE_URL}${guide.img_name}`}
                alt="Current guide"
                className="guide-picture-preview"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = `${API_BASE_URL}/images/icon-guides.png`;
                }}
              />
            )}
          </div>

          {formError && (
            <p className="guide-form-error" role="alert">
              {formError}
            </p>
          )}

          <div className="form-actions">
            <button type="submit" disabled={submitting}>
              {submitting ? "Saving..." : guide ? "Save Changes" : "Add Guide"}
            </button>

            <button type="button" onClick={onClose}>
              Cancel
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default GuideForm;
