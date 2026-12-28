/** Montants en centimes. Les parts sont des pourcentages entiers (total 100). */
export function multiBoost(budget: number, shares: Record<string, number>, feePercent: number) {
  const entries = Object.entries(shares);
  if (!Number.isInteger(budget) || budget <= 0) throw new Error("Budget invalide");
  if (feePercent < 0 || entries.some(([, p]) => !Number.isInteger(p) || p < 0)) throw new Error("Valeur invalide");
  if (entries.reduce((a, [, p]) => a + p, 0) !== 100) throw new Error("La répartition doit totaliser 100 %");
  const channels = entries.map(([name, p]) => ({ name, amount: Math.floor((budget * p) / 100) }));
  channels[0].amount += budget - channels.reduce((a, c) => a + c.amount, 0);
  const fee = Math.round((budget * feePercent) / 100);
  return { channels, budget, fee, total: budget + fee };
}
