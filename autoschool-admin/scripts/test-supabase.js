
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ynnlwldzmgracyumiyef.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlubmx3bGR6bWdyYWN5dW1peWVmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU4ODg2MDMsImV4cCI6MjA4MTQ2NDYwM30.NfAcXXsVeuLnd4eGabRW6Wb76Bey-6BOwoYM0Xl5XUI';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testConnection() {
    console.log('Testing Supabase connection...');

    try {
        // Try to select from students (even if empty)
        const { data: students, error: studentError } = await supabase
            .from('students')
            .select('*')
            .limit(1);

        if (studentError) {
            console.error('❌ Error fetching students:', studentError);
        } else {
            console.log('✅ Students table accessible via SELECT. Data:', students);
        }

        // Try to count (HEAD request often used here)
        const { count, error: countError } = await supabase
            .from('students')
            .select('*', { count: 'exact', head: true });

        if (countError) {
            console.error('❌ Error counting students (HEAD request):', countError);
        } else {
            console.log('✅ Students count successful:', count);
        }

        // Check auth/users if possible (usually restricted, but let's see if we get 401 or 500)
        const { data: users, error: userError } = await supabase
            .from('users')
            .select('*')
            .limit(1);

        if (userError) {
            console.error('❌ Error fetching users:', userError);
        } else {
            console.log('✅ Users table accessible.');
        }

    } catch (err) {
        console.error('❌ Unexpected error:', err);
    }
}

testConnection();
