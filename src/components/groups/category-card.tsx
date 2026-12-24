import { memo, useCallback } from "react";
import { FolderTree } from "lucide-react";
import { CATEGORY_SEPARATOR } from "@/lib/groups";
import type { CategoryGroup } from "@/type";

type Props = {
  group: CategoryGroup;
  onManage: (group: CategoryGroup) => void;
};

/**
 * 시험 카테고리 그룹 카드 하나 (과목과 포함 단원, 카테고리 관리 버튼).
 * @param {Props} props
 * @returns {JSX.Element}
 */
function CategoryCard({ group, onManage }: Readonly<Props>) {
  const handleManage = useCallback(() => onManage(group), [onManage, group]);
  return (
    <article className="surface p-4.5" data-testid="category-card">
      <FolderTree className="text-primary mb-2 size-6" />
      <h3 className="mb-1 text-[15px] font-bold">{group.title}</h3>
      <p className="text-muted-foreground text-xs">
        {group.units.join(CATEGORY_SEPARATOR)}
      </p>
      <button
        type="button"
        onClick={handleManage}
        aria-label={`${group.title} 카테고리 관리`}
        className="text-primary mt-2.5 text-xs font-bold"
      >
        카테고리 관리
      </button>
    </article>
  );
}

export default memo(CategoryCard);
