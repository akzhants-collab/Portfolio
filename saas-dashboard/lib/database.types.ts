// Types for the Metrica database (see supabase/migrations).

export type BillingInterval = "month" | "year";
export type SubscriptionStatus = "trialing" | "active" | "past_due" | "canceled";
export type PaymentStatus = "paid" | "failed" | "refunded";
export type SubscriptionEventType = "trial_started" | "new" | "upgrade" | "downgrade" | "churn" | "reactivation";

type Table<Row, Insert = Partial<Row>> = { Row: Row; Insert: Insert; Update: Partial<Row>; Relationships: [] };
type View<Row> = { Row: Row; Relationships: [] };

export type Plan = {
  id: string;
  name: string;
  price_monthly_cents: number;
  price_yearly_cents: number;
  included_seats: number;
  sort_order: number;
};

export type Customer = {
  id: string;
  name: string;
  email: string;
  company: string;
  country: string;
  country_code: string;
  avatar_url: string | null;
  health_score: number;
  notes: string | null;
  created_at: string;
};

export type Subscription = {
  id: string;
  customer_id: string;
  plan_id: string;
  billing_interval: BillingInterval;
  seats: number;
  status: SubscriptionStatus;
  started_at: string;
  trial_ends_at: string | null;
  current_period_end: string | null;
  canceled_at: string | null;
  created_at: string;
};

export type Payment = {
  id: string;
  customer_id: string;
  subscription_id: string | null;
  invoice_number: string;
  amount_cents: number;
  currency: string;
  status: PaymentStatus;
  method: string;
  description: string | null;
  created_at: string;
};

export type SubscriptionEvent = {
  id: string;
  customer_id: string;
  subscription_id: string | null;
  type: SubscriptionEventType;
  from_plan_id: string | null;
  to_plan_id: string | null;
  mrr_delta_cents: number;
  occurred_at: string;
};

export type CustomerOverview = Pick<
  Customer,
  "id" | "name" | "email" | "company" | "country" | "country_code" | "avatar_url" | "health_score" | "created_at"
> & {
  subscription_id: string | null;
  plan_id: string | null;
  plan_name: string | null;
  billing_interval: BillingInterval | null;
  seats: number | null;
  status: SubscriptionStatus | null;
  trial_ends_at: string | null;
  current_period_end: string | null;
  canceled_at: string | null;
  mrr_cents: number;
  ltv_cents: number;
  last_payment_at: string | null;
};

export type MrrByMonth = {
  month: string;
  new_cents: number;
  expansion_cents: number;
  contraction_cents: number;
  churned_cents: number;
  net_new_cents: number;
  mrr_cents: number;
  new_customers: number;
  churned_customers: number;
  paying_customers: number;
};

export type CashByMonth = {
  month: string;
  collected_cents: number;
  refunded_cents: number;
  failed_cents: number;
  paid_count: number;
  failed_count: number;
};

export type DashboardKpis = {
  mrr_cents: number;
  mrr_cents_30d_ago: number;
  paying_customers: number;
  paying_customers_30d_ago: number;
  churn_rate_pct: number | null;
  churn_rate_pct_prev: number | null;
  arpu_cents: number | null;
  arpu_cents_30d_ago: number | null;
  trialing: number;
  past_due: number;
};

export type PlanBreakdown = { plan_id: string; name: string; sort_order: number; customers: number; mrr_cents: number };
export type RevenueByCountry = { country: string; country_code: string; customers: number; mrr_cents: number };
export type CohortRetention = {
  cohort: string;
  month_number: number;
  cohort_size: number;
  retained: number;
  retained_pct: number;
};
export type TrialFunnel = { month: string; trials: number; converted: number };

export type PaymentFeedItem = Pick<
  Payment,
  "id" | "invoice_number" | "amount_cents" | "currency" | "status" | "method" | "description" | "created_at"
> & {
  customer_id: string;
  customer_name: string;
  company: string;
  email: string;
  avatar_url: string | null;
  country_code: string;
  plan_name: string | null;
};

export type MetricsPoint = {
  at: string;
  mrr_cents: number;
  paying_customers: number;
  new_customers: number;
  churned_customers: number;
};

export type Period = "7d" | "30d" | "90d" | "12m";

export type Database = {
  public: {
    Tables: {
      plans: Table<Plan>;
      customers: Table<Customer>;
      subscriptions: Table<Subscription>;
      payments: Table<Payment>;
      subscription_events: Table<SubscriptionEvent>;
    };
    Views: {
      customer_overview: View<CustomerOverview>;
      mrr_by_month: View<MrrByMonth>;
      cash_by_month: View<CashByMonth>;
      dashboard_kpis: View<DashboardKpis>;
      plan_breakdown: View<PlanBreakdown>;
      revenue_by_country: View<RevenueByCountry>;
      cohort_retention: View<CohortRetention>;
      trial_funnel: View<TrialFunnel>;
      payment_feed: View<PaymentFeedItem>;
    };
    Functions: {
      metrics_series: { Args: { period?: Period }; Returns: MetricsPoint[] };
      create_customer: {
        Args: {
          p_name: string; p_email: string; p_company: string; p_country: string; p_country_code: string;
          p_plan: string; p_interval?: BillingInterval; p_seats?: number; p_start_trial?: boolean; p_notes?: string | null;
        };
        Returns: string;
      };
      update_customer: {
        Args: {
          p_id: string; p_name: string; p_email: string; p_company: string; p_country: string; p_country_code: string;
          p_notes?: string | null; p_health_score?: number | null;
        };
        Returns: undefined;
      };
      change_plan: { Args: { p_customer: string; p_plan: string; p_interval: BillingInterval; p_seats: number }; Returns: undefined };
      activate_subscription: { Args: { p_customer: string }; Returns: undefined };
      cancel_subscription: { Args: { p_customer: string }; Returns: undefined };
      reactivate_subscription: { Args: { p_customer: string }; Returns: undefined };
      refund_payment: { Args: { p_payment: string }; Returns: undefined };
      retry_payment: { Args: { p_payment: string }; Returns: undefined };
      reset_demo_data: { Args: Record<string, never>; Returns: string };
      last_demo_reset: { Args: Record<string, never>; Returns: string | null };
    };
    Enums: {
      billing_interval: BillingInterval;
      subscription_status: SubscriptionStatus;
      payment_status: PaymentStatus;
      subscription_event_type: SubscriptionEventType;
    };
    CompositeTypes: { [_ in never]: never };
  };
};
