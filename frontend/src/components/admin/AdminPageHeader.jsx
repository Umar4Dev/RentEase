export default function AdminPageHeader({ title, description, count }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold text-[#1f2328]">{title}</h1>
        {description && <p className="mt-1 text-sm text-[#6b6f65]">{description}</p>}
      </div>
      {count !== undefined && (
        <span className="rounded-full bg-[#e7eadf] px-2.5 py-1 text-xs font-medium text-[#414b32]">
          {count}
        </span>
      )}
    </div>
  );
}
