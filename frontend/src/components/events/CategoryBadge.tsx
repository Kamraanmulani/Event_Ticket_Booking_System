import type { Category } from '../../types/event';

// Full class names, so Tailwind can find them.
const styles: Record<Category, { label: string; className: string }> = {
  concert: { label: 'Concert', className: 'bg-concert/10 text-concert' },
  conference: { label: 'Conference', className: 'bg-conference/10 text-conference' },
  sports: { label: 'Sports', className: 'bg-sports/10 text-sports' },
  theatre: { label: 'Theatre', className: 'bg-theatre/10 text-theatre' },
};

export function CategoryBadge({ category }: { category: Category }) {
  const { label, className } = styles[category];

  return (
    <span className={`inline-block rounded-full px-3 py-1 text-sm font-semibold ${className}`}>
      {label}
    </span>
  );
}
