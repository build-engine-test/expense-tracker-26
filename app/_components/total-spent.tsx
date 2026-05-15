import { formatUsd } from "@/lib/format";

interface TotalSpentProps {
  total: number;
}

export default function TotalSpent({ total }: TotalSpentProps) {
  return <p data-testid="total-spent">Total spent: {formatUsd(total)}</p>;
}
