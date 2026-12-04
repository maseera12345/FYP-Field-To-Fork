import Card from "../ui/Card";

export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <Card className="flex flex-col items-center py-14 text-center">
      {Icon && (
        <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-600">
          <Icon className="h-7 w-7" aria-hidden="true" />
        </span>
      )}
      <h3 className="text-lg font-bold text-brand-900">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-ink-soft">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </Card>
  );
}
