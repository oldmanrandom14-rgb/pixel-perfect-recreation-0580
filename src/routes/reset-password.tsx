import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect,useState,type FormEvent } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { seo } from '@/lib/seo';
export const Route=createFileRoute('/reset-password')({head:()=>seo('Reset Laboratory Password','Set a new password for your PharmaLIMS AI account.'),component:Reset});
function Reset(){const [recovery,setRecovery]=useState(false);const [message,setMessage]=useState('');const [busy,setBusy]=useState(false);const navigate=useNavigate();useEffect(()=>{setRecovery(new URLSearchParams(window.location.hash.slice(1)).get('type')==='recovery');},[]);
async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);const password=String(new FormData(e.currentTarget).get('password'));const {error}=await supabase.auth.updateUser({password});setBusy(false);if(error)setMessage(error.message);else{setMessage('Password updated.');await navigate({to:'/projects'});}}
return <div className="mx-auto max-w-sm space-y-5 py-10"><h1 className="text-2xl font-semibold">Set new password</h1>{recovery?<form className="space-y-4" onSubmit={submit}><Label htmlFor="new-password">New password</Label><Input id="new-password" name="password" type="password" minLength={8} required autoComplete="new-password"/><Button disabled={busy}>Update password</Button></form>:<p className="text-muted-foreground">Open this page from your password reset email.</p>}{message&&<p role="status">{message}</p>}</div>;}