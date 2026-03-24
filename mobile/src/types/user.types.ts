export interface User {
  id: string;
  email: string;
  full_name: string;
  phone_number: string;
  role: string;         // e.g. "Admin" | "User"
  is_admin: boolean;
  created_at?: string;
}
