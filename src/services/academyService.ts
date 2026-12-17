import type { JSONContent } from '@tiptap/core';

export interface AcademyFormData {
  title: string;
  content: JSONContent | null;
}

const update = async (form: AcademyFormData) => {
  const response = await fetch('/api/admin/academy', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(form),
  });

  if (!response.ok) {
    const errorData = await response
      .json()
      .catch(() => ({ error: 'Error saving Academy content' }));
    throw new Error(errorData.error || 'Error saving Academy content');
  }
};

export const academyService = { update };

