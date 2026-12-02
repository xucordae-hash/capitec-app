import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Activity,
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Check,
  ChevronRight,
  Clock3,
  Coffee,
  CreditCard,
  Eye,
  EyeOff,
  FileText,
  Home,
  Landmark,
  LockKeyhole,
  LogOut,
  MoreHorizontal,
  PieChart,
  Plus,
  Send,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  UserRound,
  Wallet,
  X,
  Zap,
} from "lucide-react";

type PageKey = "Overview" | "Accounts" | "Payments" | "Cards" | "Insights";
type AccountId = "main" | "savings";
type ActionType = "payment" | "transfer" | "airtime";

type Transaction = {
  id: number;
  title: string;
  details: string;
  date: string;
  amount: number;
  direction: "in" | "out";
  icon: "coffee" | "shopping" | "transfer" | "payment" | "airtime" | "salary";
};

type ActionPayload = {
  action: ActionType;
  amount: number;
  recipient: string;
  source: AccountId;
  destination: AccountId;
};

const navItems: { label: PageKey; icon: typeof Home }[] = [
  { label: "Overview", icon: Home },
  { label: "Accounts", icon: Wallet },
  { label: "Payments", icon: ArrowLeftRight },
  { label: "Cards", icon: CreditCard },
  { label: "Insights", icon: PieChart },
];

const initialTransactions: Transaction[] = [
  {
    id: 1,
    title: "Daily Grind, Gardens",
    details: "Food and drink · Card ending 0491",
    date: "Today, 10:42",
    amount: 86.5,
    direction: "out",
    icon: "coffee",
  },
  {
    id: 2,
    title: "Woolworths Food",
    details: "Groceries · Card ending 0491",
    date: "Today, 08:16",
    amount: 642.79,
    direction: "out",
    icon: "shopping",
  },
  {
    id: 3,
    title: "Move from savings",
    details: "Transfer between accounts",
    date: "Yesterday, 16:54",
    amount: 1500,
    direction: "in",
    icon: "transfer",
  },
  {
    id: 4,
    title: "Salary · Acme Creative",
    details: "Salary payment",
    date: "18 Jun, 09:01",
    amount: 32400,
    direction: "in",
    icon: "salary",
  },
  {
    id: 5,
    title: "Cape Union Mart",
    details: "Shopping · Card ending 0491",
    date: "17 Jun, 12:04",
    amount: 899,
    direction: "out",
    icon: "shopping",
  },
];

const accountInfo: Record<AccountId, { name: string; description: string; number: string; shortNumber: string }> = {
  main: {
    name: "Global One account",
    description: "Everyday banking",
    number: "1001 2345 0491",
    shortNumber: "•••• 0491",
  },
  savings: {
    name: "Savings account",
    description: "Save for later",
    number: "1001 8842 0753",
    shortNumber: "•••• 0753",
  },
};

const transactionIcons = {
  coffee: Coffee,
  shopping: ShoppingBag,
  transfer: ArrowLeftRight,
  payment: ArrowUpRight,
  airtime: Smartphone,
  salary: ArrowDownLeft,
};

const transactionIconClasses: Record<Transaction["icon"], string> = {
  coffee: "transaction-icon-warm",
  shopping: "transaction-icon-blue",
  transfer: "transaction-icon-violet",
  payment: "transaction-icon-blue",
  airtime: "transaction-icon-green",
  salary: "transaction-icon-green",
};

const spendingCategories = [
  { label: "Groceries", amount: 3418.2, share: 42, color: "#0b74a5" },
  { label: "Transport", amount: 1180.5, share: 24, color: "#e85051" },
  { label: "Food and coffee", amount: 924, share: 18, color: "#1b9c9a" },
  { label: "Shopping and other", amount: 2330, share: 16, color: "#9eacc0" },
];

function formatMoney(value: number) {
  return `R ${Math.abs(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function BrandMark({ inverse = false }: { inverse?: boolean }) {
  return (
    <span className={`brand-mark${inverse ? " brand-mark-inverse" : ""}`} aria-hidden="true">
      <svg viewBox="0 0 36 36" fill="none">
        <path d="M8.2 5.8h9.5v10.7H6.5V7.5c0-.9.8-1.7 1.7-1.7Z" fill="#E74B4C" />
        <path d="M27.8 30.2h-9.5V19.5h11.2v9c0 .9-.8 1.7-1.7 1.7Z" fill="#1682A6" />
        <path d="M12.1 22.2a8.2 8.2 0 0 0 13.7-6.1" stroke={inverse ? "#fff" : "#174F70"} strokeWidth="4" strokeLinecap="round" />
      </svg>
    </span>
  );
}

function Brand({ inverse = false }: { inverse?: boolean }) {
  return (
    <div className={`brand${inverse ? " brand-inverse" : ""}`}>
      <BrandMark inverse={inverse} />
      <span className="brand-word">capitec</span>
    </div>
  );
}

function PageHeading({ page }: { page: PageKey }) {
  const copy: Record<PageKey, { eyebrow: string; title: string; description: string }> = {
    Overview: {
      eyebrow: "PERSONAL BANKING",
      title: "Good morning, Mahlatsi",
      description: "Your money, at a glance.",
    },
    Accounts: {
      eyebrow: "YOUR MONEY",
      title: "Accounts",
      description: "See your balances and account details in one place.",
    },
    Payments: {
      eyebrow: "MOVE MONEY",
      title: "Payments",
      description: "Pay someone, move money or top up in a few taps.",
    },
    Cards: {
      eyebrow: "CARD SETTINGS",
      title: "Cards",
      description: "Manage your card and keep control of how it is used.",
    },
    Insights: {
      eyebrow: "YOUR SPENDING",
      title: "Insights",
      description: "A simple view of where your money has been going.",
    },
  };
  const { eyebrow, title, description } = copy[page];

  return (
    <div className="page-heading">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p className="page-description">{description}</p>
    </div>
  );
}

function TransactionRow({ item, onClick }: { item: Transaction; onClick: () => void }) {
  const Icon = transactionIcons[item.icon];

  return (
    <button className="transaction-row" type="button" onClick={onClick}>
      <span className={`transaction-icon ${transactionIconClasses[item.icon]}`}>
        <Icon size={18} strokeWidth={1.85} />
      </span>
      <span className="transaction-copy">
        <span className="transaction-title">{item.title}</span>
        <span className="transaction-meta">{item.date}</span>
      </span>
      <span className={`transaction-amount ${item.direction === "in" ? "amount-in" : ""}`}>
        {item.direction === "in" ? "+" : "−"}
        {formatMoney(item.amount)}
      </span>
      <ChevronRight className="transaction-chevron" size={16} />
    </button>
  );
}

function TransactionPanel({
  transactions,
  filter,
  onFilter,
  onOpen,
  onViewAll,
  fullPage = false,
}: {
  transactions: Transaction[];
  filter: "all" | "in" | "out";
  onFilter: (filter: "all" | "in" | "out") => void;
  onOpen: (transaction: Transaction) => void;
  onViewAll?: () => void;
  fullPage?: boolean;
}) {
  const shownTransactions = fullPage ? transactions : transactions.slice(0, 5);

  return (
    <section className={`activity-panel${fullPage ? " activity-panel-full" : ""}`}>
      <div className="panel-heading">
        <div>
          <p className="eyebrow">ACCOUNT ACTIVITY</p>
          <h2>{fullPage ? "Transaction history" : "Recent activity"}</h2>
        </div>
        {!fullPage && onViewAll && (
          <button className="text-link" type="button" onClick={onViewAll}>
            View all <ArrowRight size={15} />
          </button>
        )}
      </div>

      <div className="activity-filters" role="group" aria-label="Filter transactions">
        {([
          ["all", "All"],
          ["out", "Money out"],
          ["in", "Money in"],
        ] as const).map(([value, label]) => (
          <button
            className={`activity-filter${filter === value ? " activity-filter-active" : ""}`}
            type="button"
            key={value}
            onClick={() => onFilter(value)}
            aria-pressed={filter === value}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="transaction-list">
        {shownTransactions.length > 0 ? (
          shownTransactions.map((item) => <TransactionRow key={item.id} item={item} onClick={() => onOpen(item)} />)
        ) : (
          <div className="empty-transactions">
            <Activity size={20} />
            <span>No transactions in this view.</span>
          </div>
        )}
      </div>
      <div className="activity-footnote">
        <ShieldCheck size={15} /> Demo activity only
      </div>
    </section>
  );
}

function QuickActions({ onAction, onCards }: { onAction: (action: ActionType) => void; onCards: () => void }) {
  const actions = [
    { label: "Pay someone", icon: Send, color: "action-blue", click: () => onAction("payment") },
    { label: "Transfer", icon: ArrowLeftRight, color: "action-red", click: () => onAction("transfer") },
    { label: "Buy airtime", icon: Smartphone, color: "action-green", click: () => onAction("airtime") },
    { label: "My cards", icon: CreditCard, color: "action-violet", click: onCards },
  ];

  return (
    <section className="quick-actions-section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">AT YOUR FINGERTIPS</p>
          <h2>Quick actions</h2>
        </div>
        <MoreHorizontal size={20} className="muted-more" aria-hidden="true" />
      </div>
      <div className="quick-actions-grid">
        {actions.map(({ label, icon: Icon, color, click }) => (
          <button className="quick-action" type="button" key={label} onClick={click}>
            <span className={`quick-action-icon ${color}`}>
              <Icon size={21} strokeWidth={1.8} />
            </span>
            <span>{label}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

function AccountOverviewRow({
  account,
  amount,
  showBalance,
  onClick,
}: {
  account: AccountId;
  amount: number;
  showBalance: boolean;
  onClick: () => void;
}) {
  const Icon = account === "main" ? Landmark : Wallet;
  const data = accountInfo[account];

  return (
    <button className="account-overview-row" type="button" onClick={onClick}>
      <span className={`account-mini-icon ${account === "main" ? "account-mini-blue" : "account-mini-red"}`}>
        <Icon size={19} strokeWidth={1.8} />
      </span>
      <span className="account-row-copy">
        <strong>{data.name}</strong>
        <span>{data.shortNumber}</span>
      </span>
      <strong className="account-row-balance">{showBalance ? formatMoney(amount) : "R ••••••"}</strong>
      <ChevronRight size={17} className="account-row-chevron" />
    </button>
  );
}

function AccountSelectRow({
  account,
  amount,
  showBalance,
  selected,
  onClick,
}: {
  account: AccountId;
  amount: number;
  showBalance: boolean;
  selected: boolean;
  onClick: () => void;
}) {
  const data = accountInfo[account];
  const Icon = account === "main" ? Landmark : Wallet;

  return (
    <button className={`account-select-row${selected ? " account-select-row-active" : ""}`} type="button" onClick={onClick}>
      <span className={`account-mini-icon ${account === "main" ? "account-mini-blue" : "account-mini-red"}`}>
        <Icon size={19} strokeWidth={1.8} />
      </span>
      <span className="account-row-copy">
        <strong>{data.name}</strong>
        <span>{data.description} · {data.shortNumber}</span>
      </span>
      <strong className="account-row-balance">{showBalance ? formatMoney(amount) : "R ••••••"}</strong>
      <ChevronRight size={17} className="account-row-chevron" />
    </button>
  );
}

function PaymentDialog({
  action,
  balances,
  onClose,
  onConfirm,
}: {
  action: ActionType;
  balances: Record<AccountId, number>;
  onClose: () => void;
  onConfirm: (payload: ActionPayload) => void;
}) {
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState(action === "airtime" ? "50" : "");
  const [source, setSource] = useState<AccountId>("main");
  const [error, setError] = useState("");
  const destination: AccountId = source === "main" ? "savings" : "main";

  const dialogCopy = {
    payment: { title: "Pay someone", subtitle: "Make a payment from your everyday account.", submit: "Continue to payment" },
    transfer: { title: "Transfer between accounts", subtitle: "Move money between your Capitec accounts.", submit: "Review transfer" },
    airtime: { title: "Buy airtime", subtitle: "Top up any South African mobile number.", submit: "Buy airtime" },
  }[action];

  function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("Enter an amount greater than zero.");
      return;
    }
    if (numericAmount > balances[source]) {
      setError("This amount is more than the available balance.");
      return;
    }
    if (action !== "transfer" && recipient.trim().length < 2) {
      setError(action === "airtime" ? "Enter a valid cellphone number." : "Enter a beneficiary name or account number.");
      return;
    }

    onConfirm({
      action,
      amount: numericAmount,
      recipient: recipient.trim(),
      source,
      destination,
    });
  }

  return (
    <div className="dialog-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="dialog-sheet" role="dialog" aria-modal="true" aria-labelledby="payment-dialog-title">
        <div className="dialog-header">
          <div>
            <p className="eyebrow">DEMO TRANSACTION</p>
            <h2 id="payment-dialog-title">{dialogCopy.title}</h2>
            <p>{dialogCopy.subtitle}</p>
          </div>
          <button className="icon-button dialog-close" type="button" onClick={onClose} aria-label="Close dialog">
            <X size={19} />
          </button>
        </div>

        <form onSubmit={submitForm} noValidate>
          {action === "transfer" ? (
            <div className="transfer-route">
              <label className="form-field">
                <span>From</span>
                <select value={source} onChange={(event) => setSource(event.target.value as AccountId)}>
                  <option value="main">Global One · {accountInfo.main.shortNumber}</option>
                  <option value="savings">Savings · {accountInfo.savings.shortNumber}</option>
                </select>
              </label>
              <div className="route-icon"><ArrowDownLeft size={17} /></div>
              <div className="form-field">
                <span>To</span>
                <div className="field-static">{accountInfo[destination].name} · {accountInfo[destination].shortNumber}</div>
              </div>
            </div>
          ) : (
            <label className="form-field">
              <span>{action === "airtime" ? "Cellphone number" : "Beneficiary or account number"}</span>
              <input
                autoFocus
                value={recipient}
                onChange={(event) => setRecipient(event.target.value)}
                placeholder={action === "airtime" ? "e.g. 082 123 4567" : "Search or enter a name"}
                inputMode={action === "airtime" ? "tel" : "text"}
              />
            </label>
          )}

          <label className="form-field amount-field">
            <span>Amount</span>
            <span className="amount-input-wrap">
              <span>R</span>
              <input
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                type="number"
                min="1"
                step="0.01"
                placeholder="0.00"
                inputMode="decimal"
              />
            </span>
          </label>

          {action === "airtime" && (
            <div className="airtime-presets" aria-label="Suggested airtime amounts">
              {[20, 50, 100, 200].map((preset) => (
                <button type="button" key={preset} onClick={() => setAmount(String(preset))}>
                  R {preset}
                </button>
              ))}
            </div>
          )}

          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="demo-note"><ShieldCheck size={16} /> This is a mockup. No real money will move.</div>
          <button className="primary-button dialog-submit" type="submit">
            {dialogCopy.submit} <ArrowRight size={17} />
          </button>
        </form>
      </section>
    </div>
  );
}

function TransactionDialog({ transaction, onClose }: { transaction: Transaction; onClose: () => void }) {
  const isCredit = transaction.direction === "in";

  return (
    <div className="dialog-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="dialog-sheet transaction-dialog" role="dialog" aria-modal="true" aria-labelledby="transaction-dialog-title">
        <div className="dialog-header">
          <div>
            <p className="eyebrow">TRANSACTION DETAILS</p>
            <h2 id="transaction-dialog-title">{transaction.title}</h2>
            <p>{transaction.details}</p>
          </div>
          <button className="icon-button dialog-close" type="button" onClick={onClose} aria-label="Close details">
            <X size={19} />
          </button>
        </div>
        <div className="transaction-detail-amount">
          <span>{isCredit ? "Money in" : "Money out"}</span>
          <strong className={isCredit ? "amount-in" : ""}>{isCredit ? "+" : "−"}{formatMoney(transaction.amount)}</strong>
        </div>
        <div className="detail-line"><span>Date</span><strong>{transaction.date}</strong></div>
        <div className="detail-line"><span>Status</span><strong className="status-complete"><Check size={14} /> Complete</strong></div>
        <div className="detail-line"><span>Account</span><strong>Global One · {accountInfo.main.shortNumber}</strong></div>
        <div className="demo-note detail-note"><ShieldCheck size={16} /> Sample transaction for this demo.</div>
      </section>
    </div>
  );
}

function App() {
  const [activePage, setActivePage] = useState<PageKey>("Overview");
  const [showBalance, setShowBalance] = useState(true);
  const [balances, setBalances] = useState<Record<AccountId, number>>({ main: 24850.5, savings: 16800 });
  const [transactions, setTransactions] = useState(initialTransactions);
  const [transactionFilter, setTransactionFilter] = useState<"all" | "in" | "out">("all");
  const [dialog, setDialog] = useState<ActionType | null>(null);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [selectedAccount, setSelectedAccount] = useState<AccountId>("main");
  const [isCardFrozen, setIsCardFrozen] = useState(false);
  const [onlinePaymentsOn, setOnlinePaymentsOn] = useState(true);
  const [openPopover, setOpenPopover] = useState<"notifications" | "profile" | null>(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const filteredTransactions = useMemo(
    () => transactionFilter === "all" ? transactions : transactions.filter((item) => item.direction === transactionFilter),
    [transactionFilter, transactions],
  );

  function navigate(page: PageKey) {
    setActivePage(page);
    setOpenPopover(null);
  }

  function handleActionSubmit(payload: ActionPayload) {
    const { action, amount, recipient, source, destination } = payload;
    setBalances((current) => {
      const next = { ...current };
      next[source] -= amount;
      if (action === "transfer") next[destination] += amount;
      return next;
    });

    const labels = {
      payment: { title: `Payment to ${recipient}`, details: "Beneficiary payment", icon: "payment" as const },
      transfer: { title: `Transfer to ${accountInfo[destination].name.toLowerCase()}`, details: "Transfer between accounts", icon: "transfer" as const },
      airtime: { title: `Airtime · ${recipient}`, details: "Prepaid mobile top-up", icon: "airtime" as const },
    };
    const item: Transaction = {
      id: Date.now(),
      title: labels[action].title,
      details: labels[action].details,
      date: "Just now",
      amount,
      direction: "out",
      icon: labels[action].icon,
    };
    setTransactions((current) => [item, ...current]);
    setTransactionFilter("all");
    setDialog(null);
    setToast(action === "transfer" ? "Transfer complete in this demo" : action === "airtime" ? "Airtime purchase complete in this demo" : "Payment complete in this demo");
  }

  async function copyAccountNumber() {
    const number = accountInfo[selectedAccount].number;
    try {
      await navigator.clipboard.writeText(number);
      setToast("Account number copied");
    } catch {
      setToast(`Demo account number: ${number}`);
    }
  }

  const selectedAccountInfo = accountInfo[selectedAccount];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand"><Brand /></div>
        <div className="nav-section-label">BANKING</div>
        <nav className="side-navigation" aria-label="Main navigation">
          {navItems.map(({ label, icon: Icon }) => (
            <button
              type="button"
              className={`nav-item${activePage === label ? " nav-item-active" : ""}`}
              key={label}
              onClick={() => navigate(label)}
              aria-current={activePage === label ? "page" : undefined}
            >
              <Icon size={19} strokeWidth={1.8} />
              <span>{label}</span>
              {label === "Overview" && <span className="nav-active-dot" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-spacer" />
        <div className="secure-note">
          <span className="secure-note-icon"><ShieldCheck size={18} /></span>
          <span><strong>Banking made secure</strong><small>Protected demo session</small></span>
        </div>
        <div className="sidebar-profile">
          <span className="avatar">M</span>
          <span className="sidebar-profile-copy"><strong>Mahlatsi</strong><small>Personal account</small></span>
          <MoreHorizontal size={19} className="profile-more" />
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="mobile-brand"><Brand /><span className="demo-label">DEMO</span></div>
          <div className="desktop-topbar-label"><span className="session-dot" /> PERSONAL BANKING <span className="demo-label">DEMO ACCOUNT</span></div>
          <div className="topbar-actions">
            <button
              className={`icon-button notification-button${openPopover === "notifications" ? " icon-button-active" : ""}`}
              type="button"
              aria-label="Notifications"
              aria-expanded={openPopover === "notifications"}
              onClick={() => setOpenPopover(openPopover === "notifications" ? null : "notifications")}
            >
              <Bell size={19} strokeWidth={1.8} /><span className="notification-dot" />
            </button>
            <button
              className="profile-trigger"
              type="button"
              aria-label="Open profile menu"
              aria-expanded={openPopover === "profile"}
              onClick={() => setOpenPopover(openPopover === "profile" ? null : "profile")}
            >
              <span className="avatar avatar-small">M</span><ChevronRight size={15} className="profile-trigger-chevron" />
            </button>
            {openPopover === "notifications" && (
              <div className="header-popover notification-popover">
                <div className="popover-title"><strong>Notifications</strong><button type="button" onClick={() => setOpenPopover(null)} aria-label="Close notifications"><X size={16} /></button></div>
                <div className="notification-empty"><span><Check size={16} /></span><div><strong>You're all caught up</strong><small>New account updates will appear here.</small></div></div>
              </div>
            )}
            {openPopover === "profile" && (
              <div className="header-popover profile-popover">
                <div className="popover-profile"><span className="avatar">M</span><span><strong>Mahlatsi</strong><small>Personal banking</small></span></div>
                <button type="button" onClick={() => { navigate("Accounts"); setOpenPopover(null); }}><UserRound size={16} /> Profile details</button>
                <a className="profile-popover-link" href="/HANDOFF.md" download><FileText size={16} /> Download rebuild handoff</a>
                <button type="button" onClick={() => setToast("This is a demo session. You can safely close the tab.")}><LogOut size={16} /> Sign out</button>
              </div>
            )}
          </div>
        </header>

        <div className="page-content">
          <PageHeading page={activePage} />

          {activePage === "Overview" && (
            <div className="overview-grid page-enter">
              <div className="main-column">
                <section className="balance-card" aria-label="Everyday account balance">
                  <div className="balance-orbit balance-orbit-one" />
                  <div className="balance-orbit balance-orbit-two" />
                  <div className="balance-content">
                    <div className="balance-card-top">
                      <div className="balance-account-type"><Brand inverse /><span>Global One account</span></div>
                      <button
                        className="balance-visibility"
                        type="button"
                        onClick={() => setShowBalance(!showBalance)}
                        aria-label={showBalance ? "Hide account balances" : "Show account balances"}
                      >
                        {showBalance ? <Eye size={19} /> : <EyeOff size={19} />}
                      </button>
                    </div>
                    <div className="balance-main">
                      <p>AVAILABLE BALANCE</p>
                      <strong>{showBalance ? formatMoney(balances.main) : "R ••••••"}</strong>
                    </div>
                    <div className="balance-card-bottom">
                      <div><span>ACCOUNT HOLDER</span><strong>Mahlatsi</strong></div>
                      <div><span>ACCOUNT NUMBER</span><strong>{accountInfo.main.shortNumber}</strong></div>
                      <button type="button" onClick={() => { setSelectedAccount("main"); navigate("Accounts"); }} aria-label="Open account details">
                        <ArrowRight size={18} />
                      </button>
                    </div>
                  </div>
                </section>

                <QuickActions onAction={setDialog} onCards={() => navigate("Cards")} />

                <section className="accounts-overview-section">
                  <div className="section-heading accounts-overview-heading">
                    <div><p className="eyebrow">YOUR MONEY</p><h2>My accounts</h2></div>
                    <button className="text-link" type="button" onClick={() => navigate("Accounts")}>See all <ArrowRight size={15} /></button>
                  </div>
                  <div className="account-overview-list">
                    <AccountOverviewRow account="main" amount={balances.main} showBalance={showBalance} onClick={() => { setSelectedAccount("main"); navigate("Accounts"); }} />
                    <AccountOverviewRow account="savings" amount={balances.savings} showBalance={showBalance} onClick={() => { setSelectedAccount("savings"); navigate("Accounts"); }} />
                  </div>
                </section>
              </div>

              <TransactionPanel
                transactions={filteredTransactions}
                filter={transactionFilter}
                onFilter={setTransactionFilter}
                onOpen={setSelectedTransaction}
                onViewAll={() => navigate("Payments")}
              />
            </div>
          )}

          {activePage === "Accounts" && (
            <div className="accounts-page page-enter">
              <section className="account-selector-panel">
                <div className="section-heading"><div><p className="eyebrow">ACCOUNT LIST</p><h2>Choose an account</h2></div><span className="account-count">2 accounts</span></div>
                <div className="account-select-list">
                  <AccountSelectRow account="main" amount={balances.main} showBalance={showBalance} selected={selectedAccount === "main"} onClick={() => setSelectedAccount("main")} />
                  <AccountSelectRow account="savings" amount={balances.savings} showBalance={showBalance} selected={selectedAccount === "savings"} onClick={() => setSelectedAccount("savings")} />
                </div>
                <button className="add-account-button" type="button" onClick={() => setToast("New account applications are not part of this demo.")}><Plus size={17} /> Open an account</button>
              </section>

              <section className="account-detail-panel">
                <div className="account-detail-top">
                  <span className={`account-large-icon ${selectedAccount === "main" ? "account-large-blue" : "account-large-red"}`}>
                    {selectedAccount === "main" ? <Landmark size={23} /> : <Wallet size={23} />}
                  </span>
                  <span className="account-status"><span /> Active</span>
                </div>
                <p className="eyebrow">{selectedAccountInfo.description.toUpperCase()}</p>
                <h2>{selectedAccountInfo.name}</h2>
                <p className="account-detail-number">Account number <strong>{selectedAccountInfo.number}</strong></p>
                <div className="account-detail-balance-label">AVAILABLE BALANCE</div>
                <div className="account-detail-balance">{showBalance ? formatMoney(balances[selectedAccount]) : "R ••••••"}</div>
                <div className="account-detail-actions">
                  <button className="primary-button" type="button" onClick={() => setDialog("transfer")}><ArrowLeftRight size={17} /> Transfer</button>
                  <button className="secondary-button" type="button" onClick={copyAccountNumber}><FileText size={17} /> Copy details</button>
                </div>
                <div className="account-detail-foot"><ShieldCheck size={16} /> Protected by Capitec security</div>
              </section>
            </div>
          )}

          {activePage === "Payments" && (
            <div className="payments-page page-enter">
              <section className="move-money-panel">
                <div className="section-heading">
                  <div><p className="eyebrow">GET IT DONE</p><h2>Move money</h2></div>
                  <span className="panel-heading-icon"><Zap size={18} /></span>
                </div>
                <p className="panel-description">Choose what you want to do. Every action here uses sample data only.</p>
                <div className="payment-action-list">
                  <button type="button" onClick={() => setDialog("payment")}><span className="payment-action-icon action-blue"><Send size={19} /></span><span><strong>Pay someone</strong><small>Pay a beneficiary or account</small></span><ChevronRight size={17} /></button>
                  <button type="button" onClick={() => setDialog("transfer")}><span className="payment-action-icon action-red"><ArrowLeftRight size={19} /></span><span><strong>Transfer</strong><small>Move money between your accounts</small></span><ChevronRight size={17} /></button>
                  <button type="button" onClick={() => setDialog("airtime")}><span className="payment-action-icon action-green"><Smartphone size={19} /></span><span><strong>Buy airtime</strong><small>Top up a cellphone number</small></span><ChevronRight size={17} /></button>
                </div>
              </section>
              <TransactionPanel transactions={filteredTransactions} filter={transactionFilter} onFilter={setTransactionFilter} onOpen={setSelectedTransaction} fullPage />
            </div>
          )}

          {activePage === "Cards" && (
            <div className="cards-page page-enter">
              <section className="debit-card-visual">
                <div className="card-visual-glow" />
                <div className="debit-card-top"><Brand inverse /><span className="debit-chip"><span /></span></div>
                <div className="debit-card-number">•••• &nbsp; •••• &nbsp; •••• &nbsp; 0491</div>
                <div className="debit-card-bottom"><div><small> CARD HOLDER</small><strong>MAHLATSI</strong></div><div><small> CARD TYPE</small><strong>DEBIT</strong></div></div>
                {isCardFrozen && <div className="frozen-overlay"><LockKeyhole size={17} /> CARD FROZEN</div>}
              </section>
              <section className="card-settings-panel">
                <div className="section-heading"><div><p className="eyebrow">CARD CONTROLS</p><h2>Manage your card</h2></div><CreditCard size={20} className="section-heading-icon" /></div>
                <p className="panel-description">Turn card features on or off whenever you need to.</p>
                <div className="card-setting-row">
                  <span className="setting-icon setting-icon-red"><LockKeyhole size={18} /></span>
                  <span className="setting-copy"><strong>Card status</strong><small>{isCardFrozen ? "Your card is frozen" : "Your card is active"}</small></span>
                  <button className={`text-toggle${isCardFrozen ? " text-toggle-danger" : ""}`} type="button" onClick={() => { setIsCardFrozen(!isCardFrozen); setToast(isCardFrozen ? "Card unfrozen in this demo" : "Card frozen in this demo"); }}>
                    {isCardFrozen ? "Unfreeze" : "Freeze"}
                  </button>
                </div>
                <div className="card-setting-row">
                  <span className="setting-icon setting-icon-blue"><Smartphone size={18} /></span>
                  <span className="setting-copy"><strong>Online payments</strong><small>{onlinePaymentsOn ? "Online purchases are enabled" : "Online purchases are disabled"}</small></span>
                  <button className={`switch${onlinePaymentsOn ? " switch-on" : ""}`} type="button" role="switch" aria-checked={onlinePaymentsOn} aria-label="Toggle online payments" onClick={() => { setOnlinePaymentsOn(!onlinePaymentsOn); setToast(onlinePaymentsOn ? "Online payments switched off" : "Online payments switched on"); }}><span /></button>
                </div>
                <div className="card-security-note"><ShieldCheck size={17} /><span><strong>Keep your card safe</strong><small>Never share your PIN or one-time PIN with anyone.</small></span></div>
              </section>
            </div>
          )}

          {activePage === "Insights" && (
            <div className="insights-page page-enter">
              <section className="spending-report-panel">
                <div className="section-heading"><div><p className="eyebrow">THIS MONTH</p><h2>Spending by category</h2></div><span className="report-period"><Clock3 size={15} /> Current month</span></div>
                <div className="spending-report-body">
                  <div className="spending-total"><span>Total money out</span><strong>{showBalance ? "R 7,852.70" : "R ••••••"}</strong><small>Based on sample transactions</small></div>
                  <div className="spending-categories">
                    {spendingCategories.map((category) => (
                      <div className="spending-category" key={category.label}>
                        <div className="spending-category-top"><span><i style={{ backgroundColor: category.color }} />{category.label}</span><strong>{showBalance ? formatMoney(category.amount) : "R ••••••"}</strong></div>
                        <div className="spending-track"><span style={{ width: `${category.share}%`, backgroundColor: category.color }} /></div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="insights-footnote"><ShieldCheck size={15} /> Spending insights shown are illustrative and not based on real account data.</div>
              </section>
              <button className="insights-link-row" type="button" onClick={() => navigate("Payments")}><span className="insights-link-icon"><Activity size={19} /></span><span><strong>Review your transactions</strong><small>See all sample account activity</small></span><ArrowRight size={17} /></button>
            </div>
          )}
        </div>
      </main>

      <nav className="mobile-navigation" aria-label="Mobile navigation">
        {navItems.map(({ label, icon: Icon }) => (
          <button type="button" key={label} className={activePage === label ? "mobile-nav-item mobile-nav-item-active" : "mobile-nav-item"} onClick={() => navigate(label)} aria-current={activePage === label ? "page" : undefined}>
            <Icon size={20} strokeWidth={1.8} /><span>{label === "Overview" ? "Home" : label}</span>
          </button>
        ))}
      </nav>

      {dialog && <PaymentDialog action={dialog} balances={balances} onClose={() => setDialog(null)} onConfirm={handleActionSubmit} />}
      {selectedTransaction && <TransactionDialog transaction={selectedTransaction} onClose={() => setSelectedTransaction(null)} />}
      {toast && <div className="toast-message" role="status"><span><Check size={15} /></span>{toast}<button type="button" onClick={() => setToast("")} aria-label="Dismiss notification"><X size={15} /></button></div>}
    </div>
  );
}

export default App;