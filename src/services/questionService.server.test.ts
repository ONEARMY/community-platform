import { QuestionServiceServer } from 'src/services/questionService.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockClient: any = {
  rpc: vi.fn(),
};

describe('getAcceptedAnswersByUser', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns array of questions', async () => {
    const id = 20;
    const title = 'this is a test question?';
    const slug = 'this-is-a-test-question';
    const usefulCount = 1;

    const mockDBQuestion = {
      id: id,
      accepted_answer_id: 7,
      comment_count: 1,
      images: null,
      title: title,
      slug: slug,
      total_useful: usefulCount,
      total_views: 12,
    };

    const mockResponse = {
      error: null,
      data: [mockDBQuestion],
      count: null,
      status: 200,
      statusText: 'OK',
    };

    const expected = [
      {
        id: id,
        acceptedAnswerId: 7,
        commentCount: 1,
        images: null,
        title: title,
        slug: slug,
        usefulCount: usefulCount,
        totalViews: 12,
      },
    ];

    mockClient.rpc.mockResolvedValueOnce(mockResponse);

    const result = await new QuestionServiceServer(mockClient).getAcceptedAnswersByUser('testuser');

    expect(mockClient.rpc).toHaveBeenCalledWith('get_user_accepted_answers', {
      username_param: 'testuser',
    });
    expect(result).toEqual(expected);
  });

  it('returns empty array on error', async () => {
    const mockResponse = {
      error: new Error('RPC failed'),
      data: null,
    };

    mockClient.rpc.mockResolvedValueOnce(mockResponse);

    const result = await new QuestionServiceServer(mockClient).getAcceptedAnswersByUser('testuser');

    expect(result).toEqual([]);
  });

  it('returns empty array on empty response', async () => {
    const mockResponse = {
      error: null,
      data: [],
      count: null,
      status: 200,
      statusText: 'OK',
    };

    mockClient.rpc.mockResolvedValueOnce(mockResponse);

    const result = await new QuestionServiceServer(mockClient).getAcceptedAnswersByUser('testuser');

    expect(result).toEqual([]);
  });
});

describe('checkRateLimit', () => {
  const memberId = 5;
  const dayLimit = "You've posted a lot of questions today!";
  const monthLimit = "You've reached the monthly limit for new questions.";

  type QuestionRow = {
    created_by: number;
    created_at: string;
    published_at: string | null;
    deleted: boolean;
  };

  const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

  const published = (days: number, row: Partial<QuestionRow> = {}): QuestionRow => ({
    created_by: memberId,
    created_at: daysAgo(days),
    published_at: daysAgo(days),
    deleted: false,
    ...row,
  });

  const draft = () => published(0, { published_at: null });

  const checkRateLimit = (rows: QuestionRow[]) => {
    const query = (matching: QuestionRow[]) => ({
      eq: (column: keyof QuestionRow, value: unknown) =>
        query(matching.filter((row) => row[column] === value)),
      gt: async (column: 'created_at' | 'published_at', value: string) => ({
        count: matching.filter((row) => row[column] !== null && row[column] > value).length,
      }),
    });
    const client: any = { from: () => ({ select: () => query(rows) }) };

    return new QuestionServiceServer(client).checkRateLimit(memberId);
  };

  const expectBlocked = async (rows: QuestionRow[], message: string) => {
    const error = await checkRateLimit(rows).catch((e) => e);

    expect(error.status).toBe(429);
    expect(await error.getResponse().text()).toContain(message);
  };

  it('allows a second question in a day and blocks the third', async () => {
    await expect(checkRateLimit([published(0)])).resolves.toBeUndefined();
    await expectBlocked([published(0), published(0)], dayLimit);
  });

  it('gives a question published from a draft the same daily limit', async () => {
    await expect(checkRateLimit([published(0), draft()])).resolves.toBeUndefined();
    await expectBlocked([published(0), published(0), draft()], dayLimit);
  });

  it('allows a fifth question in a month and blocks the sixth', async () => {
    const fourThisMonth = [2, 5, 10, 20].map((days) => published(days));

    await expect(checkRateLimit([...fourThisMonth, draft()])).resolves.toBeUndefined();
    await expectBlocked([...fourThisMonth, published(25)], monthLimit);
  });

  it('ignores drafts that were never published', async () => {
    const drafts = Array.from({ length: 6 }, draft);

    await expect(checkRateLimit(drafts)).resolves.toBeUndefined();
  });

  it('counts an old draft from the day it was published', async () => {
    const oldDraftPublishedToday = published(0, { created_at: daysAgo(60) });

    await expectBlocked([oldDraftPublishedToday, oldDraftPublishedToday], dayLimit);
  });

  it('still counts deleted questions', async () => {
    const deleted = published(0, { deleted: true });

    await expectBlocked([deleted, deleted], dayLimit);
  });

  it("ignores other members' questions", async () => {
    const other = published(0, { created_by: 6 });

    await expect(checkRateLimit([other, other])).resolves.toBeUndefined();
  });
});
