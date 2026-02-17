import React, { useState, useContext, useEffect } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { FiBell, FiUser, FiSettings, FiMap, FiActivity, FiAlertTriangle, FiUsers, FiChevronDown, FiLogOut, FiBarChart2 } from "react-icons/fi";
import { MdTransferWithinAStation } from "react-icons/md";
import pMoveLogo from "../../images/logo/PMoveLogoSANSTITRE.png";
import { UserContext } from "../../UserContext";
import { fetchUnreadNotifications, markNotificationRead } from "../../services/supervisionService";

const SupervisionLayout = () => {
  const [network, setNetwork] = useState("Tous");
  const [networkOpen, setNetworkOpen] = useState(false);
  const [showAlerts, setShowAlerts] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const { user, profile, signOut } = useContext(UserContext);
  const navigate = useNavigate();

  // ── Notifications en temps réel ──
  const [alerts, setAlerts] = useState([]);
  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const notifs = await fetchUnreadNotifications();
        if (mounted) {
          setAlerts(
            notifs.map((n) => ({
              id: n.id,
              title: n.title,
              network: n.type || "—",
              time: new Date(n.created_at).toLocaleTimeString("fr-FR", {
                hour: "2-digit",
                minute: "2-digit",
              }),
              description: n.body || "",
              owner: "",
            }))
          );
        }
      } catch {
        // Silently ignore if no auth
      }
    };
    load();
    const interval = setInterval(load, 30_000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [user]);

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error("Erreur lors de la déconnexion :", error);
    } finally {
      setShowProfileMenu(false);
      navigate("/login");
    }
  };

  const navItems = [
    { label: "Vue réseau", to: "/", icon: <FiMap /> },
    { label: "Planning", to: "/missions", icon: <FiActivity /> },
    { label: "Correspondances à risque", to: "/correspondances", icon: <MdTransferWithinAStation /> },
    { label: "Agents terrain", to: "/agents", icon: <FiUsers /> },
    { label: "Analytics", to: "/analytics", icon: <FiBarChart2 /> },
    { label: "Alertes & incidents", to: "/alertes", icon: <FiAlertTriangle /> },
  ];

  const networks = ["Tous", "RATP", "SNCF", "Air France"];


  return (
    <div className="min-h-screen bg-bg text-text font-inter">
      <header className="fixed top-0 left-0 right-0 h-16 bg-bg-secondary border-b border-border flex items-center justify-between px-6 z-40">
        <div className="flex items-center gap-3">
          <img
            src={pMoveLogo}
            alt="PMove"
            className="w-10 h-10 object-contain"
          />
          <h1 className="text-xl md:text-2xl font-semibold">
            <span className="text-text-muted">Supervision</span>{" "}
            <span className="text-text">PMove</span>
          </h1>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative">
            <div
              className="flex items-center gap-2 bg-bg-tertiary border border-border rounded-xl px-5 py-2"
              tabIndex={0}
              onBlur={() => setNetworkOpen(false)}
            >
              <span className="text-sm text-text-muted">Réseau :</span>
              <button
                type="button"
                onClick={() => setNetworkOpen((prev) => !prev)}
                className="flex items-center gap-2 text-sm font-semibold text-text"
              >
                {network}
                <FiChevronDown className="text-text-muted" />
              </button>
            </div>
            {networkOpen && (
              <div className="absolute right-0 mt-2 w-44 rounded-2xl bg-bg-secondary border border-border shadow-lg p-2 z-50">
                {networks.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => {
                      setNetwork(item);
                      setNetworkOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-sm transition ${
                      item === network
                        ? "bg-primary/15 text-primary"
                        : "text-text-secondary hover:bg-bg-tertiary"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="relative">
            <button
              onClick={() => setShowAlerts((prev) => !prev)}
              className="w-10 h-10 rounded-xl bg-warning/15 flex items-center justify-center text-warning transition"
            >
              <FiAlertTriangle />
              {alerts.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-warning text-white text-xs flex items-center justify-center">
                  {alerts.length}
                </span>
              )}
            </button>
            {showAlerts && (
              <div className="absolute right-0 mt-3 w-80 bg-bg-secondary rounded-none shadow-lg p-4 z-50">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold">Alertes récentes</h3>
                  <button
                    className="text-xs text-text-muted"
                    onClick={() => setShowAlerts(false)}
                  >
                    Fermer
                  </button>
                </div>
                <div className="space-y-3">
                  {alerts.map((alert) => (
                    <div key={alert.id} className="p-3 rounded-none bg-bg-tertiary">
                      <div className="flex items-center gap-2">
                        <FiAlertTriangle className="text-warning" />
                        <p className="text-sm font-semibold">{alert.title}</p>
                      </div>
                      <p className="text-xs text-text-muted">
                        {alert.network} — {alert.time}
                      </p>
                      <p className="text-xs text-text-secondary mt-1">
                        {alert.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="relative">
            <button
              onClick={() => setShowProfileMenu((prev) => !prev)}
              className="w-10 h-10 rounded-xl bg-bg-tertiary border border-border flex items-center justify-center hover:border-primary transition"
            >
              <FiUser />
            </button>
            {showProfileMenu && (
              <div className="absolute right-0 mt-3 w-72 bg-bg-secondary border border-border rounded-2xl shadow-lg p-4 z-50">
                <div className="mb-3">
                  <p className="text-sm font-semibold">Profil</p>
                  <p className="text-xs text-text-muted">
                    {user ? `Connecté : ${profile?.full_name || user.email || "Utilisateur"}` : "Connectez-vous pour accéder au profil."}
                  </p>
                  {profile?.role && (
                    <p className="text-xs text-primary mt-0.5 font-medium capitalize">
                      Rôle : {profile.role}
                    </p>
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  {!user ? (
                    <NavLink
                      to="/login"
                      className="px-4 py-2 rounded-xl bg-primary text-white text-sm font-semibold text-center hover:opacity-90"
                      onClick={() => setShowProfileMenu(false)}
                    >
                      Se connecter
                    </NavLink>
                  ) : (
                    <button
                      type="button"
                      className="px-4 py-2 rounded-xl bg-bg-tertiary border border-border text-sm font-semibold text-text-secondary hover:border-primary"
                      onClick={handleLogout}
                    >
                      Se déconnecter
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <aside className="fixed top-16 left-0 bottom-0 w-64 bg-bg-secondary border-r border-border px-4 py-6 flex flex-col gap-2">
        {navItems.map((item) => (
          <NavLink
            key={item.label}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition ${
                isActive
                  ? "bg-primary/15 text-primary border border-primary/40"
                  : "text-text-secondary hover:bg-bg-tertiary"
              }`
            }
          >
            <span className="text-lg">{item.icon}</span>
            <span className="text-sm font-medium">{item.label}</span>
          </NavLink>
        ))}

        <div className="mt-auto pt-4 border-t border-border">
          <NavLink
            to="/login"
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition mb-2 ${
                isActive
                  ? "bg-primary/15 text-primary border border-primary/40"
                  : "text-text-secondary hover:bg-bg-tertiary"
              }`
            }
          >
            <span className="text-lg"><FiUser /></span>
            <span className="text-sm font-medium">{user ? (profile?.full_name || "Profil") : "Connexion"}</span>
          </NavLink>
          <NavLink
            to="/parametres"
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition ${
                isActive
                  ? "bg-primary/15 text-primary border border-primary/40"
                  : "text-text-secondary hover:bg-bg-tertiary"
              }`
            }
          >
            <span className="text-lg"><FiSettings /></span>
            <span className="text-sm font-medium">Paramètres</span>
          </NavLink>
        </div>
      </aside>

      <main className="pl-64 pt-20 pb-8">
        <Outlet context={{ network, alerts }} />
      </main>
    </div>
  );
};

export default SupervisionLayout;
