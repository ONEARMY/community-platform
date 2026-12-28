const SEND_ERROR = "We couldn't send your report. Try again in a few minutes.";

const getTurnstileSiteKey = async () => {
  const response = await fetch('/api/reports');

  if (!response.ok) {
    throw new Error('Error loading the human check');
  }

  const { turnstileSiteKey } = await response.json();
  return turnstileSiteKey as string;
};

const send = async (report: FormData): Promise<string | null> => {
  try {
    const response = await fetch('/api/reports', { method: 'POST', body: report });

    if (response.ok) {
      return null;
    }

    const body = await response.json();
    return response.status < 500 && body.error ? body.error : SEND_ERROR;
  } catch {
    return SEND_ERROR;
  }
};

const sendAsAdmin = async (method: 'POST' | 'PUT', path: string, body: object) => {
  const response = await fetch(`/api/admin/reports/${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error('Error updating report');
  }
};

const setClosed = (id: number, isClosed: boolean) => sendAsAdmin('PUT', `${id}`, { isClosed });

const setAssignee = (id: number, assigneeId: number | null) =>
  sendAsAdmin('PUT', `${id}`, { assigneeId });

const addNote = (id: number, text: string) => sendAsAdmin('POST', `${id}/notes`, { text });

export const problemReportService = {
  addNote,
  getTurnstileSiteKey,
  send,
  setAssignee,
  setClosed,
};
