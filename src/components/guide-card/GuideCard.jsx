import "./GuideCard.css";
import { API_BASE_URL } from "../../config";

const GuideCard = ({
  title,
  description,
  category,
  image,
  read_time,
  color,
  onClick,
  onEdit,
  onDelete,
  deleting,
}) => {
  return (
    <article className={`guide-card ${color || ""}`} onClick={onClick}>
      {image && (
        <img
          src={image}
          alt=""
          className="guide-card-picture"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = `${API_BASE_URL}/images/icon-guides.png`;
          }}
        />
      )}

      {category && <h3 className="mini-head">{category}</h3>}

      <h4>{title}</h4>
      <p>{description}</p>

      {read_time && <p>{read_time}</p>}
      {onEdit && onDelete && (
        <div className="guide-actions" onClick={(e) => e.stopPropagation()}>
          <button type="button" onClick={onEdit} disabled={deleting}>
            Edit
          </button>
          <button type="button" onClick={onDelete} disabled={deleting}>
            Delete
          </button>
        </div>
      )}
    </article>
  );
};

export default GuideCard;
