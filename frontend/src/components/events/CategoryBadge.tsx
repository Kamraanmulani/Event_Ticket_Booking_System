import type { Category } from '../../types/event';
import { CATEGORY_LABELS } from '../../utils/categories';

// Full class names, so Tailwind can find them.
const styles: Record<Category, string> = {
  concert: 'bg-concert/10 text-concert',
  conference: 'bg-conference/10 text-conference',
  sports: 'bg-sports/10 text-sports',
  theatre: 'bg-theatre/10 text-theatre',
};

export function CategoryBadge({ category }: { category: Category }) {
  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-sm font-semibold ${styles[category]}`}
    >
      {CATEGORY_LABELS[category]}
    </span>
  );
}
