export const SHARE_METHODS = ['share_sheet', 'copy_message', 'copy_link'] as const;

export type ShareMethod = (typeof SHARE_METHODS)[number];

const recordShare = async (method: ShareMethod) => {
  try {
    const response = await fetch('/api/share', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ method }),
    });
    return response.ok;
  } catch {
    return false;
  }
};

export const shareService = { recordShare };
