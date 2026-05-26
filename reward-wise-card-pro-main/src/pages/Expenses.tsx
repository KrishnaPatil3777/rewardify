import { useState, useMemo } from "react";
import { useAuth } from "@/lib/useAuth";
import { getTransactions } from "@/lib/store";
import { CATEGORIES } from "@/lib/types";
import { AppLayout } from "@/components/AppLayout";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion } from "framer-motion";

const Expenses = () => {
  const { user } = useAuth();
  const transactions = useMemo(() => getTransactions(user?.id || ""), [user?.id]);
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterMonth, setFilterMonth] = useState("all");
  const [search, setSearch] = useState("");

  const months = useMemo(() => {
    const set = new Set<string>();
    transactions.forEach((t) => {
      const d = new Date(t.date);
      set.add(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
    });
    return Array.from(set).sort().reverse();
  }, [transactions]);

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      if (filterCategory !== "all" && t.category !== filterCategory) return false;
      if (filterMonth !== "all") {
        const d = new Date(t.date);
        const m = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        if (m !== filterMonth) return false;
      }
      if (search && !t.merchant.toLowerCase().includes(search.toLowerCase()) && !t.category.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, filterCategory, filterMonth, search]);

  const totalSpending = filtered.reduce((s, t) => s + t.amount, 0);
  const totalRewards = filtered.reduce((s, t) => s + t.rewardEarned, 0);

  return (
    <AppLayout>
      <div className="max-w-5xl">
        <motion.h1 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="text-2xl font-bold text-foreground mb-6">
          Expense Tracker
        </motion.h1>

        {/* Filters */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="flex flex-wrap gap-3 mb-6">
          <Input placeholder="Search merchant or category..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-60" />
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterMonth} onValueChange={setFilterMonth}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Months</SelectItem>
              {months.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
            </SelectContent>
          </Select>
        </motion.div>

        {/* Summary */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="flex gap-6 mb-6">
          <motion.div whileHover={{ y: -2 }} className="bg-card border border-border rounded-lg px-4 py-3">
            <p className="text-xs text-muted-foreground">Total Spending</p>
            <p className="font-mono font-semibold text-foreground">₹{totalSpending.toLocaleString()}</p>
          </motion.div>
          <motion.div whileHover={{ y: -2 }} className="bg-card border border-border rounded-lg px-4 py-3">
            <p className="text-xs text-muted-foreground">Total Rewards</p>
            <p className="font-mono font-semibold text-primary">₹{totalRewards.toFixed(2)}</p>
          </motion.div>
        </motion.div>

        {/* Table */}
        {filtered.length === 0 ? (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-muted-foreground">No transactions found.</motion.p>
        ) : (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-card border border-border rounded-lg overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="px-4 py-3 text-xs text-muted-foreground uppercase tracking-wide font-medium">Date</th>
                  <th className="px-4 py-3 text-xs text-muted-foreground uppercase tracking-wide font-medium">Merchant</th>
                  <th className="px-4 py-3 text-xs text-muted-foreground uppercase tracking-wide font-medium">Category</th>
                  <th className="px-4 py-3 text-xs text-muted-foreground uppercase tracking-wide font-medium text-right">Amount</th>
                  <th className="px-4 py-3 text-xs text-muted-foreground uppercase tracking-wide font-medium">Card</th>
                  <th className="px-4 py-3 text-xs text-muted-foreground uppercase tracking-wide font-medium text-right">Reward</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((t, i) => (
                  <motion.tr
                    key={t.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.35 + i * 0.03 }}
                    className="border-b border-border last:border-0 hover:bg-accent/50 transition-colors"
                  >
                    <td className="px-4 py-3 font-mono text-xs text-foreground">{t.date}</td>
                    <td className="px-4 py-3 text-foreground">{t.merchant || "—"}</td>
                    <td className="px-4 py-3 text-foreground">{t.category}</td>
                    <td className="px-4 py-3 font-mono text-right text-foreground">₹{t.amount.toLocaleString()}</td>
                    <td className="px-4 py-3 text-foreground">{t.cardUsed}</td>
                    <td className="px-4 py-3 font-mono text-right text-primary">₹{t.rewardEarned.toFixed(2)}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
};

export default Expenses;
