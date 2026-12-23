type PageResponse<T> = {
  content: T[];
  totalPages?: number;
};

type PageLoader = (page: number, size: number) => Promise<{ data: unknown }>;

function readPage<T>(data: unknown): PageResponse<T> {
  if (Array.isArray(data)) return { content: data as T[], totalPages: 1 };
  if (data && typeof data === 'object' && 'content' in data) {
    const page = data as { content?: unknown; totalPages?: unknown };
    return {
      content: Array.isArray(page.content) ? page.content as T[] : [],
      totalPages: typeof page.totalPages === 'number' ? page.totalPages : 1,
    };
  }
  return { content: [], totalPages: 1 };
}

export async function fetchAllPages<T>(loadPage: PageLoader, pageSize = 100): Promise<T[]> {
  const firstPage = readPage<T>((await loadPage(0, pageSize)).data);
  const pages = Math.max(firstPage.totalPages ?? 1, 1);
  const content = [...firstPage.content];

  for (let start = 1; start < pages; start += 5) {
    const end = Math.min(start + 5, pages);
    const nextPages = await Promise.all(
      Array.from({ length: end - start }, (_, offset) => loadPage(start + offset, pageSize)),
    );
    nextPages.forEach((response) => content.push(...readPage<T>(response.data).content));
  }

  return content;
}
