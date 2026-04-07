export interface Client {
  id: string;
  name: string;
  clientId: string;
  phone: string;
  email: string;
  address: string;
  totalLoaned: number;
  interestAccumulated: number;
  activeLoans: number;
  status: string;
  createdAt: string;
}

export interface ClientDetail extends Client {
  loans: Loan[];
  payments: Payment[];
}

export interface ClientCreatePayload {
  clientId: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  status: string;
}

export interface Loan {
  id: string;
  loanId: string;
  clientName: string;
  clientId: string;
  capital: number;
  amount?: number;
  dailyInterest: number;
  accumulatedInterest: number;
  daysElapsed: number;
  startDate: string;
  dueDate: string;
  status: string;
}

export interface Payment {
  id: string;
  paymentId: string;
  date: string;
  amount: number;
  type: string;
  loanId: string;
}

export interface Check {
  id: string;
  checkId: string;
  checkNumber: string;
  bank: string;
  clientName: string;
  amount: number;
  interest: number;
  issueDate: string;
  dueDate: string;
  status: string;
  loanId: string;
}

export interface Transaction {
  id: number;
  type: string;
  title: string;
  amount: number;
  transaction_date: string;
  notes: string | null;
  created_at: string;
}

export interface TransactionCreatePayload {
  type: string;
  title: string;
  amount: number;
  transaction_date: string;
  notes: string | null;
}

export interface DashboardSummary {
  kpis: {
    capitalOnStreet: number;
    todayInterest: number;
    accumulatedInterest: number;
    checksDueToday: number;
    overdueChecks: number;
  };
  capitalGrowth: Array<{
    date: string;
    value: number;
  }>;
  dailyInterest: Array<{
    date: string;
    interest: number;
  }>;
  recentTransactions: Transaction[];
}
