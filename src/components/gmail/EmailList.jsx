import { Icon } from './Icons';
import { LABELS } from '@/data/emails';

const TABS = [
  { category: 'Primary', icon: 'primary' },
  { category: 'Social', icon: 'social' },
  { category: 'Promotions', icon: 'promotions' },
];

const avatarFor = (e) => e.avatar || e.from.charAt(0).toUpperCase();

export default function EmailList({
  emails,
  currentView,
  currentCategory,
  onTabChange,
  onOpenEmail,
  onToggleStar,
  onToggleSelect,
  onSelectAll,
  allSelected,
  onDeleteSelected,
  onRefresh,
  refreshing,
  searchQuery,
  selectedIds,
}) {
  return (
    <section className="view" id="mailListView">
      <div className="tabs">
        {TABS.map((t) => (
          <button
            key={t.category}
            className={'tab' + (currentCategory === t.category ? ' active' : '')}
            data-category={t.category}
            onClick={() => onTabChange(t.category)}
          >
            <Icon name={t.icon} />
            {t.category}
          </button>
        ))}
      </div>

      <div className="toolbar">
        <button className="icon-btn" onClick={onSelectAll} aria-label="Select all">
          <Icon name={allSelected ? 'selectAll' : 'selectEmpty'} />
        </button>
        <button className="icon-btn" onClick={onRefresh} aria-label="Refresh">
          <Icon name="refresh" className={refreshing ? 'spin' : ''} />
        </button>
        <span className="toolbar-count">
          {emails.length ? `${selectedIds.size} of ${emails.length}` : ''}
        </span>
        <div className="spacer"></div>
        <button className="icon-btn" onClick={onDeleteSelected} aria-label="Delete">
          <Icon name="trash" />
        </button>
      </div>

      <div className="email-list" id="emailList">
        {emails.length === 0 ? (
          <div className="empty-state">
            <Icon name="envelope" />
            <p>{searchQuery ? 'No results found.' : 'No messages in this view.'}</p>
          </div>
        ) : (
          emails.map((e) => (
            <div
              key={e.id}
              className={
                'email-row' +
                (e.read ? '' : ' unread') +
                (selectedIds.has(e.id) ? ' selected' : '')
              }
              data-id={e.id}
              onClick={() => onOpenEmail(e.id)}
            >
              <span className="email-check">
                <input
                  type="checkbox"
                  checked={selectedIds.has(e.id)}
                  onChange={(ev) => onToggleSelect(e.id, ev.target.checked)}
                  onClick={(ev) => ev.stopPropagation()}
                />
              </span>
              <span
                className="email-star"
                onClick={(ev) => {
                  ev.stopPropagation();
                  onToggleStar(e.id);
                }}
              >
                <Icon name="star" className={e.starred ? 'filled' : ''} />
              </span>
              <span className="email-avatar" style={{ background: e.avatarColor }}>
                {avatarFor(e)}
              </span>
              <span className="email-from">{e.from}</span>
              <span className="email-subject-snippet">
                <b>{e.subject}</b>
                <span className="snippet"> — {e.snippet}</span>
              </span>
              <span className="email-attr">
                {e.attachments ? (
                  <span className="email-attach">
                    <Icon name="attachment" />
                  </span>
                ) : null}
                {(e.labels || []).map((l) => (
                  <span
                    key={l}
                    className="email-label-chip"
                    style={{
                      color: (LABELS.find((x) => x.name === l) || {}).color || '#5f6368',
                    }}
                  >
                    {l}
                  </span>
                ))}
                <span className="email-date">{e.date}</span>
              </span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
