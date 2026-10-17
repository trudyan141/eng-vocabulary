import {createBrowserClient} from '@supabase/ssr';
export const cloudConfigured=()=>Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
let client:ReturnType<typeof createBrowserClient>|undefined;
export function browserAuth(){if(!cloudConfigured())throw Error('Chưa cấu hình Supabase. Xem ENV-SETUP.md.');return client??=createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!)}
