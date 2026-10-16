import Link from "next/link";

export type SeriesPartLink = {
  slug: string;
  title: string;
  part: number | null;
  current: boolean;
};

export type ArticleSeries = {
  title: string;
  part: number;
  total: number;
  parts: SeriesPartLink[];
};

export function SeriesNav({
  series,
  links = true,
}: {
  series: ArticleSeries;
  links?: boolean;
}) {
  return (
    <nav aria-label="Series" className="mt-10 border-t border-line pt-6">
      <p className="text-sm font-medium text-ink">
        {series.title}
        <span className="font-normal text-ink-muted">
          {" "}
          · Part {series.part} of {series.total}
        </span>
      </p>
      <ol className="mt-3 space-y-1.5">
        {series.parts.map((part) => (
          <li key={part.slug}>
            {part.current ? (
              <span className="text-sm text-ink">
                Part {part.part}. {part.title}
              </span>
            ) : links ? (
              <Link
                href={`/articles/${part.slug}`}
                className="text-sm text-ink-soft hover:text-ink hover:underline"
              >
                Part {part.part}. {part.title}
              </Link>
            ) : (
              <span className="text-sm text-ink-muted">
                Part {part.part}. {part.title}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
