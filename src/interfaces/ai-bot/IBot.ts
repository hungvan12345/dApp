export interface IBot {
  id: string;
  name: string;
  description: string;
  avatar: string;
  role?: string;
  specialties?: string[];
  keywords?: string[];
  tone?: string;
  personality?: string;
  themeColor?: string;
  isActive?: boolean;
  isSystemBot?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
