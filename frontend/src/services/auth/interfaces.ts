export interface VerifyResponse {
  success: boolean;
  message: string;
  unique_id: string;
  verification_number: string;
}
export interface IRefreshToken {
  access: string;
  refresh: string;
}

export interface CheckingProps {
  access: string;
  refresh: string;
  is_new_user: boolean;
}
