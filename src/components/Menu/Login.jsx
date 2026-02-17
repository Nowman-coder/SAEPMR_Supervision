import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { UserContext } from "../../UserContext";
import { supabase } from "../../api/supabaseClient";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const { user, profile } = useContext(UserContext);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      setError("Veuillez remplir tous les champs.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccessMessage("");

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        setError(authError.message || "Identifiants incorrects.");
        return;
      }

      if (data?.user) {
        setSuccessMessage(`Bienvenue !`);
        setTimeout(() => navigate("/"), 800);
      }
    } catch (err) {
      console.error("Erreur lors de la connexion :", err);
      setError("Une erreur est survenue. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-bg via-bg-secondary to-bg-tertiary px-4 py-12">
      <div className="w-full max-w-lg">
        {/* Alert Messages */}
        {error && (
          <div className="mb-6 bg-red-500/10 border border-red-500/50 text-red-500 p-4 rounded-lg backdrop-blur-sm">
            <p className="font-medium">{error}</p>
          </div>
        )}
        {successMessage && (
          <div className="mb-6 bg-green-500/10 border border-green-500/50 text-green-500 p-4 rounded-lg backdrop-blur-sm">
            <p className="font-medium">{successMessage}</p>
          </div>
        )}

        {/* Login Card */}
        <div className="p-8 bg-card border border-border rounded-2xl shadow-xl">
          <h1 className="mb-2 text-4xl font-bold text-text">Connexion</h1>
          <p className="mb-8 text-text-muted text-sm">
            Supervision PMove — Accès régulateur
          </p>

          {!user ? (
            <form onSubmit={handleLogin} className="space-y-6" noValidate>
              <div>
                <label className="block text-sm font-semibold text-text mb-2">
                  Adresse e-mail
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="votre@email.com"
                  className="w-full px-4 py-3 bg-bg-secondary border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary focus:outline-none text-text transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-text mb-2">
                  Mot de passe
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 bg-bg-secondary border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary focus:outline-none text-text transition-all"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 text-white bg-gradient-to-r from-primary to-accent rounded-lg font-semibold hover:shadow-xl transition-all duration-300 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Connexion..." : "Se connecter"}
              </button>
            </form>
          ) : (
            <div className="text-center py-8">
              <div className="text-5xl mb-4">👋</div>
              <h2 className="text-2xl font-bold mb-2 text-text">
                Bienvenue, {profile?.full_name || user.email}!
              </h2>
              <p className="text-text-secondary">Email : {user.email}</p>
              <button
                onClick={() => navigate("/")}
                className="mt-4 px-6 py-2 bg-primary text-white rounded-lg font-semibold hover:opacity-90 transition"
              >
                Aller au Dashboard
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;