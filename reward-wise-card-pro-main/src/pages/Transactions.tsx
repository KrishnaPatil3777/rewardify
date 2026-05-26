import { useRef, useState, useEffect, useCallback } from "react";
import { useAuth } from "@/lib/useAuth";
import { getCards, saveTransaction } from "@/lib/store";
import { recommendCard } from "@/lib/recommend";
import { CATEGORIES, Recommendation, Transaction } from "@/lib/types";
import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion, AnimatePresence } from "framer-motion";

const Transactions = () => {
  const { user } = useAuth();
  const userId = user?.id || "";
  const cards = getCards(userId);

  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [merchant, setMerchant] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [result, setResult] = useState<Recommendation | null>(null);
  const [saved, setSaved] = useState(false);
  const [showLine, setShowLine] = useState(false);
  const [lineCoords, setLineCoords] = useState({ x1: 0, y1: 0, x2: 0, y2: 0 });

  const categoryRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const computeLine = useCallback(() => {
    if (!categoryRef.current || !cardRef.current || !containerRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();
    const catRect = categoryRef.current.getBoundingClientRect();
    const cardRect = cardRef.current.getBoundingClientRect();
    setLineCoords({
      x1: catRect.left + catRect.width / 2 - containerRect.left,
      y1: catRect.bottom - containerRect.top,
      x2: cardRect.left + 20 - containerRect.left,
      y2: cardRect.top - containerRect.top,
    });
  }, []);

  useEffect(() => {
    if (result && cardRef.current) {
      // Small delay to let the card animate in
      const timer = setTimeout(() => {
        computeLine();
        setShowLine(true);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [result, computeLine]);

  const handleFind = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    setShowLine(false);
    const rec = recommendCard(cards, category, parseFloat(amount));
    setResult(rec);
  };

  const handleSave = () => {
    if (!result) return;
    const tx: Transaction = {
      id: crypto.randomUUID(),
      userId,
      amount: parseFloat(amount),
      category,
      merchant,
      cardUsed: result.card.cardName,
      rewardEarned: result.rewardValue,
      date,
    };
    saveTransaction(tx);
    setSaved(true);
  };

  const handleReset = () => {
    setAmount(""); setCategory(""); setMerchant(""); setResult(null); setSaved(false);
    setShowLine(false);
    setDate(new Date().toISOString().split("T")[0]);
  };

  return (
    <AppLayout>
      <div className="max-w-2xl relative" ref={containerRef}>
        <motion.h1
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="text-2xl font-bold text-foreground mb-6"
        >
          New Transaction
        </motion.h1>

        {cards.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-card border border-border rounded-lg p-8"
          >
            <p className="text-muted-foreground">Add at least one credit card before entering transactions.</p>
          </motion.div>
        ) : (
          <>
            {/* SVG connector line */}
            {showLine && result && (
              <svg
                className="absolute top-0 left-0 w-full h-full pointer-events-none z-10"
                style={{ overflow: "visible" }}
              >
                <line
                  x1={lineCoords.x1}
                  y1={lineCoords.y1}
                  x2={lineCoords.x2}
                  y2={lineCoords.y2}
                  stroke="hsl(218 100% 37%)"
                  strokeWidth="2"
                  className="connector-line"
                  strokeLinecap="round"
                />
                {/* End dot */}
                <motion.circle
                  cx={lineCoords.x2}
                  cy={lineCoords.y2}
                  r="4"
                  fill="hsl(218 100% 37%)"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.7, duration: 0.3 }}
                />
                {/* Start dot */}
                <motion.circle
                  cx={lineCoords.x1}
                  cy={lineCoords.y1}
                  r="4"
                  fill="hsl(218 100% 37%)"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.1, duration: 0.3 }}
                />
              </svg>
            )}

            <motion.form
              onSubmit={handleFind}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className={`bg-card border border-border rounded-lg p-6 space-y-4 transition-all duration-500 ${
                result ? "opacity-50 scale-[0.98]" : ""
              }`}
            >
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label>Transaction Amount (₹)</Label>
                  <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} required placeholder="e.g. 5000" disabled={!!result} />
                </div>
                <div ref={categoryRef}>
                  <Label>Category</Label>
                  <Select value={category} onValueChange={setCategory} disabled={!!result}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label>Merchant (optional)</Label>
                  <Input value={merchant} onChange={(e) => setMerchant(e.target.value)} placeholder="e.g. Amazon" disabled={!!result} />
                </div>
                <div>
                  <Label>Date</Label>
                  <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required disabled={!!result} />
                </div>
              </div>
              {!result && (
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button type="submit" disabled={!amount || !category} className="glow-pulse">
                    Find Best Card
                  </Button>
                </motion.div>
              )}
            </motion.form>

            {/* Recommendation result */}
            <AnimatePresence>
              {result && (
                <motion.div
                  ref={cardRef}
                  initial={{ opacity: 0, y: 40, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.95 }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-8 bg-card border-2 rounded-lg p-6 card-illuminate relative overflow-hidden"
                >
                  {/* Animated background gradient */}
                  <motion.div
                    className="absolute inset-0 opacity-[0.03] pointer-events-none"
                    style={{
                      background: "radial-gradient(circle at 30% 50%, hsl(218 100% 37%), transparent 70%)",
                    }}
                    initial={{ scale: 0 }}
                    animate={{ scale: 2.5 }}
                    transition={{ duration: 1.2, ease: "easeOut" }}
                  />

                  <motion.p
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-xs uppercase tracking-widest text-primary font-semibold mb-3 relative"
                  >
                    Recommended Card
                  </motion.p>

                  <motion.h3
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="text-2xl font-bold text-foreground relative"
                  >
                    {result.card.cardName}
                  </motion.h3>

                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.35 }}
                    className="text-sm text-muted-foreground relative"
                  >
                    {result.card.bankName}
                  </motion.p>

                  <div className="mt-5 flex gap-8 relative">
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5, duration: 0.4 }}
                    >
                      <p className="text-xs text-muted-foreground mb-1">Expected Cashback</p>
                      <p className="text-3xl font-bold font-mono text-primary counter-roll">
                        ₹{result.rewardValue}
                      </p>
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.6, duration: 0.4 }}
                    >
                      <p className="text-xs text-muted-foreground mb-1">Cashback Rate</p>
                      <p className="text-3xl font-bold font-mono text-foreground counter-roll">
                        {result.card.cashbackPercent}%
                      </p>
                    </motion.div>
                  </div>

                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.75 }}
                    className="mt-5 text-sm text-muted-foreground relative"
                  >
                    {result.reason}
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.9 }}
                    className="mt-6 flex gap-3 relative"
                  >
                    {!saved ? (
                      <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                        <Button onClick={handleSave}>Save Transaction</Button>
                      </motion.div>
                    ) : (
                      <motion.p
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-sm text-primary font-medium flex items-center gap-2"
                      >
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: "spring", stiffness: 300 }}
                        >
                          ✓
                        </motion.span>
                        Transaction saved.
                      </motion.p>
                    )}
                    <Button variant="ghost" onClick={handleReset}>New Transaction</Button>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </div>
    </AppLayout>
  );
};

export default Transactions;
