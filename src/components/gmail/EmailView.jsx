import { Icon } from './Icons';

const avatarFor = (e) => e.avatar || e.from.charAt(0).toUpperCase();

export default function EmailView({ email, onBack, onArchive, onDelete, onReply, onForward }) {
  return (
    <section className="view" id="emailView">
      <div className="email-toolbar">
        <button className="icon-btn" onClick={onBack} aria-label="Back">
          <Icon name="back" />
        </button>
        <button className="icon-btn" onClick={onArchive} aria-label="Archive">
          <Icon name="archive" />
        </button>
        <button className="icon-btn" onClick={onDelete} aria-label="Delete">
          <Icon name="trash" />
        </button>
      </div>

      <article className="email-content" id="emailContent">
        <h1>{email.subject}</h1>
        <div className="email-meta">
          <span className="email-avatar" style={{ background: email.avatarColor }}>
            {avatarFor(email)}
          </span>
          <div className="who">
            <div className="from-name">{email.from}</div>
            <div className="from-email">to {email.to}</div>
          </div>
          <div className="meta-actions">
            <span className="meta-time">{email.date}</span>
          </div>
        </div>

        <div className="email-actions">
          <button onClick={onReply}>
            <Icon name="reply" />
            Reply
          </button>
          <button onClick={onForward}>
            <Icon name="reply" />
            Forward
          </button>
        </div>

        {email.attachments ? (
          <div className="email-attachments">
            {email.attachments.map((a) => (
              <span className="attachment-chip" title={a.name} key={a.name}>
                <Icon name="attachment" />
                <span>{a.name}</span>
                <span className="attachment-size">{a.size}</span>
              </span>
            ))}
          </div>
        ) : null}

        <div className="email-body" dangerouslySetInnerHTML={{ __html: email.body }} />
      </article>
    </section>
  );
}
