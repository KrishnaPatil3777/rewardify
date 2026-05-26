import { CreditCard, Recommendation } from "./types";

export const recommendCard = (
  cards: CreditCard[],
  category: string,
  amount: number
): Recommendation | null => {
  if (cards.length === 0) return null;

  // Filter cards matching the category, or use all if none match
  const matching = cards.filter(
    (c) => c.rewardCategory.toLowerCase() === category.toLowerCase()
  );
  const pool = matching.length > 0 ? matching : cards;

  let best: Recommendation | null = null;

  for (const card of pool) {
    let rewardValue = amount * (card.cashbackPercent / 100);
    if (card.maxRewardLimit && rewardValue > card.maxRewardLimit) {
      rewardValue = card.maxRewardLimit;
    }

    if (!best || rewardValue > best.rewardValue) {
      best = {
        card,
        rewardValue: Math.round(rewardValue * 100) / 100,
        reason:
          matching.length > 0
            ? `Highest cashback for ${category} category at ${card.cashbackPercent}%.`
            : `Best available card with ${card.cashbackPercent}% cashback.`,
      };
    }
  }

  return best;
};
