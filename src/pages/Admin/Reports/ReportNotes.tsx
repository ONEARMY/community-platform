import { type FormEvent, useState } from 'react';
import { MemberName } from 'src/pages/Admin/MemberName';
import { REPORT_NOTE_MAX_LENGTH } from 'src/services/problemReports';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeZone: 'UTC',
});

export interface ReportNote {
  id: number;
  createdAt: string;
  text: string;
  author: { username: string | null; display_name: string | null } | null;
}

interface IProps {
  notes: ReportNote[];
  onAdd: (text: string) => Promise<boolean>;
}

export function ReportNotes({ notes, onAdd }: IProps) {
  const [text, setText] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    const isAdded = await onAdd(text.trim());
    setIsSaving(false);

    if (isAdded) {
      setText('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <Label htmlFor="report-note">Private notes</Label>
      <p id="report-note-help" className="text-sm text-muted-foreground">
        Only admins can see these.
      </p>
      {notes.length > 0 && (
        <ul className="flex flex-col gap-2" aria-label="Private notes">
          {notes.map((note) => (
            <li key={note.id} className="rounded-unit bg-muted p-2 text-sm">
              <p className="whitespace-pre-wrap wrap-anywhere">{note.text}</p>
              <p className="text-muted-foreground">
                {note.author ? <MemberName member={note.author} /> : 'Deleted account'},{' '}
                {DATE_FORMAT.format(new Date(note.createdAt))}
              </p>
            </li>
          ))}
        </ul>
      )}
      <Textarea
        id="report-note"
        value={text}
        maxLength={REPORT_NOTE_MAX_LENGTH}
        aria-describedby="report-note-help"
        onChange={(event) => setText(event.target.value)}
      />
      <Button type="submit" variant="outline" className="w-fit" disabled={isSaving || !text.trim()}>
        Add note
      </Button>
    </form>
  );
}
