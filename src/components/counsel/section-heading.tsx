import { memo } from "react";

type Props = {
  title: string;
  /** 제목 옆 작은 안내 */
  hint?: string;
};

/**
 * 왼쪽 녹색 선이 있는 작은 구역 제목 (채점 모달·학생 상세의 구역 제목과 같은 모양)
 * @param {Props} props
 * @returns {JSX.Element}
 */
function SectionHeading({ title, hint }: Readonly<Props>) {
  return (
    <h4 className="border-primary mb-2.75 border-l-[3px] pl-2.25 text-[12.5px] leading-[1.1] font-bold text-[#404a45]">
      {title}
      {hint && (
        <small className="text-muted-foreground ml-1.5 font-medium">
          {hint}
        </small>
      )}
    </h4>
  );
}

export default memo(SectionHeading);
