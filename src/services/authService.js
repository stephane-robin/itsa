import { supabase } from './supabase.js';

/**
 * Connexion par e-mail + mot de passe (Supabase Auth).
 * Le mot de passe n'est jamais stocké par l'appli : Supabase en garde
 * seulement une empreinte chiffrée (hash bcrypt) et renvoie une session.
 */
export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) throw new Error(error.message);
  return data.session;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(error.message);
}

/** Session enregistrée dans le navigateur (tu restes connecté entre deux visites). */
export async function getSession() {
  const { data } = await supabase.auth.getSession();
  return data.session;
}

/** Prévient à chaque connexion / déconnexion. Renvoie une fonction pour arrêter l'écoute. */
export function onAuthChange(callback) {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => callback(session));
  return () => data.subscription.unsubscribe();
}
