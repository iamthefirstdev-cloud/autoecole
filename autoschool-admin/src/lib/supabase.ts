import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ynnlwldzmgracyumiyef.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlubmx3bGR6bWdyYWN5dW1peWVmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU4ODg2MDMsImV4cCI6MjA4MTQ2NDYwM30.NfAcXXsVeuLnd4eGabRW6Wb76Bey-6BOwoYM0Xl5XUI';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Types
export interface User {
    id: string;
    email: string;
    full_name: string;
    role: 'super_admin' | 'secretary';
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export interface Student {
    id: string;
    full_name: string;
    phone: string;
    email?: string;
    address?: string;
    birth_date?: string;
    permit_type: 'poids_leger' | 'permis_b' | 'accelere';
    enrollment_date: string;
    total_amount: number;
    amount_paid: number;
    amount_remaining: number;
    status: 'active' | 'completed' | 'suspended';
    enrolled_by: string;
    created_at: string;
    updated_at: string;
}

export interface Expense {
    id: string;
    category: 'fuel' | 'maintenance' | 'salary' | 'rent' | 'supplies' | 'other';
    description: string;
    amount: number;
    date: string;
    receipt_url?: string;
    created_by: string;
    created_at: string;
}

export interface Exam {
    id: string;
    student_id: string;
    exam_type: 'code' | 'conduite';
    scheduled_date: string;
    location: string;
    status: 'scheduled' | 'passed' | 'failed' | 'cancelled';
    notes?: string;
    created_by: string;
    created_at: string;
    updated_at: string;
}

export interface CourseMaterial {
    id: string;
    title: string;
    description?: string;
    category: 'code' | 'conduite' | 'mecanique' | 'securite' | 'divers';
    type: 'pdf' | 'slide' | 'video' | 'image';
    url: string;
    created_by: string;
    created_at: string;
}


export interface Payment {
    id: string;
    student_id: string;
    amount: number;
    payment_date: string;
    payment_method: 'cash' | 'mobile_money' | 'bank_transfer';
    reference?: string;
    received_by: string;
    created_at: string;
}
