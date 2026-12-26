import { useEffect } from 'react';

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · UniDesk` : 'UniDesk — University Complaint Management System';
  }, [title]);
}
