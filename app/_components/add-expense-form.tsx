"use client";

import { useActionState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { addExpense } from "@/app/_actions/expenses";
import type { ActionResult } from "@/app/_actions/expenses";

const initialState: ActionResult | null = null;

async function addExpenseAction(
  _prevState: ActionResult | null,
  formData: FormData,
): Promise<ActionResult | null> {
  return addExpense(formData);
}

export default function AddExpenseForm() {
  const [state, formAction, isPending] = useActionState(addExpenseAction, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.ok === true) {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      <div className="space-y-1">
        <label htmlFor="amount" className="text-sm font-medium text-muted-foreground">
          Amount
        </label>
        <Input
          id="amount"
          name="amount"
          type="number"
          step="0.01"
          min="0.01"
          required
          placeholder="0.00"
          disabled={isPending}
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="category" className="text-sm font-medium text-muted-foreground">
          Category
        </label>
        <Input
          id="category"
          name="category"
          type="text"
          required
          maxLength={100}
          placeholder="e.g. Food, Transport"
          disabled={isPending}
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="note" className="text-sm font-medium text-muted-foreground">
          Note
        </label>
        <Input
          id="note"
          name="note"
          type="text"
          maxLength={500}
          placeholder="Optional note"
          disabled={isPending}
        />
      </div>

      {state !== null && !state.ok && (
        <p className="text-sm text-rose-600" role="alert">
          {state.error}
        </p>
      )}

      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? "Adding..." : "Add Expense"}
      </Button>
    </form>
  );
}
