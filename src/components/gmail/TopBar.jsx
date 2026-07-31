import { Icon } from './Icons';

export default function TopBar({ onToggleSidebar, searchQuery, onSearchChange, onClearSearch }) {
  return (
    <header className="topbar">
      <button className="icon-btn menu-btn" onClick={onToggleSidebar} aria-label="Menu">
        <Icon name="menu" />
      </button>
      <div className="brand">
        <span className="brand-icon">
          <Icon name="brand" />
        </span>
        <span className="brand-text">Gmail</span>
      </div>

      <div className="search-wrap">
        <span className="search-icon">
          <Icon name="search" />
        </span>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search mail"
          autoComplete="off"
        />
        {searchQuery ? (
          <button className="search-clear" onClick={onClearSearch} aria-label="Clear search">
            x
          </button>
        ) : null}
      </div>

      <div className="topbar-right">
        <button className="icon-btn" aria-label="Settings">
          <Icon name="settings" />
        </button>
        <button className="avatar-btn" aria-label="Account">
          <span>V</span>
        </button>
      </div>
    </header>
  );
}
