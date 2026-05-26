import { useState, useMemo } from "react";
import { useAuth } from "@/lib/useAuth";
import { getCards, saveCard, deleteCard } from "@/lib/store";
import { CreditCard, CATEGORIES } from "@/lib/types";
import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Pencil, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] as const } },
};

const Cards = () => {
  const { user } = useAuth();
  const userId = user?.id || "";
  const [cards, setCards] = useState(() => getCards(userId));
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<CreditCard | null>(null);
  const [cardName, setCardName] = useState("");
  const [bankName, setBankName] = useState("");
  const [category, setCategory] = useState("");
  const [cashback, setCashback] = useState("");
  const [maxLimit, setMaxLimit] = useState("");

  const refresh = () => setCards(getCards(userId));
  const resetForm = () => {
    setCardName(""); setBankName(""); setCategory(""); setCashback(""); setMaxLimit("");
    setEditing(null); setShowForm(false);
  };
  const startEdit = (card: CreditCard) => {
    setEditing(card); setCardName(card.cardName); setBankName(card.bankName);
    setCategory(card.rewardCategory); setCashback(card.cashbackPercent.toString());
    setMaxLimit(card.maxRewardLimit?.toString() || ""); setShowForm(true);
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveCard({
      id: editing?.id || crypto.randomUUID(), userId, cardName, bankName,
      rewardCategory: category, cashbackPercent: parseFloat(cashback),
      maxRewardLimit: maxLimit ? parseFloat(maxLimit) : undefined,
    });
    refresh(); resetForm();
  };
  const handleDelete = (id: string) => { deleteCard(id); refresh(); };

  const form = (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
      <h2 className="text-lg font-semibold text-foreground mb-4">{editing ? "Edit Card" : "Add Card"}</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div><Label>Card Name</Label><Input value={cardName} onChange={(e) => setCardName(e.target.value)} required placeholder="e.g. HDFC Millennia" /></div>
        <div><Label>Bank Name</Label><Input value={bankName} onChange={(e) => setBankName(e.target.value)} required placeholder="e.g. HDFC" /></div>
        <div><Label>Reward Category</Label>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
            <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div><Label>Cashback %</Label><Input type="number" step="0.1" value={cashback} onChange={(e) => setCashback(e.target.value)} required placeholder="e.g. 5" /></div>
        <div><Label>Max Reward Limit (optional)</Label><Input type="number" value={maxLimit} onChange={(e) => setMaxLimit(e.target.value)} placeholder="e.g. 500" /></div>
        <div className="flex gap-2">
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Button type="submit">{editing ? "Update" : "Add Card"}</Button>
          </motion.div>
          <Button type="button" variant="ghost" onClick={resetForm}>Cancel</Button>
        </div>
      </form>
    </motion.div>
  );

  return (
    <AppLayout rightPanel={showForm ? form : undefined}>
      <div className="max-w-4xl">
        <div className="flex items-center justify-between mb-6">
          <motion.h1 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="text-2xl font-bold text-foreground">
            Credit Cards
          </motion.h1>
          {!showForm && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Button onClick={() => setShowForm(true)}>Add Card</Button>
            </motion.div>
          )}
        </div>

        {showForm && <div className="xl:hidden mb-6 bg-card border border-border rounded-lg p-4">{form}</div>}

        {cards.length === 0 ? (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-card border border-border rounded-lg p-8">
            <p className="text-muted-foreground mb-4">No credit cards added yet.</p>
            <Button onClick={() => setShowForm(true)}>Add Your First Card</Button>
          </motion.div>
        ) : (
          <motion.div variants={stagger} initial="hidden" animate="show" className="grid md:grid-cols-2 gap-4">
            <AnimatePresence>
              {cards.map((card) => (
                <motion.div
                  key={card.id}
                  variants={fadeUp}
                  layout
                  exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                  whileHover={{ y: -3, transition: { duration: 0.2 } }}
                  className="bg-card border border-border rounded-lg p-5 hover:border-primary/20 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-foreground">{card.cardName}</h3>
                      <p className="text-sm text-muted-foreground">{card.bankName}</p>
                    </div>
                    <div className="flex gap-1">
                      <motion.button whileHover={{ scale: 1.2 }} onClick={() => startEdit(card)} className="p-1.5 text-muted-foreground hover:text-foreground"><Pencil size={14} /></motion.button>
                      <motion.button whileHover={{ scale: 1.2 }} onClick={() => handleDelete(card.id)} className="p-1.5 text-muted-foreground hover:text-destructive"><Trash2 size={14} /></motion.button>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-4 text-sm">
                    <div><span className="text-muted-foreground">Category: </span><span className="text-foreground">{card.rewardCategory}</span></div>
                    <div><span className="text-muted-foreground">Cashback: </span><span className="font-mono text-primary">{card.cashbackPercent}%</span></div>
                  </div>
                  {card.maxRewardLimit && <p className="mt-1 text-xs text-muted-foreground">Max reward: <span className="font-mono">₹{card.maxRewardLimit}</span></p>}
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
};

export default Cards;
