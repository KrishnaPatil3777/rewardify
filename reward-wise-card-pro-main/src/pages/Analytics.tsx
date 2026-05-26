import { useMemo } from "react";
import { useAuth } from "@/lib/useAuth";
import { getTransactions, getCards } from "@/lib/store";
import { AppLayout } from "@/components/AppLayout";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";
import { motion } from "framer-motion";

const Analytics = () => {
  const { user } = useAuth();
  const userId = user?.id || "";
  const transactions = useMemo(() => getTransactions(userId), [userId]);

  const categoryData = useMemo(() => {
    const map: Record<string, number> = {};
    transactions.forEach((t) => { map[t.category] = (map[t.category] || 0) + t.amount; });
    return Object.entries(map).map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount);
  }, [transactions]);

  const monthlyData = useMemo(() => {
    const map: Record<string, { spending: number; rewards: number }> = {};
    transactions.forEach((t) => {
      const d = new Date(t.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      if (!map[key]) map[key] = { spending: 0, rewards: 0 };
      map[key].spending += t.amount;
      map[key].rewards += t.rewardEarned;
    });
    return Object.entries(map).map(([month, data]) => ({ month, ...data })).sort((a, b) => a.month.localeCompare(b.month));
  }, [transactions]);

  const rewardsPerCard = useMemo(() => {
    const map: Record<string, number> = {};
    transactions.forEach((t) => { map[t.cardUsed] = (map[t.cardUsed] || 0) + t.rewardEarned; });
    return Object.entries(map).map(([card, rewards]) => ({ card, rewards: Math.round(rewards * 100) / 100 })).sort((a, b) => b.rewards - a.rewards);
  }, [transactions]);

  if (transactions.length === 0) {
    return (
      <AppLayout>
        <div className="max-w-4xl">
          <motion.h1 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="text-2xl font-bold text-foreground mb-6">Analytics</motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-muted-foreground">Add some transactions to see your analytics.</motion.p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-4xl">
        <motion.h1 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="text-2xl font-bold text-foreground mb-6">Analytics</motion.h1>

        {monthlyData.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-card border border-border rounded-lg p-5 mb-6">
            <h2 className="text-sm font-semibold text-foreground mb-4">Monthly Spending Trend</h2>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(0 0% 88%)" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fontFamily: "IBM Plex Mono" }} />
                <YAxis tick={{ fontSize: 12, fontFamily: "IBM Plex Mono" }} />
                <Tooltip />
                <Line type="monotone" dataKey="spending" stroke="hsl(218 100% 37%)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="rewards" stroke="hsl(36 100% 40%)" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {categoryData.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-card border border-border rounded-lg p-5 mb-6">
            <h2 className="text-sm font-semibold text-foreground mb-4">Spending by Category</h2>
            <ResponsiveContainer width="100%" height={categoryData.length * 45 + 20}>
              <BarChart data={categoryData} layout="vertical" margin={{ left: 80 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(0 0% 88%)" />
                <XAxis type="number" tick={{ fontSize: 12, fontFamily: "IBM Plex Mono" }} />
                <YAxis dataKey="category" type="category" tick={{ fontSize: 12 }} width={70} />
                <Tooltip />
                <Bar dataKey="amount" fill="hsl(218 100% 37%)" radius={[0, 4, 4, 0]} animationDuration={800} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {rewardsPerCard.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-card border border-border rounded-lg p-5">
            <h2 className="text-sm font-semibold text-foreground mb-4">Rewards Earned per Card</h2>
            <ResponsiveContainer width="100%" height={rewardsPerCard.length * 45 + 20}>
              <BarChart data={rewardsPerCard} layout="vertical" margin={{ left: 120 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(0 0% 88%)" />
                <XAxis type="number" tick={{ fontSize: 12, fontFamily: "IBM Plex Mono" }} />
                <YAxis dataKey="card" type="category" tick={{ fontSize: 12 }} width={110} />
                <Tooltip />
                <Bar dataKey="rewards" fill="hsl(36 100% 40%)" radius={[0, 4, 4, 0]} animationDuration={800} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
};

export default Analytics;
