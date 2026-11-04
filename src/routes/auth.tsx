import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { FlaskConical } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { seo } from '@/lib/seo';
export const Route = createFileRoute('/auth')({head:()=>seo('Laboratory Sign In','Secure laboratory account access for PharmaLIMS AI.'),component:Auth});
function Auth() {
  const navigate=useNavigate(); const [mode,setMode]=useState<'signin'|'signup'|'reset'>('signin');const [message,setMessage]=useState('');const [busy,setBusy]=useState(false);
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();setBusy(true);setMessage('');const form=new FormData(event.currentTarget); const email=String(form.get('email'));const password=String(form.get('password')??'');
    try {
      if(mode==='reset') {const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:`${window.location.origin}/reset-password`});if(error)throw error;setMessage('Check your email for a password reset link.');}
      else if(mode==='signup') {const {data,error}=await supabase.auth.signUp({email,password,options:{data:{full_name:String(form.get('full_name'))},emailRedirectTo:window.location.origin}});if(error)throw error;if(data.session) await navigate({to:'/projects'});else setMessage('Check your email to confirm your account. Laboratory access requires an assigned role.');}
      else {const {error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;await navigate({to:'/projects'});}
    } catch(error){setMessage(error instanceof Error?error.message:'Unable to complete sign-in.');} finally{setBusy(false);}
  }
  return <section className="mx-auto max-w-sm py-10"><FlaskConical className="mb-5 h-9 w-9 text-primary"/><h1 className="text-2xl font-semibold">{mode==='signup'?'Create laboratory account':mode==='reset'?'Reset password':'Laboratory sign in'}</h1><form onSubmit={submit} className="mt-6 space-y-4">{mode==='signup'&&<div className="space-y-2"><Label htmlFor="full_name">Full name</Label><Input id="full_name" name="full_name" required/></div>}<div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" autoComplete="email" required/></div>{mode!=='reset'&&<div className="space-y-2"><Label htmlFor="password">Password</Label><Input id="password" name="password" type="password" autoComplete={mode==='signup'?'new-password':'current-password'} minLength={8} required/></div>}<Button disabled={busy} className="w-full">{busy?'Please wait…':mode==='signup'?'Create account':mode==='reset'?'Send reset link':'Sign in'}</Button>{message&&<p role="status" className="text-sm text-muted-foreground">{message}</p>}</form><div className="mt-4 flex flex-wrap gap-2"><Button variant="ghost" onClick={()=>{setMode(mode==='signin'?'signup':'signin');setMessage('');}}>{mode==='signin'?'Create account':'Back to sign in'}</Button>{mode==='signin'&&<Button variant="ghost" onClick={()=>setMode('reset')}>Forgot password?</Button>}</div></section>;
}