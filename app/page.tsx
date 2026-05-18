import { listExpenses, sumExpenses } from "@/lib/db/queries";
import AddExpenseForm from "@/app/_components/add-expense-form";
import TotalSpent from "@/app/_components/total-spent";
import ExpenseTable from "@/app/_components/expense-table";

// This page fetches live data from Postgres on every request.
// Opt out of static generation so Next.js does not attempt to prerender
// during `next build` when no database is available.
export const dynamic = "force-dynamic";

export default async function Home() {
  const [rows, total] = await Promise.all([listExpenses(), sumExpenses()]);

  return (
    <main className="py-12">
      <div className="max-w-3xl mx-auto p-8 space-y-6">
        <h1 className="text-3xl font-semibold tracking-tight">Expense Tracker</h1>

        <div className="rounded-xl border bg-card p-6 shadow-sm space-y-4">
          <h2 className="text-xl font-medium">Add Expense</h2>
          <AddExpenseForm />
        </div>

        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <TotalSpent total={total} />
        </div>

        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h2 className="text-xl font-medium mb-4">Expenses</h2>
          <ExpenseTable expenses={rows} />
        </div>
      </div>
    </main>
  );
}
