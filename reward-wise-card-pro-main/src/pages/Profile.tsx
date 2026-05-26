import { useState } from "react";
import { useAuth } from "@/lib/useAuth";
import { getCards, getBudgets } from "@/lib/store";
import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const Profile = () => {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const cards = getCards(user?.id || "");
  const budgets = getBudgets(user?.id || "");
  const [name, setName] = useState(user?.name || "");
  const [editing, setEditing] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [changingPw, setChangingPw] = useState(false);

  const handleSaveName = () => { updateProfile({ name }); setEditing(false); };
  const handleChangePassword = () => {
    if (newPassword.length < 6) return;
    updateProfile({ password: newPassword }); setNewPassword(""); setChangingPw(false);
  };

  const fields = [
    { label: "Email", value: user?.email, mono: true },
    { label: "Cards Added", value: cards.length, mono: true },
    { label: "Budget Categories", value: budgets.length, mono: true },
  ];

  return (
    <AppLayout>
      <div className="max-w-md">
        <motion.h1 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="text-2xl font-bold text-foreground mb-6">Profile</motion.h1>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card border border-border rounded-lg p-5 space-y-4"
        >
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Name</p>
            {editing ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-2 mt-1">
                <Input value={name} onChange={(e) => setName(e.target.value)} />
                <Button size="sm" onClick={handleSaveName}>Save</Button>
                <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
              </motion.div>
            ) : (
              <div className="flex items-center gap-2 mt-1">
                <span className="text-foreground font-medium">{user?.name}</span>
                <button onClick={() => setEditing(true)} className="text-xs text-primary hover:underline">Edit</button>
              </div>
            )}
          </div>

          {fields.map((f, i) => (
            <motion.div key={f.label} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.05 }}>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">{f.label}</p>
              <p className={`mt-1 text-foreground ${f.mono ? "font-mono text-sm" : ""}`}>{String(f.value)}</p>
            </motion.div>
          ))}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mt-6">
          {changingPw ? (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-card border border-border rounded-lg p-5 space-y-3">
              <Label>New Password</Label>
              <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Min 6 characters" />
              <div className="flex gap-2">
                <Button size="sm" onClick={handleChangePassword} disabled={newPassword.length < 6}>Update</Button>
                <Button size="sm" variant="ghost" onClick={() => setChangingPw(false)}>Cancel</Button>
              </div>
            </motion.div>
          ) : (
            <Button variant="outline" onClick={() => setChangingPw(true)}>Change Password</Button>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-6">
          <Button variant="ghost" onClick={() => { logout(); navigate("/"); }}>Logout</Button>
        </motion.div>
      </div>
    </AppLayout>
  );
};

export default Profile;
