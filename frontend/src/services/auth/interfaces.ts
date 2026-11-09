export interface IRefreshToken {
  access: string;
  refresh: string;
}

export interface AuthTokens extends IRefreshToken {
  /** True until the profile step (name + birth date) is completed. */
  is_new_user: boolean;
}

export interface ApiMessage {
  message: string;
}
