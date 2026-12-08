import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ArrowUpRight, BookOpen, Menu, Moon, Sun, X, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "./session";
import { NewsletterForm } from "./newsletter-form";

export function Brand() { return <Link to="/" className="brand" aria-label="Kileleni home"><span className="brand-symbol"><BookOpen size={21} strokeWidth={2.4} /></span>Kileleni<span className="text-primary text-sm self-end mb-1">.</span></Link>; }
export function SiteHeader() {
  const { user } = useSession();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [menu, setMenu] = useState(false);
  const [dark, setDark] = useState(false);
  useEffect(() => { document.documentElement.classList.toggle("dark", dark); }, [dark]);
  const signOut = async () => { await queryClient.cancelQueries(); queryClient.clear(); await supabase.auth.signOut(); await navigate({ to: "/auth", replace: true }); };
  return <><header className="site-header"><div className="container flex items-center justify-between gap-5"><Brand /><nav className="desktop-nav flex items-center gap-8"><Link to="/courses" search={{}} className="nav-link" activeProps={{ className: "nav-link active" }}>Explore courses</Link><Link to="/paths" className="nav-link" activeProps={{ className: "nav-link active" }}>Paths</Link><Link to="/store" className="nav-link" activeProps={{ className: "nav-link active" }}>Store</Link><Link to="/blog" search={{}} className="nav-link" activeProps={{ className: "nav-link active" }}>Blog</Link><Link to="/about" className="nav-link" activeProps={{ className: "nav-link active" }}>Our story</Link><Link to="/dashboard" className="nav-link">My learning</Link></nav><div className="flex items-center gap-3"><Button variant="ghost" size="icon" title={dark ? "Light appearance" : "Dark appearance"} aria-label={dark ? "Light appearance" : "Dark appearance"} onClick={() => setDark(!dark)}>{dark ? <Sun /> : <Moon />}</Button>{user ? <><Button asChild variant="outline" className="hidden sm:inline-flex"><Link to="/dashboard">My classroom</Link></Button><Button variant="ghost" size="icon" title="Sign out" aria-label="Sign out" onClick={signOut}><LogOut /></Button></> : <><Button asChild variant="ghost" className="hidden sm:inline-flex"><Link to="/auth">Log in</Link></Button><Button asChild className="h-10 px-5"><Link to="/auth">Get started <ArrowUpRight /></Link></Button></>}<Button variant="ghost" size="icon" className="mobile-nav" aria-label="Toggle navigation" onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</Button></div></div></header>{menu && <nav className="container py-5 flex flex-col gap-5" onClick={() => setMenu(false)}><Link to="/courses" search={{}}>Explore courses</Link><Link to="/paths">Learning paths</Link><Link to="/store">Store</Link><Link to="/blog" search={{}}>Blog</Link><Link to="/about">Our story</Link><Link to="/dashboard">My learning</Link><Link to="/auth">Account</Link></nav>}</>;
}
export function SiteFooter() {
  return <footer className="site-footer"><div className="container"><div className="flex flex-col sm:flex-row justify-between gap-6"><div><Brand /><p className="text-sm text-muted-foreground mt-3">A little curiosity. A world of possibility.</p></div><div><nav className="flex flex-wrap gap-6 text-sm text-muted-foreground"><Link to="/courses" search={{}}>Explore courses</Link><Link to="/paths">Learning paths</Link><Link to="/store">Store</Link><Link to="/blog" search={{}}>Blog</Link><Link to="/about">Our story</Link><Link to="/verify">Verify a certificate</Link><Link to="/dashboard">My learning</Link></nav><NewsletterForm /></div></div><div className="border-t mt-7 pt-5 flex flex-wrap justify-between gap-3 text-xs text-muted-foreground"><span>© {new Date().getFullYear()} Kileleni. Keep growing.</span><span>Made for your next chapter.</span></div></div></footer>;
}