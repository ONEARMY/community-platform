const STATUS_BY_EVENT_TYPE: Record<string, string> = {
  'email.sent': 'sent',
  'email.delivery_delayed': 'delayed',
  'email.delivered': 'delivered',
  'email.opened': 'opened',
  'email.clicked': 'clicked',
  'email.complained': 'complained',
  'email.bounced': 'bounced',
  'email.failed': 'failed',
  'email.suppressed': 'failed',
};

type ResendTags = Record<string, string> | { name: string; value: string }[];

export type ResendEvent = {
  type: string;
  created_at: string;
  data: {
    email_id?: string;
    created_at?: string;
    tags?: ResendTags;
    bounce?: { type: string };
  };
};

export type EmailEventsDb = {
  rpc: (
    fn: 'record_email_event',
    args: Record<string, unknown>,
  ) => PromiseLike<{ error: unknown }>;
};

type VerifyWebhook = (options: {
  payload: string;
  headers: { id: string; timestamp: string; signature: string };
}) => unknown;

const parseTags = (tags: ResendTags = {}): Record<string, string | undefined> =>
  Array.isArray(tags) ? Object.fromEntries(tags.map(({ name, value }) => [name, value])) : tags;

const toId = (value: string | undefined) => (value ? Number(value) : null);

export async function handleResendEvent(
  event: ResendEvent,
  db: EmailEventsDb,
  supabaseProject: string,
): Promise<Response> {
  const status = STATUS_BY_EVENT_TYPE[event.type];
  const tags = parseTags(event.data.tags);

  const isFromThisProject = tags.supabase_project === supabaseProject;

  if (!status || !isFromThisProject || !tags.tenant || !tags.category) {
    return new Response('ignored', { status: 200 });
  }

  const isOpen = status === 'opened';

  const { error } = await db.rpc('record_email_event', {
    p_tenant_id: tags.tenant,
    p_resend_id: event.data.email_id,
    p_category: tags.category,
    p_profile_id: toId(tags.profile),
    p_source_type: tags.source_type ?? null,
    p_source_id: toId(tags.source_id),
    p_sent_at: event.data.created_at,
    p_status: status,
    p_status_at: event.created_at,
    p_open_count: isOpen ? 1 : 0,
    p_last_opened_at: isOpen ? event.created_at : null,
    p_bounce_type: event.data.bounce?.type ?? null,
    p_auth_id: tags.auth_user ?? null,
  });

  if (error) {
    console.error('Error recording email event:', error);
    return new Response('failed to record event', { status: 500 });
  }

  return new Response('recorded', { status: 200 });
}

export async function handleResendRequest(
  req: Request,
  verify: VerifyWebhook,
  db: EmailEventsDb,
  supabaseProject: string,
): Promise<Response> {
  if (req.method !== 'POST') {
    return new Response('not allowed', { status: 405 });
  }

  const payload = await req.text();
  let event: ResendEvent;

  try {
    event = verify({
      payload,
      headers: {
        id: req.headers.get('svix-id') ?? '',
        timestamp: req.headers.get('svix-timestamp') ?? '',
        signature: req.headers.get('svix-signature') ?? '',
      },
    }) as ResendEvent;
  } catch {
    return new Response('invalid signature', { status: 400 });
  }

  return handleResendEvent(event, db, supabaseProject);
}
