import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useRef } from "react";

const steps = [
  { num: "01", title: "Add your credit cards", desc: "Enter your card details and reward categories." },
  { num: "02", title: "Enter transaction details", desc: "Input spending amount and category." },
  { num: "03", title: "Get the best card recommendation", desc: "See which card maximizes your rewards." },
];

const features = [
  { title: "Smart recommendation engine", desc: "AI-powered card matching for every purchase" },
  { title: "Expense tracking", desc: "See where every rupee goes" },
  { title: "Reward calculation", desc: "Know your exact cashback before spending" },
  { title: "Budget monitoring", desc: "Stay within limits with real-time alerts" },
  { title: "Spending analytics", desc: "Visualize trends and optimize habits" },
];

const marqueeCards = [
  "HDFC Regalia", "Axis Ace", "SBI Cashback", "ICICI Coral", "Amex SmartEarn",
  "HDFC Millennia", "Axis Flipkart", "SBI Elite", "ICICI Amazon", "Amex Gold",
];

const staggerContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const fadeUpItem = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as const } },
};

const Landing = () => {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 100]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* Header */}
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50"
      >
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <span className="font-bold text-foreground text-lg">Rewardify</span>
          <div className="flex gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm">Login</Button>
            </Link>
            <Link to="/signup">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button size="sm">Get Started</Button>
              </motion.div>
            </Link>
          </div>
        </div>
      </motion.header>

      {/* Hero */}
      <section ref={heroRef} className="relative">
        {/* Grid background */}
        <div className="absolute inset-0 bg-grid opacity-40" />
        {/* Animated gradient orb */}
        <motion.div
          className="absolute top-20 right-20 w-96 h-96 rounded-full opacity-[0.07] pointer-events-none"
          style={{
            background: "radial-gradient(circle, hsl(218 100% 37%), transparent 70%)",
          }}
          animate={{ scale: [1, 1.2, 1], x: [0, 30, 0], y: [0, -20, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />

        <motion.div
          style={{ y: heroY, opacity: heroOpacity }}
          className="max-w-6xl mx-auto px-4 py-24 lg:py-40 relative"
        >
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="show"
          >
            <motion.p
              variants={fadeUpItem}
              className="text-sm font-mono text-primary tracking-widest uppercase mb-4"
            >
              Credit Card Reward Optimizer
            </motion.p>

            <motion.h1
              variants={fadeUpItem}
              className="text-5xl lg:text-7xl font-bold text-foreground leading-[1.1] max-w-3xl"
            >
              Maximize Your{" "}
              <span className="text-gradient">Rewards.</span>
              <br />
              <span className="text-shimmer">Spend Smarter.</span>
            </motion.h1>

            <motion.p
              variants={fadeUpItem}
              className="mt-8 text-lg lg:text-xl text-muted-foreground max-w-xl leading-relaxed"
            >
              Rewardify analyzes your transaction details and suggests the best credit card
              to earn maximum cashback or reward points.
            </motion.p>

            <motion.div variants={fadeUpItem} className="mt-10 flex gap-4">
              <Link to="/signup">
                <motion.div whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.95 }}>
                  <Button size="lg" className="text-base px-8 py-6 glow-pulse">Get Started</Button>
                </motion.div>
              </Link>
              <Link to="/login">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button variant="outline" size="lg" className="text-base px-8 py-6">Login</Button>
                </motion.div>
              </Link>
            </motion.div>
          </motion.div>

          {/* Floating stat badges */}
          <div className="hidden lg:block absolute right-8 top-1/2 -translate-y-1/2 space-y-4">
            {[
              { label: "Cards Analyzed", val: "5,000+" },
              { label: "Avg Savings", val: "₹2,400/mo" },
              { label: "Categories", val: "7" },
            ].map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + i * 0.15, duration: 0.5 }}
                className={`bg-card border border-border rounded-lg px-5 py-3 shadow-sm ${
                  i === 0 ? "float" : i === 1 ? "float-delay-1" : "float-delay-2"
                }`}
              >
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className="font-mono font-bold text-foreground text-lg">{s.val}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Marquee */}
      <div className="border-y border-border bg-card py-4 overflow-hidden">
        <div className="flex whitespace-nowrap" style={{ animation: "marquee 20s linear infinite" }}>
          {[...marqueeCards, ...marqueeCards].map((card, i) => (
            <span key={i} className="mx-6 text-sm text-muted-foreground font-mono">
              {card}
              <span className="mx-6 text-border">•</span>
            </span>
          ))}
        </div>
      </div>

      {/* How It Works */}
      <section className="bg-card">
        <div className="max-w-6xl mx-auto px-4 py-20 lg:py-32">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl lg:text-4xl font-bold text-foreground mb-16"
          >
            How It Works
          </motion.h2>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid md:grid-cols-3 gap-12"
          >
            {steps.map((step, i) => (
              <motion.div key={step.num} variants={fadeUpItem} className="relative group">
                {/* Connector line between steps */}
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute top-8 left-full w-full h-px bg-border" />
                )}
                <motion.span
                  className="inline-block font-mono text-4xl font-bold text-primary/20 mb-4"
                  whileHover={{ scale: 1.1, color: "hsl(218 100% 37%)" }}
                >
                  {step.num}
                </motion.span>
                <h3 className="text-xl font-semibold text-foreground mb-2">{step.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-border">
        <div className="max-w-6xl mx-auto px-4 py-20 lg:py-32">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl lg:text-4xl font-bold text-foreground mb-16"
          >
            Key Features
          </motion.h2>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {features.map((f) => (
              <motion.div
                key={f.title}
                variants={fadeUpItem}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="bg-card border border-border rounded-lg p-6 hover:border-primary/30 transition-colors cursor-default group"
              >
                <div className="w-2 h-2 rounded-full bg-primary mb-4 group-hover:scale-150 transition-transform" />
                <h3 className="font-semibold text-foreground mb-1">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Live demo preview */}
      <section className="border-t border-border bg-card">
        <div className="max-w-6xl mx-auto px-4 py-20 lg:py-32">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
              See It In Action
            </h2>
            <p className="text-muted-foreground max-w-lg mx-auto">
              Enter a category and amount — watch the system find your optimal card in real time.
            </p>
          </motion.div>

          {/* Mock recommendation demo */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="max-w-lg mx-auto"
          >
            <div className="bg-background border border-border rounded-xl p-6 shadow-lg relative overflow-hidden">
              <div className="flex gap-3 mb-4">
                <div className="bg-muted rounded-md px-3 py-2 text-sm flex-1">
                  <span className="text-xs text-muted-foreground block">Category</span>
                  <span className="font-medium text-foreground">Shopping</span>
                </div>
                <div className="bg-muted rounded-md px-3 py-2 text-sm flex-1">
                  <span className="text-xs text-muted-foreground block">Amount</span>
                  <span className="font-mono font-medium text-foreground">₹4,000</span>
                </div>
              </div>

              {/* Animated arrow */}
              <motion.div
                className="flex justify-center my-3"
                animate={{ y: [0, 4, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <div className="w-px h-8 bg-primary/40" />
              </motion.div>

              <motion.div
                className="border-2 border-primary rounded-lg p-4"
                animate={{ boxShadow: ["0 0 0 0 hsl(218 100% 37% / 0)", "0 0 20px 0 hsl(218 100% 37% / 0.15)", "0 0 0 0 hsl(218 100% 37% / 0)"] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <p className="text-xs uppercase tracking-widest text-primary font-semibold">Recommended</p>
                <p className="text-lg font-bold text-foreground mt-1">HDFC Millennia</p>
                <div className="flex gap-6 mt-2">
                  <span className="font-mono text-primary font-bold">₹200</span>
                  <span className="font-mono text-muted-foreground">5% cashback</span>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-border relative overflow-hidden">
        <motion.div
          className="absolute inset-0 opacity-[0.03]"
          style={{ background: "radial-gradient(ellipse at center, hsl(218 100% 37%), transparent 70%)" }}
          animate={{ scale: [1, 1.3, 1] }}
          transition={{ duration: 6, repeat: Infinity }}
        />
        <div className="max-w-6xl mx-auto px-4 py-20 lg:py-32 text-center relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
              Start optimizing your rewards today
            </h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-md mx-auto">
              Create a free account and take control of your credit card rewards.
            </p>
            <Link to="/signup">
              <motion.div
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                className="inline-block"
              >
                <Button size="lg" className="text-base px-10 py-6 glow-pulse">Create Account</Button>
              </motion.div>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          Rewardify © {new Date().getFullYear()} — Built for smarter spending.
        </motion.p>
      </footer>
    </div>
  );
};

export default Landing;
