function Skeleton() {
  return (
    <div className="skeleton-row">
      <div className="skeleton-img skeleton-anim" />
      <div className="skeleton-info">
        <div className="skeleton-line skeleton-anim" style={{ width: "60%" }} />
        <div className="skeleton-line skeleton-anim" style={{ width: "40%" }} />
        <div className="skeleton-line skeleton-anim" style={{ width: "30%" }} />
      </div>
      <div className="skeleton-info">
        <div className="skeleton-line skeleton-anim" style={{ width: "50%" }} />
        <div className="skeleton-line skeleton-anim" style={{ width: "40%" }} />
        <div className="skeleton-btn skeleton-anim" />
      </div>
    </div>
  );
}

export default Skeleton;