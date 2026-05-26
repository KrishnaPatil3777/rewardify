import { useState, useMemo } from "react";
import { useAuth } from "@/lib/useAuth";
import { getBudgets, saveBudget, getTransactions } from "@/lib/store";
import { Budget as BudgetType, CATEGORIES } from "@/lib/types";
import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { motion } from "framer-motion";

const Budget = () => {
  const { user } = useAuth();
  const userId = user?.id || "";
  const [budgets, setBudgets] = useState(() => getBudgets(userId));
  const transactions = useMemo(() => getTransactions(userId), [userId]);
  const [category, setCategory] = useState("");
  const [limit, setLimit] = useState("");

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const spendingByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    transactions
      .filter((t) => { const d = new Date(t.date); return d.getMonth() === currentMonth && d.getFullYear() === currentYear; })
      .forEach((t) => { map[t.category] = (map[t.category] || 0) + t.amount; });
    return map;
  }, [transactions, currentMonth, currentYear]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!category || !limit) return;
    const existing = budgets.find((b) => b.category === category);
    saveBudget({ id: existing?.id || crypto.randomUUID(), userId, category, monthlyLimit: parseFloat(limit) });
    setBudgets(getBudgets(userId));
    setCategory(""); setLimit("");
  };

  return (
    <AppLayout>
      <div className="max-w-3xl">
        <motion.h1 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="text-2xl font-bold text-foreground mb-6">
          Budget Management
        </motion.h1>

        <motion.form
          onSubmit={handleAdd}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card border border-border rounded-lg p-5 mb-8 flex flex-wrap gap-4 items-end"
        >
          <div className="flex-1 min-w-[140px]">
            <Label>Category</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="flex-1 min-w-[140px]">
            <Label>Monthly Limit (₹)</Label>
            <Input type="number" value={limit} onChange={(e) => setLimit(e.target.value)} placeholder="e.g. 10000" />
          </div>
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Button type="submit">Set Budget</Button>
          </motion.div>
        </motion.form>

        {budgets.length === 0 ? (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-muted-foreground">
            No budgets set. Add a spending limit above.
          </motion.p>
        ) : (
          <div className="space-y-4">
            {budgets.map((b, i) => {
              const spent = spendingByCategory[b.category] || 0;
              const pct = b.monthlyLimit > 0 ? Math.min((spent / b.monthlyLimit) * 100, 100) : 0;
              const isWarning = pct >= 90;
              const isOver = pct >= 100;

              return (
                <motion.div
                  key={b.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.06 }}
                  whileHover={{ y: -2 }}
                  className={`bg-card border rounded-lg p-5 transition-colors ${
                    isOver ? "border-destructive/40" : isWarning ? "border-warning/40" : "border-border"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-foreground">{b.category}</h3>
                    <span className="font-mono text-sm text-foreground">₹{spent.toLocaleString()} / ₹{b.monthlyLimit.toLocaleString()}</span>
                  </div>
                  <Progress value={pct} className={`h-2 ${isOver ? "[&>div]:bg-destructive" : isWarning ? "[&>div]:bg-warning" : ""}`} />
                  {isWarning && !isOver && (
                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 text-xs text-warning font-medium">
                      Warning: You have used {Math.round(pct)}% of your {b.category.toLowerCase()} budget.
                    </motion.p>
                  )}
                  {isOver && (
                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 text-xs text-destructive font-medium">
                      Budget exceeded for {b.category.toLowerCase()}.
                    </motion.p>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default Budget;
