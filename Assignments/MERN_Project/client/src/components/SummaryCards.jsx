import {
  ArrowDownRight,
  ArrowUpRight,
  PiggyBank,
  Wallet,
} from "lucide-react";
import { formatCurrency } from "../utils/formatters";

export default function SummaryCards({ overview, currency = "INR" }) {
  const income = overview?.totalIncome ?? 0;
  const expense = overview?.totalExpense ?? 0;
  const balance = overview?.balance ?? 0;
  const savingsRate = overview?.savingsRate ?? 0;

  const cards = [
    {
      id: "income",
      label: "Total Income",
      value: formatCurrency(income, currency),
      meta: "This month",
      tone: "income",
      icon: ArrowUpRight,
    },
    {
      id: "expense",
      label: "Total Expenses",
      value: formatCurrency(expense, currency),
      meta: "This month",
      tone: "expense",
      icon: ArrowDownRight,
    },
    {
      id: "balance",
      label: "Net Balance",
      value: formatCurrency(balance, currency),
      meta: balance >= 0 ? "Surplus" : "Deficit",
      tone: balance >= 0 ? "income" : "expense",
      icon: Wallet,
    },
    {
      id: "savings",
      label: "Savings Rate",
      value: `${savingsRate}%`,
      meta: `${overview?.transactionCount ?? 0} transactions`,
      tone: savingsRate >= 20 ? "income" : "neutral",
      icon: PiggyBank,
    },
  ];

  return (
    <div className="card-grid" aria-label="Monthly financial summary">
      {cards.map((card) => {
        const CardIcon = card.icon;
        return (
          <article key={card.id} className="card stat-card">
            <div className="stat-card__top">
              <span className="stat-card__label">{card.label}</span>
              <span
                className={`stat-card__icon stat-card__icon--${card.tone}`}
                aria-hidden="true"
              >
                <CardIcon size={18} />
              </span>
            </div>
            <p className={`stat-card__value stat-card__value--${card.tone}`}>
              {card.value}
            </p>
            <p className="stat-card__meta">{card.meta}</p>
          </article>
        );
      })}
    </div>
  );
}
