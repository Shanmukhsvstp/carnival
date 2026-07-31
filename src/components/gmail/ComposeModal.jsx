import { Icon } from './Icons';

export default function ComposeModal({
  open,
  onClose,
  onSend,
  to,
  subject,
  body,
  onToChange,
  onSubjectChange,
  onBodyChange,
}) {
  return (
    <div className={'compose-overlay' + (open ? '' : ' hidden')} id="composeOverlay">
      <div className="compose-window" id="composeWindow">
        <div className="compose-header">
          <span>New Message</span>
          <button className="icon-btn compose-close" onClick={onClose} aria-label="Close">
            <Icon name="close" />
          </button>
        </div>
        <div className="compose-body">
          <div className="compose-field">
            <label>To</label>
            <input
              type="text"
              value={to}
              onChange={(e) => onToChange(e.target.value)}
              placeholder="Recipients"
            />
          </div>
          <div className="compose-field">
            <label></label>
            <input
              type="text"
              value={subject}
              onChange={(e) => onSubjectChange(e.target.value)}
              placeholder="Subject"
            />
          </div>
          <textarea
            id="composeBody"
            value={body}
            onChange={(e) => onBodyChange(e.target.value)}
            placeholder="Write something..."
          ></textarea>
        </div>
        <div className="compose-footer">
          <button className="send-btn" onClick={onSend}>
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
