function SectionCard({
  title,
  subtitle,
  action = null,
  className = '',
  children,
}) {
  return (
    <section className={`section-card ${className}`.trim()}>
      <div className="section-card__header">
        <div className="section-card__heading">
          <h3 className="section-card__title">{title}</h3>
          {subtitle && (
            <p className="section-card__subtitle">{subtitle}</p>
          )}
        </div>
        {action && <div className="section-card__action">{action}</div>}
      </div>
      <div className="section-card__body">{children}</div>
    </section>
  );
}

export default SectionCard;
