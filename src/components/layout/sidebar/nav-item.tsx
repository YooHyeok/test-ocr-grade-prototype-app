import { NavLink } from "react-router";
import { cn } from "@/lib/utils";
import type { MenuItem } from "@/lib/menu";
import { useCounselWaiting } from "@/hooks/use-counsel-people";
import { useSidebarCompact } from "@/hooks/use-sidebar-compact";
import { navItemVariants } from "./nav-styles";

type Props = {
  item: MenuItem;
  /** 아코디언 그룹의 하위 항목 여부 */
  child?: boolean;
};

/**
 * 처리 안 한 상담 요청 건수 배지 (아이콘 오른쪽 위). 0건이면 숨긴다.
 * @returns {JSX.Element | null}
 */
function CounselBadge() {
  const { total } = useCounselWaiting();
  if (total === 0) return null;
  return (
    <b
      className="bg-sidebar-primary text-sidebar-primary-foreground absolute -top-1.5 -right-2 grid h-4 min-w-4 place-items-center rounded-full px-1 text-[9.5px] leading-none font-extrabold"
      data-testid="counsel-badge"
    >
      {total}
    </b>
  );
}

/**
 * 사이드바 메뉴 링크. 아이콘 전용 모드에서는 라벨 대신 툴팁으로 표시한다.
 * @param {Props} props
 * @returns {JSX.Element}
 */
export default function NavItem({ item, child = false }: Readonly<Props>) {
  const compact = useSidebarCompact();
  const Icon = item.icon;

  return (
    <NavLink
      to={item.to}
      end
      data-tooltip={item.label}
      aria-label={compact ? item.label : undefined}
      className={({ isActive }) =>
        cn(navItemVariants({ active: isActive, compact, child }))
      }
    >
      {Icon && (
        <span className="relative shrink-0">
          <Icon className="size-4" />
          {item.badge === "counsel" && <CounselBadge />}
        </span>
      )}
      {!compact && item.label}
    </NavLink>
  );
}
