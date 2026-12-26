function StatCard({ label, value, detail, icon: Icon, accent = 'primary' }) {
  return (
    <article className={`stat-card stat-card--${accent}`}>
      <div className="stat-card__top">
        <span className="stat-card__label">{label}</span>
        {Icon && (
          <div className="stat-card__icon" aria-hidden="true">
            <Icon size={18} strokeWidth={2} />
          </div>
        )}
      </div>
      <div className="stat-card__value tabular-nums">{value}</div>
      {detail && <p className="stat-card__detail">{detail}</p>}
    </article>
  );
}

export default StatCard;
