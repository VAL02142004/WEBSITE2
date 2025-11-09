// supabase.js
import { createClient } from '@supabase/supabase-js'

// Singleton pattern to ensure only one instance is created
let supabaseInstance = null;
let supabaseAdminInstance = null;

// Enhanced configuration with better error handling
const getSupabaseConfig = () => {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'http://127.0.0.1:54321'
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0'
  const supabaseServiceKey = import.meta.env.VITE_SUPABASE_SERVICE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU'

  // Validate environment variables
  if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('Supabase environment variables are missing. Using default local development values.')
  }

  return {
    url: supabaseUrl,
    anonKey: supabaseAnonKey,
    serviceKey: supabaseServiceKey
  }
}

const config = getSupabaseConfig()

// Create Supabase client with enhanced configuration - Singleton pattern
export const getSupabase = () => {
  if (!supabaseInstance) {
    supabaseInstance = createClient(config.url, config.anonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
        storageKey: 'gmrc-esp-supabase-auth', // Unique storage key
        storage: typeof window !== 'undefined' ? window.localStorage : undefined
      },
      global: {
        headers: {
          'X-Client-Info': 'gmrc-esp-app'
        }
      },
      db: {
        schema: 'public'
      },
      realtime: {
        params: {
          eventsPerSecond: 10
        }
      }
    })
  }
  return supabaseInstance
}

export const getSupabaseAdmin = () => {
  if (!supabaseAdminInstance) {
    supabaseAdminInstance = createClient(config.url, config.serviceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false
      }
    })
  }
  return supabaseAdminInstance
}

// Export the default instances for backward compatibility
export const supabase = getSupabase()
export const supabaseAdmin = getSupabaseAdmin()

// Enhanced error handler
const handleSupabaseError = (error, operation) => {
  console.error(`Error ${operation}:`, error)
  
  if (error?.message?.includes('Failed to fetch')) {
    return {
      error: {
        message: 'Network error: Cannot connect to database. Please check your internet connection and ensure Supabase is running.',
        code: 'NETWORK_ERROR',
        details: error
      }
    }
  }
  
  // Handle column not found errors specifically
  if (error?.code === 'PGRST204') {
    return {
      error: {
        message: `Database schema error: Column not found. Please ensure all required tables and columns are created.`,
        code: 'SCHEMA_ERROR',
        details: error
      }
    }
  }
  
  return { error }
}

// Enhanced fetch with retry logic
const fetchWithRetry = async (operation, fetchFn, maxRetries = 2) => {
  let lastError;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const result = await fetchFn();
      if (!result.error) {
        return result;
      }
      
      lastError = result.error;
      
      // Don't retry on network errors immediately
      if (result.error.code === 'NETWORK_ERROR' && attempt < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
      } else {
        break;
      }
    } catch (error) {
      lastError = error;
      if (attempt < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
      }
    }
  }
  
  return handleSupabaseError(lastError, operation);
}

// Student Management Functions with improved error handling
export async function fetchStudents() {
  return fetchWithRetry('fetching students', async () => {
    const { data, error } = await getSupabase()
      .from('students')
      .select('*')
      .order('created_at', { ascending: false })
    
    return { data, error }
  })
}

export async function addStudent(student) {
  return fetchWithRetry('adding student', async () => {
    const studentData = {
      name: student.name,
      email: student.email,
      grade: student.grade,
      section: student.section,
      username: student.username,
      password: student.password,
      phone: student.phone || '',
      first_name: student.first_name,
      last_name: student.last_name,
      join_date: student.join_date,
      subject: student.subject || 'GMRC/ESP',
      created_at: new Date().toISOString()
    }

    const { data, error } = await getSupabase()
      .from('students')
      .insert([studentData])
      .select()

    return { data, error }
  })
}

export async function updateStudent(id, updates) {
  return fetchWithRetry('updating student', async () => {
    const { data, error } = await getSupabase()
      .from('students')
      .update(updates)
      .eq('id', id)
      .select()

    return { data, error }
  })
}

export async function deleteStudent(id) {
  return fetchWithRetry('deleting student', async () => {
    const { error } = await getSupabase()
      .from('students')
      .delete()
      .eq('id', id)

    return { error }
  })
}

// Class Management Functions with improved error handling for student_ids
export async function fetchClasses() {
  return fetchWithRetry('fetching classes', async () => {
    const { data, error } = await getSupabase()
      .from('classes')
      .select('*')
      .order('created_at', { ascending: false })
    
    // Ensure student_ids is always an array
    if (data) {
      data.forEach(cls => {
        if (!cls.student_ids || !Array.isArray(cls.student_ids)) {
          cls.student_ids = [];
        }
      });
    }
    
    return { data, error }
  })
}

export async function addClass(classData) {
  return fetchWithRetry('adding class', async () => {
    // Ensure student_ids is properly formatted
    const classDataWithDefaults = {
      ...classData,
      student_ids: Array.isArray(classData.student_ids) ? classData.student_ids : [],
      students: classData.students || 0
    };

    const { data, error } = await getSupabase()
      .from('classes')
      .insert([classDataWithDefaults])
      .select()

    return { data, error }
  })
}

export async function updateClass(id, updates) {
  return fetchWithRetry('updating class', async () => {
    // Ensure student_ids is properly formatted
    const updatesWithDefaults = {
      ...updates,
      student_ids: Array.isArray(updates.student_ids) ? updates.student_ids : []
    };

    const { data, error } = await getSupabase()
      .from('classes')
      .update(updatesWithDefaults)
      .eq('id', id)
      .select()

    return { data, error }
  })
}

export async function deleteClass(id) {
  return fetchWithRetry('deleting class', async () => {
    const { error } = await getSupabase()
      .from('classes')
      .delete()
      .eq('id', id)

    return { error }
  })
}

// Scenario Management Functions
export async function fetchScenarios() {
  return fetchWithRetry('fetching scenarios', async () => {
    const { data, error } = await getSupabase()
      .from('scenarios')
      .select('*')
      .order('created_at', { ascending: false })
    
    return { data, error }
  })
}

export async function addScenario(scenario) {
  return fetchWithRetry('adding scenario', async () => {
    const { data, error } = await getSupabase()
      .from('scenarios')
      .insert([scenario])
      .select()

    return { data, error }
  })
}

export async function updateScenario(id, updates) {
  return fetchWithRetry('updating scenario', async () => {
    const { data, error } = await getSupabase()
      .from('scenarios')
      .update(updates)
      .eq('id', id)
      .select()

    return { data, error }
  })
}

export async function deleteScenario(id) {
  return fetchWithRetry('deleting scenario', async () => {
    const { error } = await getSupabase()
      .from('scenarios')
      .delete()
      .eq('id', id)

    return { error }
  })
}

// Progress Tracking Functions
export async function fetchStudentProgress(studentId) {
  return fetchWithRetry('fetching student progress', async () => {
    const { data, error } = await getSupabase()
      .from('student_progress')
      .select('*')
      .eq('student_id', studentId)
      .order('completed_at', { ascending: false })
    
    return { data, error }
  })
}

export async function addProgressRecord(progress) {
  return fetchWithRetry('adding progress record', async () => {
    const { data, error } = await getSupabase()
      .from('student_progress')
      .insert([progress])
      .select()

    return { data, error }
  })
}

// Analytics helpers for website to read game data via read-only views
export async function fetchGameProgress({ limit = 100, offset = 0 } = {}) {
  return fetchWithRetry('fetching game progress', async () => {
    const { data, error } = await getSupabase()
      .from('v_game_progress')
      .select('*')
      .order('timestamp', { ascending: false })
      .range(offset, offset + limit - 1)

    return { data, error }
  })
}

export async function fetchScenarioAnalytics() {
  return fetchWithRetry('fetching scenario analytics', async () => {
    const { data, error } = await getSupabase()
      .from('v_scenario_analytics')
      .select('*')
      .order('last_updated', { ascending: false })

    return { data, error }
  })
}

// Test connection function
export async function testConnection() {
  return fetchWithRetry('testing connection', async () => {
    const { error } = await getSupabase()
      .from('students')
      .select('count')
      .limit(1)

    return { error }
  })
}

// Schema validation function
export async function validateSchema() {
  return fetchWithRetry('validating schema', async () => {
    // Test if all required tables and columns exist
    const tables = ['students', 'classes', 'scenarios', 'student_progress'];
    const results = {};
    
    for (const table of tables) {
      const { error } = await getSupabase()
        .from(table)
        .select('*')
        .limit(1);
      
      results[table] = { exists: !error, error };
    }
    
    return { data: results, error: null };
  });
}

// Utility function to clear auth state (useful for testing)
export const clearAuthState = () => {
  if (typeof window !== 'undefined') {
    // Clear any stored auth data
    localStorage.removeItem('gmrc-esp-supabase-auth');
    sessionStorage.removeItem('gmrc-esp-supabase-auth');
  }
}

// Initialize and test connection on import
if (typeof window !== 'undefined') {
  // Test connection in development
  if (import.meta.env?.DEV) {
    testConnection().then(({ error }) => {
      if (error) {
        console.warn('Supabase connection test failed:', error);
      } else {
        console.log('Supabase connected successfully');
      }
    });
  }
}