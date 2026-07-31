import { Icon } from './Icons';
import { LABELS } from '@/data/emails';

const NAV_ITEMS = [
  { view: 'inbox', label: 'Inbox', icon: 'inbox' },
  { view: 'starred', label: 'Starred', icon: 'star' },
  { view: 'snoozed', label: 'Snoozed', icon: 'snoozed' },
  { view: 'sent', label: 'Sent', icon: 'sent' },
  { view: 'drafts', label: 'Drafts', icon: 'drafts' },
];

const MORE_ITEMS = [
  { view: 'important', label: 'Important', icon: 'important' },
  { view: 'trash', label: 'Trash', icon: 'trash' },
  { view: 'spam', label: 'Spam', icon: 'spam' },
];

export default function Sidebar({
  collapsed,
  moreOpen,
  currentView,
  onSelectView,
  onToggleMore,
  onCompose,
  inboxCount,
  draftsCount,
}) {
  return (
    <aside className={'sidebar' + (collapsed ? ' collapsed' : '')} id="sidebar">
      <button className="compose-btn" onClick={onCompose}>
        <Icon name="pencil" />
        <span>Compose</span>
      </button>

      <nav className="nav" id="nav">
        {NAV_ITEMS.map((item) => {
          const count =
            item.view === 'inbox' ? inboxCount : item.view === 'drafts' ? draftsCount : null;
          return (
            <button
              key={item.view}
              className={'nav-item' + (currentView === item.view ? ' active' : '')}
              data-view={item.view}
              onClick={() => onSelectView(item.view)}
            >
              <span className="nav-ico">
                <Icon name={item.icon} />
              </span>
              <span className="nav-label">{item.label}</span>
              {count ? <span className="nav-count">{count}</span> : null}
            </button>
          );
        })}

        <button className="nav-item" data-view="moreToggle" onClick={onToggleMore}>
          <span className="nav-ico">
            <Icon name="chevron" style={{ transform: moreOpen ? 'rotate(180deg)' : '' }} />
          </span>
          <span className="nav-label" id="moreToggleLabel">
            {moreOpen ? 'Less' : 'More'}
          </span>
        </button>

        {moreOpen
          ? MORE_ITEMS.map((item) => (
              <button
                key={item.view}
                className={'nav-item' + (currentView === item.view ? ' active' : '')}
                data-view={item.view}
                onClick={() => onSelectView(item.view)}
              >
                <span className="nav-ico">
                  <Icon name={item.icon} />
                </span>
                <span className="nav-label">{item.label}</span>
              </button>
            ))
          : null}

        <div className="nav-labels-title">Labels</div>
        <div id="labelsNav">
          {LABELS.map((l) => (
            <button
              key={l.name}
              className={'label-item' + (currentView === 'label:' + l.name ? ' active' : '')}
              data-label={l.name}
              onClick={() => onSelectView('label:' + l.name)}
            >
              <span className="label-dot" style={{ background: l.color }}></span>
              <span className="nav-label">{l.name}</span>
            </button>
          ))}
        </div>
      </nav>
    </aside>
  );
}
