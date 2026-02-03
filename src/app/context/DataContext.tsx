import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Property, Tenant, Payment, ElectricityBill, Expense, Document } from '@/app/types';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { User } from '@supabase/supabase-js';

interface DataContextType {
  properties: Property[];
  tenants: Tenant[];
  payments: Payment[];
  electricityBills: ElectricityBill[];
  expenses: Expense[];
  documents: Document[];
  loading: boolean;
  addProperty: (property: Omit<Property, 'id' | 'created_at' | 'user_id'>) => Promise<void>;
  updateProperty: (id: string, property: Partial<Property>) => Promise<void>;
  deleteProperty: (id: string) => Promise<void>;
  addTenant: (tenant: Omit<Tenant, 'id' | 'created_at' | 'user_id'>) => Promise<void>;
  updateTenant: (id: string, tenant: Partial<Tenant>) => Promise<void>;
  deleteTenant: (id: string) => Promise<void>;
  addPayment: (payment: Omit<Payment, 'id' | 'created_at' | 'user_id'>) => Promise<void>;
  addElectricityBill: (bill: Omit<ElectricityBill, 'id' | 'created_at' | 'user_id'>) => Promise<void>;
  addExpense: (expense: Omit<Expense, 'id' | 'created_at' | 'user_id'>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  addDocument: (document: Omit<Document, 'id' | 'created_at' | 'user_id'>) => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  // Use local state for user instead of AuthContext to avoid circular dependency/context issues
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const [properties, setProperties] = useState<Property[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [electricityBills, setElectricityBills] = useState<ElectricityBill[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchData = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const { data: props } = await supabase.from('properties').select('*');
      if (props) setProperties(props);

      const { data: tens } = await supabase.from('tenants').select('*');
      if (tens) setTenants(tens);

      const { data: pays } = await supabase.from('payments').select('*');
      if (pays) setPayments(pays);

      const { data: bills } = await supabase.from('electricity_bills').select('*');
      if (bills) setElectricityBills(bills);

      const { data: exps } = await supabase.from('expenses').select('*');
      if (exps) setExpenses(exps);

      const { data: docs } = await supabase.from('documents').select('*');
      if (docs) setDocuments(docs);

    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load data from server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchData();
    } else {
      // Clear data on logout
      setProperties([]);
      setTenants([]);
      setPayments([]);
      setElectricityBills([]);
      setExpenses([]);
      setDocuments([]);
    }
  }, [user]);

  // Helper to ensure we have a user before operations
  const getCurrentUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  }

  const addProperty = async (property: Omit<Property, 'id' | 'created_at' | 'user_id'>) => {
    const currentUser = await getCurrentUser();
    if (!currentUser) return;
    try {
      const { error } = await supabase.from('properties').insert({ ...property, user_id: currentUser.id });
      if (error) throw error;
      await fetchData();
      toast.success('Property added successfully');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const updateProperty = async (id: string, updatedProperty: Partial<Property>) => {
    try {
      const { error } = await supabase.from('properties').update(updatedProperty).eq('id', id);
      if (error) throw error;
      await fetchData();
      toast.success('Property updated successfully');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const deleteProperty = async (id: string) => {
    try {
      const { error } = await supabase.from('properties').delete().eq('id', id);
      if (error) throw error;
      await fetchData();
      toast.success('Property deleted successfully');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const addTenant = async (tenant: Omit<Tenant, 'id' | 'created_at' | 'user_id'>) => {
    const currentUser = await getCurrentUser();
    if (!currentUser) return;
    try {
      const { error } = await supabase.from('tenants').insert({ ...tenant, user_id: currentUser.id });
      if (error) throw error;
      await fetchData();
      toast.success('Tenant added successfully');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const updateTenant = async (id: string, updatedTenant: Partial<Tenant>) => {
    try {
      const { error } = await supabase.from('tenants').update(updatedTenant).eq('id', id);
      if (error) throw error;
      await fetchData();
      toast.success('Tenant updated successfully');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const deleteTenant = async (id: string) => {
    try {
      const { error } = await supabase.from('tenants').delete().eq('id', id);
      if (error) throw error;
      await fetchData();
      toast.success('Tenant deleted successfully');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const addPayment = async (payment: Omit<Payment, 'id' | 'created_at' | 'user_id'>) => {
    const currentUser = await getCurrentUser();
    if (!currentUser) return;
    try {
      const { error } = await supabase.from('payments').insert({ ...payment, user_id: currentUser.id });
      if (error) throw error;
      await fetchData();
      toast.success('Payment recorded successfully');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const addElectricityBill = async (bill: Omit<ElectricityBill, 'id' | 'created_at' | 'user_id'>) => {
    const currentUser = await getCurrentUser();
    if (!currentUser) return;
    try {
      const { error } = await supabase.from('electricity_bills').insert({ ...bill, user_id: currentUser.id });
      if (error) throw error;
      await fetchData();
      toast.success('Bill added successfully');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const addExpense = async (expense: Omit<Expense, 'id' | 'created_at' | 'user_id'>) => {
    const currentUser = await getCurrentUser();
    if (!currentUser) return;
    try {
      const { error } = await supabase.from('expenses').insert({ ...expense, user_id: currentUser.id });
      if (error) throw error;
      await fetchData();
      toast.success('Expense added successfully');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const deleteExpense = async (id: string) => {
    try {
      const { error } = await supabase.from('expenses').delete().eq('id', id);
      if (error) throw error;
      await fetchData();
      toast.success('Expense deleted successfully');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const addDocument = async (document: Omit<Document, 'id' | 'created_at' | 'user_id'>) => {
    const currentUser = await getCurrentUser();
    if (!currentUser) return;
    try {
      const { error } = await supabase.from('documents').insert({ ...document, user_id: currentUser.id });
      if (error) throw error;
      await fetchData();
      toast.success('Document uploaded successfully');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  return (
    <DataContext.Provider
      value={{
        properties,
        tenants,
        payments,
        electricityBills,
        expenses,
        documents,
        loading,
        addProperty,
        updateProperty,
        deleteProperty,
        addTenant,
        updateTenant,
        deleteTenant,
        addPayment,
        addElectricityBill,
        addExpense,
        deleteExpense,
        addDocument,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
