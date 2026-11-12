export interface IPlans {
  id: number;
  /** slug: monthly | yearly */
  plan_id: string;
  name: string;
  description: string;
  duration_days: number;
  /** Shown price, TMT. */
  price: string;
  discount_percent: number;
  /** What Stripe test mode charges, USD. */
  charge_usd: string;
}
export interface IUserSub {
  is_active: boolean;
  plan: IPlans | null;
  source: 'stripe' | 'gift' | 'admin' | null;
  start_date: string | null;
  end_date: string | null;
}
export interface ICancelReasons {
  id: string;
  description: string;
}
export interface ICreatePay {
  orderId: string;
  /** Stripe Checkout URL */
  formUrl: string;
}
export interface IPaymentStatus {
  status: 'pending' | 'paid' | 'expired';
  is_premium: boolean;
}
