import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useRouter, useNavigate } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import type { Enums } from '@/integrations/supabase/types';

const SessionContext = createContext<{user:User|null; name:string; roles:Enums<'app_role'>[]; signOut:()=>Promise<void>}>({user:null,name:'',roles:[],signOut:async()=>{}});
export const useLabSession = () => useContext(SessionContext);
export function LabSession({children}:{children:ReactNode}) {
  const [user,setUser] = useState<User|null>(null);
  const [name,setName] = useState('');
  const [roles,setRoles] = useState<Enums<'app_role'>[]>([]);
  const router = useRouter(); const navigate = useNavigate(); const queryClient = useQueryClient();
  useEffect(()=>{
    let active = true;
    async function refresh() {
      const {data} = await supabase.auth.getUser();
      if(!active) return; setUser(data.user);
      if(!data.user) {setName('');setRoles([]);return;}
      const [profile,access] = await Promise.all([supabase.from('profiles').select('full_name').eq('id',data.user.id).maybeSingle(),supabase.from('user_roles').select('role').eq('user_id',data.user.id)]);
      if(active) {setName(profile.data?.full_name || data.user.email || 'Laboratory user');setRoles((access.data??[]).map(r=>r.role));}
    }
    void refresh();
    const {data:{subscription}} = supabase.auth.onAuthStateChange(event=>{
      if(!['SIGNED_IN','SIGNED_OUT','USER_UPDATED'].includes(event)) return;
      setTimeout(()=>{void refresh();void router.invalidate();if(event!=='SIGNED_OUT')void queryClient.invalidateQueries();},0);
    });
    return ()=>{active=false;subscription.unsubscribe();};
  },[router,queryClient]);
  async function signOut() {await queryClient.cancelQueries();queryClient.clear();await supabase.auth.signOut();await navigate({to:'/auth',replace:true});}
  return <SessionContext.Provider value={{user,name,roles,signOut}}>{children}</SessionContext.Provider>;
}