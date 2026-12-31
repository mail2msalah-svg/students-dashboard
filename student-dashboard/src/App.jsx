
import { useEffect, useState } from "react";
import Navbar from "./components/Navbar.jsx";
import Dashboard from "./components/Dashboard.jsx";
import Footer from "./components/Footer.jsx";
import Auth from "./Auth.jsx";
import { supabase } from "./supabaseClient.js";
import "./App.css";
import PDFChat from "./components/PDFChat.jsx";

export default function App() {
  const [session, setSession] = useState(null);
  const [guest, setGuest] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setGuest(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleLogout() {
    await supabase.auth.signOut();
    setSession(null);
    setGuest(false);
  }

  if (loading) {
    return <h2>Loading...</h2>;
  }

  if (!session && !guest) {
    return <Auth onGuest={() => setGuest(true)} />;
  }

  return (
    <>
      <Navbar />

      <div className="auth-status">
        {session ? (
          <>
            <p>
              Welcome, {session.user.user_metadata?.full_name ||
                session.user.email}
            </p>
            <button onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <p>Guest Mode — View Only</p>
            <button onClick={() => setGuest(false)}>
              Login / Sign Up
            </button>
          </>
        )}
      </div>

      <Dashboard
        canManage={!!session}
        accessToken={session?.access_token}
      />
      <PDFChat />

      <Footer />
    </>
  );
}



