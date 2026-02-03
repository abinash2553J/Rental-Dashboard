export interface Property {
  id: string;
  name: string;
  address: string;
  floor: string;
  room_number: string;
  created_at: string;
  user_id?: string;
}

export interface Tenant {
  id: string;
  name: string;
  email: string;
  phone: string;
  aadhaar: string;
  occupation: string;
  property_id: string;
  move_in_date: string;
  move_out_date?: string;
  security_deposit: number;
  monthly_rent: number;
  status: 'active' | 'inactive';
  created_at: string;
  user_id?: string;
}

export interface Payment {
  id: string;
  tenant_id: string;
  property_id: string;
  amount: number;
  payment_date: string;
  month: string;
  year: number;
  type: 'full' | 'partial';
  remaining_balance: number;
  notes?: string;
  created_at: string;
  user_id?: string;
}

export interface ElectricityBill {
  id: string;
  property_id: string;
  month: string;
  year: number;
  units: number;
  amount: number;
  created_at: string;
  user_id?: string;
}

export interface Expense {
  id: string;
  property_id: string;
  category: 'maintenance' | 'repair' | 'utilities' | 'other' | 'Electricity';
  description: string;
  amount: number;
  date: string;
  created_at: string;
  user_id?: string;
}

export interface Document {
  id: string;
  tenant_id?: string;
  property_id?: string;
  type: 'id_proof' | 'agreement' | 'receipt' | 'other';
  file_name: string;
  file_url: string;
  upload_date: string;
  created_at?: string;
  user_id?: string;
}
