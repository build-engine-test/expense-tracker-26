import type { Expense } from "@/lib/db/schema";
import { removeExpense } from "@/app/_actions/expenses";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function formatUsd(amount: string): string {
  const num = parseFloat(amount);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

interface ExpenseTableProps {
  expenses: Expense[];
}

export default function ExpenseTable({ expenses }: ExpenseTableProps) {
  if (expenses.length === 0) {
    return (
      <p className="text-center text-muted-foreground py-8">
        No expenses yet.
      </p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="text-muted-foreground text-sm">Amount</TableHead>
          <TableHead className="text-muted-foreground text-sm">Category</TableHead>
          <TableHead className="text-muted-foreground text-sm">Note</TableHead>
          <TableHead className="text-muted-foreground text-sm">Created</TableHead>
          <TableHead className="text-muted-foreground text-sm">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {expenses.map((expense) => (
          <TableRow key={expense.id} className="hover:bg-muted/40">
            <TableCell className="font-mono tabular-nums">
              {formatUsd(expense.amount)}
            </TableCell>
            <TableCell>{expense.category}</TableCell>
            <TableCell>{expense.note ?? "—"}</TableCell>
            <TableCell>{expense.createdAt.toLocaleString()}</TableCell>
            <TableCell>
              <form action={async (fd) => { await removeExpense(fd); }}>
                <input type="hidden" name="id" value={String(expense.id)} />
                <Button type="submit" variant="destructive" size="sm">
                  Delete
                </Button>
              </form>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
