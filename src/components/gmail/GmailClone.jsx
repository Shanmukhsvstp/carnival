'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EMAILS } from '@/data/emails';
import TopBar from './TopBar';
import Sidebar from './Sidebar';
import EmailList from './EmailList';
import EmailView from './EmailView';
import ComposeModal from './ComposeModal';
import Toast from './Toast';

const cloneEmails = () =>
  EMAILS.map((e) => ({
    ...e,
    labels: [...(e.labels || [])],
    attachments: e.attachments ? e.attachments.map((a) => ({ ...a })) : null,
  }));

const findFirstVisible = (list) =>
  list.find(
    (e) => !e.sent && !e.spam && !e.draft && !e.trashed && (e.category || 'Primary') === 'Primary'
  );

const stripHtml = (html) => {
  if (typeof document === 'undefined') return '';
  const div = document.createElement('div');
  div.innerHTML = html;
  return div.textContent || '';
};

export default function GmailClone() {
  const [emails, setEmails] = useState(() => {
    const initial = cloneEmails();
    const first = findFirstVisible(initial);
    return first ? initial.map((e) => (e.id === first.id ? { ...e, read: true } : e)) : initial;
  });
  const [currentView, setCurrentView] = useState('inbox');
  const [currentCategory, setCurrentCategory] = useState('Primary');
  const [currentLabel, setCurrentLabel] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [currentEmailId, setCurrentEmailId] = useState(() => {
    const first = findFirstVisible(EMAILS);
    return first ? first.id : null;
  });
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [composeOpen, setComposeOpen] = useState(false);
  const [composeTo, setComposeTo] = useState('');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const toastTimer = useRef(null);
  const idCounter = useRef(emails.length + 1);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(''), 3000);
  }, []);

  const isVisibleInView = useCallback(
    (e) => {
      switch (currentView) {
        case 'inbox':
          return !e.sent && !e.spam && !e.draft && !e.trashed;
        case 'starred':
          return e.starred && !e.sent;
        case 'snoozed':
          return !!e.snoozed;
        case 'sent':
          return !!e.sent;
        case 'drafts':
          return !!e.draft;
        case 'important':
          return !!e.important;
        case 'trash':
          return !!e.trashed;
        case 'spam':
          return !!e.spam;
        default:
          if (currentView.startsWith('label:')) {
            return e.labels && e.labels.includes(currentLabel);
          }
          return false;
      }
    },
    [currentView, currentLabel]
  );

  const visibleEmails = useMemo(() => {
    let list = emails.filter(isVisibleInView);
    if (currentView === 'inbox') {
      list = list.filter((e) => (e.category || 'Primary') === currentCategory);
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter((e) =>
        [e.from, e.fromEmail, e.to, e.subject, e.snippet, stripHtml(e.body)]
          .join(' ')
          .toLowerCase()
          .includes(q)
      );
    }
    return [...list].sort((a, b) => b.id - a.id);
  }, [emails, currentView, currentCategory, searchQuery, isVisibleInView]);

  const unreadCount = useMemo(
    () =>
      emails.filter((e) => !e.sent && !e.spam && !e.draft && !e.trashed && !e.read).length,
    [emails]
  );

  const draftsCount = useMemo(() => emails.filter((e) => e.draft).length, [emails]);

  const allSelected =
    visibleEmails.length > 0 && visibleEmails.every((e) => selectedIds.has(e.id));

  const currentEmail = emails.find((e) => e.id === currentEmailId);

  const setView = useCallback((view, label) => {
    setCurrentView(view);
    setCurrentLabel(view.startsWith('label:') ? view.slice('label:'.length) : label);
    setSelectedIds(new Set());
    setCurrentEmailId(null);
    if (view === 'inbox') setCurrentCategory('Primary');
  }, []);

  const openEmail = useCallback((id) => {
    setEmails((prev) => prev.map((e) => (e.id === id ? { ...e, read: true } : e)));
    setCurrentEmailId(id);
  }, []);

  const closeEmail = useCallback(() => setCurrentEmailId(null), []);

  const toggleSelect = useCallback((id, on) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  const toggleStar = useCallback((id) => {
    setEmails((prev) => prev.map((e) => (e.id === id ? { ...e, starred: !e.starred } : e)));
  }, []);

  const selectAll = useCallback(() => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allSelected) visibleEmails.forEach((e) => next.delete(e.id));
      else visibleEmails.forEach((e) => next.add(e.id));
      return next;
    });
  }, [allSelected, visibleEmails]);

  const deleteSelected = useCallback(() => {
    if (!selectedIds.size) {
      showToast('Select emails first.');
      return;
    }
    const count = selectedIds.size;
    setEmails((prev) => prev.map((e) => (selectedIds.has(e.id) ? { ...e, trashed: true } : e)));
    setSelectedIds(new Set());
    showToast(`Conversation moved to Trash.${count > 1 ? ` (${count})` : ''}`);
  }, [selectedIds, showToast]);

  const archiveCurrent = useCallback(() => {
    if (!currentEmailId) return;
    setEmails((prev) =>
      prev.map((e) => (e.id === currentEmailId ? { ...e, trashed: true } : e))
    );
    showToast('Conversation archived.');
    setCurrentEmailId(null);
  }, [currentEmailId, showToast]);

  const deleteCurrent = useCallback(() => {
    if (!currentEmailId) return;
    setEmails((prev) =>
      prev.map((e) => (e.id === currentEmailId ? { ...e, trashed: true } : e))
    );
    showToast('Conversation moved to Trash.');
    setCurrentEmailId(null);
  }, [currentEmailId, showToast]);

  const refreshMail = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      showToast('No new mail.');
    }, 700);
  }, [showToast]);

  const openCompose = useCallback((to = '', subject = '') => {
    setComposeTo(to);
    setComposeSubject(subject);
    setComposeBody('');
    setComposeOpen(true);
  }, []);

  const sendMail = useCallback(() => {
    const to = composeTo.trim();
    const subject = composeSubject.trim();
    const body = composeBody.trim();
    if (!to) {
      showToast('Please enter a recipient.');
      return;
    }
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    setEmails((prev) => [
      {
        id: idCounter.current++,
        from: 'Me',
        fromEmail: 'you@gmail.com',
        to,
        subject: subject || '(no subject)',
        date: timeStr,
        read: true,
        starred: false,
        labels: [],
        category: 'Primary',
        sent: true,
        avatar: 'Y',
        avatarColor: '#5f6368',
        snippet: body.slice(0, 120),
        body: `<div style="font-family:Arial,Helvetica,sans-serif;color:#202124;line-height:1.6;"><p>${body.replace(/\n/g, '<br/>')}</p></div>`,
      },
      ...prev,
    ]);
    setComposeOpen(false);
    showToast('Message sent.');
  }, [composeTo, composeSubject, composeBody, showToast]);

  useEffect(() => {
    const onKey = (ev) => {
      if (ev.key !== 'Escape') return;
      if (composeOpen) setComposeOpen(false);
      else if (currentEmailId) setCurrentEmailId(null);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [composeOpen, currentEmailId]);

  const handleSelectView = useCallback((view) => setView(view, null), [setView]);

  return (
    <>
      <TopBar
        onToggleSidebar={() => setSidebarCollapsed((v) => !v)}
        searchQuery={searchQuery}
        onSearchChange={(v) => setSearchQuery(v.trim())}
        onClearSearch={() => setSearchQuery('')}
      />

      <div className="layout">
        <Sidebar
          collapsed={sidebarCollapsed}
          moreOpen={moreOpen}
          currentView={currentView}
          onSelectView={handleSelectView}
          onToggleMore={() => setMoreOpen((v) => !v)}
          onCompose={() => openCompose()}
          inboxCount={unreadCount}
          draftsCount={draftsCount}
        />

        <main className="content" id="content">
          {currentEmail ? (
            <EmailView
              email={currentEmail}
              onBack={closeEmail}
              onArchive={archiveCurrent}
              onDelete={deleteCurrent}
              onReply={() => openCompose(currentEmail.fromEmail, `Re: ${currentEmail.subject}`)}
              onForward={() => openCompose('', `Fwd: ${currentEmail.subject}`)}
            />
          ) : (
            <EmailList
              emails={visibleEmails}
              currentView={currentView}
              currentCategory={currentCategory}
              onTabChange={setCurrentCategory}
              onOpenEmail={openEmail}
              onToggleStar={toggleStar}
              onToggleSelect={toggleSelect}
              onSelectAll={selectAll}
              allSelected={allSelected}
              onDeleteSelected={deleteSelected}
              onRefresh={refreshMail}
              refreshing={refreshing}
              searchQuery={searchQuery}
              selectedIds={selectedIds}
            />
          )}
        </main>
      </div>

      <ComposeModal
        open={composeOpen}
        onClose={() => setComposeOpen(false)}
        onSend={sendMail}
        to={composeTo}
        subject={composeSubject}
        body={composeBody}
        onToChange={setComposeTo}
        onSubjectChange={setComposeSubject}
        onBodyChange={setComposeBody}
      />

      <Toast message={toastMsg} />
    </>
  );
}
