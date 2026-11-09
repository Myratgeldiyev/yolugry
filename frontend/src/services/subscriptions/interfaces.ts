export interface IBank {
  id: number;
  name: string;
  icon: string;
}

export interface IPlans {
  id: number;
  name: string;
  description: string;
  discount: string;
  duration: string;
  plan_id: string;
  subscription_type: string;
  price: string;
}
export interface IUserSub {
  plan: {
    discount: {
      start_date: string;
      end_date: string;
      cost: string;
    };
    plan_id: string;
    subscription_type: string;
    price: string;
    duration: string;
  };
  is_active: false;
  start_date: string;
  end_date: string;
}
export interface ICancelReasons {
  id: string;
  description: string;
}
export interface ICreatePay {
  errorCode: string;
  orderId: string;
  formUrl: string;
}
