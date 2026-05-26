import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/useAuth";
import { getCards, getTransactions, getBudgets } from "@/lib/store";
import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] as const } },
};

const Dashboard = () => {
  const { user } = useAuth();
  const userId = user?.id || "";

  const cards = useMemo(() => getCards(userId), [userId]);
  const transactions = useMemo(() => getTransactions(userId), [userId]);
  const budgets = useMemo(() => getBudgets(userId), [userId]);

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const monthlyTx = transactions.filter((t) => {
    const d = new Date(t.date);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });

  const totalSpending = monthlyTx.reduce((s, t) => s + t.amount, 0);
  const totalRewards = monthlyTx.reduce((s, t) => s + t.rewardEarned, 0);
  const totalBudget = budgets.reduce((s, b) => s + b.monthlyLimit, 0);
  const remaining = totalBudget > 0 ? totalBudget - totalSpending : 0;

  const stats = [
    { label: "Total Spending", value: `₹${totalSpending.toLocaleString()}`, highlight: false },
    { label: "Rewards Earned", value: `₹${totalRewards.toFixed(2)}`, highlight: true },
    { label: "Cards Added", value: cards.length.toString(), highlight: false },
    { label: "Remaining Budget", value: totalBudget > 0 ? `₹${remaining.toLocaleString()}` : "Not set", highlight: false },
  ];

  return (
    <AppLayout>
      <div className="max-w-4xl">
        <motion.h1
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="text-2xl font-bold text-foreground mb-6"
        >
          Dashboard
        </motion.h1>

        {/* Stats */}
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
        >
          {stats.map((s) => (
            <motion.div
              key={s.label}
              variants={fadeUp}
              whileHover={{ y: -3, transition: { duration: 0.2 } }}
              className={`bg-card border rounded-lg p-4 transition-colors cursor-default ${
                s.highlight ? "border-primary/30 hover:border-primary/60" : "border-border hover:border-primary/20"
              }`}
            >
              <p className="text-xs text-muted-foreground uppercase tracking-wide">{s.label}</p>
              <p className={`mt-1 text-xl font-semibold font-mono ${s.highlight ? "text-primary" : "text-foreground"}`}>
                {s.value}
              </p>
            </motion.div>
          ))}
        </motion.div>

        {/* Quick actions */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex flex-wrap gap-3 mb-8"
        >
          <Link to="/cards">
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Button>Add Credit Card</Button>
            </motion.div>
          </Link>
          <Link to="/transactions">
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Button variant="outline">Add Transaction</Button>
            </motion.div>
          </Link>
          <Link to="/expenses">
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Button variant="outline">View Expenses</Button>
            </motion.div>
          </Link>
        </motion.div>

        {/* Recent transactions */}
        {monthlyTx.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <h2 className="text-lg font-semibold text-foreground mb-4">Recent Transactions</h2>
            <div className="bg-card border border-border rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left">
                    <th className="px-4 py-3 text-xs text-muted-foreground uppercase tracking-wide font-medium">Date</th>
                    <th className="px-4 py-3 text-xs text-muted-foreground uppercase tracking-wide font-medium">Category</th>
                    <th className="px-4 py-3 text-xs text-muted-foreground uppercase tracking-wide font-medium text-right">Amount</th>
                    <th className="px-4 py-3 text-xs text-muted-foreground uppercase tracking-wide font-medium text-right">Reward</th>
                  </tr>
                </thead>
                <tbody>
                  {monthlyTx.slice(-5).reverse().map((t, i) => (
                    <motion.tr
                      key={t.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.6 + i * 0.05 }}
                      className="border-b border-border last:border-0"
                    >
                      <td className="px-4 py-3 font-mono text-xs text-foreground">{t.date}</td>
                      <td className="px-4 py-3 text-foreground">{t.category}</td>
                      <td className="px-4 py-3 font-mono text-right text-foreground">₹{t.amount.toLocaleString()}</td>
                      <td className="px-4 py-3 font-mono text-right text-primary">₹{t.rewardEarned.toFixed(2)}</td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {cards.length === 0 && transactions.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="bg-card border border-border rounded-lg p-8"
          >
            <p className="text-muted-foreground mb-4">No cards or transactions yet. Add your first credit card to get started.</p>
            <Link to="/cards"><Button>Add Your First Card</Button></Link>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
};

export default Dashboard;
