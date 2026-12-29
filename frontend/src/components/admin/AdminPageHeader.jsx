export default function AdminPageHeader({ title, description, count }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold text-ink">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {count !== undefined && (
        <span className="rounded-full bg-sage px-2.5 py-1 text-xs font-medium text-primary">
          {count}
        </span>
      )}
    </div>
  );
}
