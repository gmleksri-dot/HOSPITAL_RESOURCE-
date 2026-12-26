import { Inbox } from 'lucide-react';

function EmptyState({
  title = 'No records available',
  description = 'There are no items to display at the moment.',
  icon: Icon = Inbox,
}) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon" aria-hidden="true">
        <Icon size={20} strokeWidth={1.8} />
      </div>
      <h4 className="empty-state__title">{title}</h4>
      <p className="empty-state__description">{description}</p>
    </div>
  );
}

export default EmptyState;
