export interface CreateTokenProps {
  userId: string;
  now?: Date;
  ttlDays?: number;
}