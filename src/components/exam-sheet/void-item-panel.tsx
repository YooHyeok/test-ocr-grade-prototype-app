import { Button } from "@/components/ui/button";

type Props = {
  voided: boolean;
  onVoid: () => void;
};

/**
 * 출제한 시험지의 문항 채점 제외 안내·버튼 (주관식·객관식 문항 요약 공통)
 * @param {Props} props
 * @returns {JSX.Element}
 */
export default function VoidItemPanel({ voided, onVoid }: Readonly<Props>) {
  if (voided)
    return (
      <p
        data-testid="voided-note"
        className="bg-coral-soft text-coral-strong mt-3 rounded-lg px-3 py-2 text-[11px] leading-[1.5] font-bold"
      >
        채점 제외한 문항입니다. 모든 학생을 정답으로 처리합니다.
      </p>
    );
  return (
    <div className="mt-3 grid gap-1.5 rounded-lg border border-dashed border-[#e6cdc6] p-2.5">
      <Button
        size="sm"
        variant="outline"
        className="text-coral-strong"
        onClick={onVoid}
      >
        이 문항 채점 제외
      </Button>
      <p className="text-[11px] leading-[1.5] text-[#87938f]">
        잘못 출제된 문항만 제외하세요. 모두 정답으로 처리하고, 되돌릴 수
        없습니다.
      </p>
    </div>
  );
}
