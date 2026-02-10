// Stub Supabase client - MongoDB for data, Supabase for chatbot
// Only chatbot uses Supabase Edge Functions, everything else uses MongoDB API
import api from "@/lib/api";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "";
const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "";

// Lazy initialization of real Supabase client (only for chatbot)
let realSupabase: ReturnType<typeof createClient> | null = null;

const getSupabaseClient = () => {
  if (!realSupabase && SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY) {
    realSupabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  }
  return realSupabase;
};

export const supabase = {
  auth: {
    getSession: async () => {
      const token = api.getToken();
      return { data: { session: token ? { user: await api.getMe() } : null } };
    },
    onAuthStateChange: (
      callback: (event: string, session: unknown) => void,
    ) => {
      const token = api.getToken();
      callback("INITIAL_SESSION", token ? { user: api.getMe() } : null);
      return { data: { subscription: { unsubscribe: () => {} } } };
    },
    signOut: async () => {
      await api.logout();
    },
    signInWithPassword: async (credentials: {
      email: string;
      password: string;
    }) => {
      try {
        const response = await api.login(
          credentials.email,
          credentials.password,
        );
        return {
          data: {
            user: response.user,
            session: { access_token: response.token },
          },
          error: null,
        };
      } catch (error) {
        return { data: null, error: error as Error };
      }
    },
    signUp: async (credentials: {
      email: string;
      password: string;
      options?: { data?: { full_name?: string } };
    }) => {
      try {
        const fullName =
          credentials.options?.data?.full_name ||
          credentials.email.split("@")[0];
        const response = await api.register(
          credentials.email,
          credentials.password,
          fullName,
        );
        return {
          data: {
            user: response.user,
            session: { access_token: response.token },
          },
          error: null,
        };
      } catch (error) {
        return { data: null, error: error as Error };
      }
    },
  },
  from: (table: string) => ({
    select: (columns: string) => ({
      eq: (column: string, value: string) => ({
        maybeSingle: async () => {
          try {
            if (table === "user_roles") {
              const user = await api.getUser(value);
              return { data: { role: user.role }, error: null };
            }
            if (table === "profiles") {
              const user = await api.getUser(value);
              return { data: user, error: null };
            }
            if (table === "therapists") {
              const therapist = await api.getTherapistByUserId(value);
              return { data: therapist, error: null };
            }
            return { data: null, error: null };
          } catch (error) {
            return { data: null, error: error as Error };
          }
        },
        single: async () => {
          try {
            if (table === "user_roles") {
              const user = await api.getUser(value);
              return { data: { role: user.role }, error: null };
            }
            return { data: null, error: null };
          } catch (error) {
            return { data: null, error: error as Error };
          }
        },
        order: () => ({ data: [], error: null }),
        limit: () => ({ data: [], error: null }),
      }),
      order: () => ({ data: [], error: null }),
      limit: () => ({ data: [], error: null }),
      count: async () => ({ count: 0, error: null }),
    }),
    insert: (data: Record<string, unknown>) => ({
      select: () => ({ single: async () => ({ data: null, error: null }) }),
      then: async (resolve: (value: unknown) => void) => {
        resolve({ data: null, error: null });
      },
    }),
    update: (data: Record<string, unknown>) => ({
      eq: () => ({
        select: () => ({ single: async () => ({ data: null, error: null }) }),
      }),
    }),
    delete: () => ({
      eq: () => ({
        select: () => ({ single: async () => ({ data: null, error: null }) }),
      }),
    }),
  }),
  // Chatbot uses real Supabase Edge Functions
  functions: {
    invoke: async (
      functionName: string,
      options?: { body?: Record<string, unknown> },
    ) => {
      const client = getSupabaseClient();
      if (client && functionName === "ai-chat") {
        return client.functions.invoke(functionName, options);
      }
      return { data: null, error: null };
    },
  },
  channel: (name: string) => ({
    on: () => ({ subscribe: () => ({ status: "SUBSCRIBED" }) }),
    subscribe: () => ({ status: "SUBSCRIBED" }),
  }),
  removeChannel: () => {},
};

export default supabase;
