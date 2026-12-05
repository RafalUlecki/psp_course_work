export interface HandleRegisterRequestProps {
  bodyText: string;
  now?: Date;
}

export interface RegisterSuccessBody {
  token: string;
  refreshToken: string;
  accessExpiresAt: string;
}

export interface RegisterErrorBody {
  error: string;
}

export type RegisterHttpResult =
  | { status: 201; body: RegisterSuccessBody }
  | { status: 400; body: RegisterErrorBody }
  | { status: 409; body: RegisterErrorBody };