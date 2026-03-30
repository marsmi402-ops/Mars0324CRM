export interface Customer {
  id: string;
  user_id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  address: string;
  created_at: string;
}

export interface Interaction {
  id: string;
  customer_id: string;
  user_id: string;
  date: string;
  type: 'visit' | 'call' | 'email' | 'meeting' | 'other';
  notes: string;
  created_at: string;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string;
}
