import { useState, useEffect } from "react";
import "./App.css";

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

async function hashPassword(password, salt) {
  const encoder = new TextEncoder();

  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );

  const hash = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: encoder.encode(salt),
      iterations: 150000,
      hash: "SHA-256",
    },
    key,
    256
  );

  return Array.from(new Uint8Array(hash))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
}

const icons = {
  check: "M5 12l4 4L19 6",
  menu: "M4 6h16M4 12h16M4 18h16",
  moon: "M20 15a9 9 0 0 1-11-11 9 9 0 1 0 11 11Z",
  sun: "M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  list: "M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1",
  clock: "M12 6v6l4 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z",
  plus: "M12 5v14M5 12h14",
  edit: "m14 5 5 5M4 20l5-1L21 7l-5-5L4 14z",
  trash: "M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  eyeoff: "M3 3l18 18M10 5c7-1 12 7 12 7a17 17 0 0 1-4 4M6 6a17 17 0 0 0-4 6s4 7 10 7c2 0 3-.4 4-1",
  logout: "M10 17l5-5-5-5m5 5H2m11-9h7v18h-7",
  settings: "M4 7h16M4 17h16M8 4v6m8 4v6",
  close: "M6 6l12 12M18 6L6 18",
  search: "M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z",
  image: "M3 3h18v18H3zM3 17l6-6 4 4 3-3 5 5M16 7h.01",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  layers: "M12 2l10 5-10 5L2 7l10-5ZM2 12l10 5 10-5M2 17l10 5 10-5",
};

function Icon({ name, size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={icons[name] || icons.check} />
    </svg>
  );
}

const themes = [
  ["light", "Light", "#2563eb"],
  ["dark", "Midnight", "#172b4d"],
  ["ocean", "Ocean", "#0284c7"],
  ["forest", "Forest", "#16a34a"],
  ["rose", "Rose", "#db2777"],
];

function Avatar({ user }) {
  return user?.photo ? (
    <img className="avatar" src={user.photo} alt="Profil" />
  ) : (
    <span className="avatar initials">
      {user?.name?.split(" ").filter(Boolean).slice(0, 2)
        .map(s => s[0]).join("").toUpperCase() || "U"}
    </span>
  );
}

function Illustration() {
  return (
    <svg className="illustration" viewBox="0 0 360 300">
      <circle cx="180" cy="150" r="130" fill="none"
        stroke="#ffffff25" strokeWidth="1.5" />
      <circle cx="180" cy="150" r="108" fill="#ffffff10" />
      <circle cx="180" cy="150" r="80" fill="#ffffff10" />

      <g transform="rotate(-8 180 150)">
        <rect x="108" y="48" width="175" height="220"
          rx="18" fill="#091d49" opacity=".35" />
        <rect x="91" y="32" width="175" height="220"
          rx="18" fill="#f4f8ff" />

        <rect x="112" y="54" width="85" height="11"
          rx="5" fill="#193d79" />
        <rect x="112" y="74" width="115" height="6"
          rx="3" fill="#cbd9ef" />

        {[0, 1, 2].map(i => (
          <g key={i}>
            <rect x="112" y={100 + i * 43}
              width="27" height="27" rx="6"
              fill={i === 2 ? "#dce7f7" : "#3978f6"} />

            {i !== 2 && (
              <path
                d={`M118 ${113 + i * 43}l6 6 10-13`}
                fill="none"
                stroke="#fff"
                strokeWidth="3"
                strokeLinecap="round"
              />
            )}

            <rect x="151" y={104 + i * 43}
              width="91" height="7" rx="3"
              fill="#8da8ce" />

            <rect x="151" y={117 + i * 43}
              width="65" height="5" rx="2"
              fill="#d1def0" />
          </g>
        ))}
      </g>

      <circle cx="280" cy="224" r="38"
        fill="#3978f6" stroke="#193d79" strokeWidth="5" />

      <path d="M263 224l12 12 23-26"
        fill="none" stroke="white" strokeWidth="5"
        strokeLinecap="round" strokeLinejoin="round" />

      <path d="M40 65v26m-13-13h26M305 71v24m-12-12h24"
        stroke="#a8caff" strokeWidth="3" />

      <circle cx="48" cy="226" r="6" fill="#8db8ff" />
      <circle cx="299" cy="128" r="5" fill="#8db8ff" />
    </svg>
  );
}

function App() {
  const [users, setUsers] = useState(
    () => read("todo-users", [])
  );

  const [user, setUser] = useState(() =>
    read("todo-users", []).find(
      u => u.id === sessionStorage.getItem("todo-session")
    ) || null
  );

  const [tasks, setTasks] = useState(
    () => read("todo-tasks", [])
  );

  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem("todo-theme");
    return themes.some(t => t[0] === saved) ? saved : "light";
  });

  const [page, setPage] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [photo, setPhoto] = useState("");
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const [menu, setMenu] = useState(false);
  const [profile, setProfile] = useState(false);
  const [settings, setSettings] = useState(false);
  const [profileName, setProfileName] = useState("");

  const [sidebar, setSidebar] = useState(true);
  const [task, setTask] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState("");

  useEffect(() => {
    localStorage.setItem("todo-tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("todo-theme", theme);
  }, [theme]);

  function changePage(next) {
    setPage(next);
    setPassword("");
    setVisible(false);
    setPhoto("");
    setMessage("");
  }

  function selectPhoto(e) {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp", "image/gif"]
      .includes(file.type)) {
      setMessage("Format d'image non autorisé.");
      return;
    }

    if (file.size > 500 * 1024) {
      setMessage("Photo : 500 Ko maximum.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setPhoto(reader.result);
      setMessage("");
    };

    reader.onerror = () =>
      setMessage("Impossible de lire cette image.");

    reader.readAsDataURL(file);
  }

  function saveUsers(next) {
    localStorage.setItem("todo-users", JSON.stringify(next));
    setUsers(next);
  }

  async function authenticate(e) {
    e.preventDefault();
    setBusy(true);
    setMessage("");

    const address = email.trim().toLowerCase();

    try {
      if (page === "register") {
        if (!name.trim() || password.length < 6) {
          setMessage("Nom et mot de passe de 6 caractères minimum requis.");
          return;
        }

        if (users.some(u => u.email === address)) {
          setMessage("Cette adresse email est déjà utilisée.");
          return;
        }

        const salt = crypto.randomUUID();

        const account = {
          id: crypto.randomUUID(),
          name: name.trim(),
          email: address,
          passwordHash: await hashPassword(password, salt),
          salt,
          photo,
        };

        saveUsers([...users, account]);
        changePage("login");
        setMessage("Compte créé avec succès ! Connectez-vous.");
      } else {
        const account = users.find(u => u.email === address);

        if (!account) {
          setMessage("Email ou mot de passe incorrect.");
          return;
        }

        if (!account.salt) {
          setMessage("Ce compte utilise un format incompatible.");
          return;
        }

        const hash = await hashPassword(password, account.salt);

        if (hash !== account.passwordHash) {
          setMessage("Email ou mot de passe incorrect.");
          return;
        }

        sessionStorage.setItem("todo-session", account.id);
        setUser(account);
        setPassword("");
        setVisible(false);
        setMessage("");
      }
    } catch {
      setMessage("Une erreur est survenue.");
    } finally {
      setBusy(false);
    }
  }

  function logout() {
    sessionStorage.removeItem("todo-session");
    setUser(null);
    setProfile(false);
    setSettings(false);
    setMenu(false);
    setEditId(null);
    setTask("");
    setSearch("");
    setFilter("all");
    changePage("login");
  }

  function openSettings() {
    setProfile(false);
    setProfileName(user.name);
    setPhoto(user.photo || "");
    setMessage("");
    setSettings(true);
  }

  function saveProfile(e) {
    e.preventDefault();

    if (!profileName.trim()) return;

    try {
      const updated = {
        ...user,
        name: profileName.trim(),
        photo,
      };

      saveUsers(users.map(u =>
        u.id === updated.id ? updated : u
      ));

      setUser(updated);
      setSettings(false);
    } catch {
      setMessage("Impossible d'enregistrer le profil.");
    }
  }

  const myTasks = tasks.filter(t => t.userId === user?.id);
  const completed = myTasks.filter(t => t.done).length;
  const pending = myTasks.length - completed;

  const progress = myTasks.length
    ? Math.round(completed / myTasks.length * 100)
    : 0;

  const filteredTasks = myTasks.filter(t =>
    (filter === "all" ||
      (filter === "completed" ? t.done : !t.done)) &&
    t.title.toLowerCase().includes(search.toLowerCase().trim())
  );

  function addTask(e) {
    e.preventDefault();

    if (!task.trim() || !user) return;

    setTasks(old => [
      {
        id: crypto.randomUUID(),
        userId: user.id,
        title: task.trim(),
        done: false,
        date: new Date().toLocaleDateString("fr-FR"),
      },
      ...old,
    ]);

    setTask("");
    setFilter("all");
    setSearch("");
  }

  function toggleTask(id) {
    setTasks(old => old.map(t =>
      t.id === id && t.userId === user.id
        ? { ...t, done: !t.done }
        : t
    ));
  }

  function deleteTask(id) {
    setTasks(old => old.filter(t =>
      !(t.id === id && t.userId === user.id)
    ));

    if (editId === id) setEditId(null);
  }

  function saveEdit(id) {
    if (!editText.trim()) return;

    setTasks(old => old.map(t =>
      t.id === id && t.userId === user.id
        ? { ...t, title: editText.trim() }
        : t
    ));

    setEditId(null);
    setEditText("");
  }

  function toggleTheme() {
    setTheme(theme === "dark" ? "light" : "dark");
  }

  return (
    <div className={`app theme-${theme}`}>
      <header className="navbar">
        <div className="nav-left">
          <button
            className="nav-icon"
            aria-label="Menu"
            onClick={() =>
              user ? setSidebar(!sidebar) : setMenu(true)
            }
          >
            <Icon name="menu" />
          </button>

          <div className="brand">
            <span className="brand-icon">
              <Icon name="list" size={24} />
            </span>
            Task<span>Space.</span>
          </div>
        </div>

        <div className="nav-right">
          <button
            className="nav-icon"
            onClick={toggleTheme}
            aria-label="Changer le mode"
          >
            <Icon name={theme === "dark" ? "sun" : "moon"} />
          </button>

          {user ? (
            <button
              className="avatar-button"
              onClick={() => setProfile(!profile)}
              aria-label="Mon compte"
            >
              <Avatar user={user} />
            </button>
          ) : (
            <button
              className="nav-outline"
              disabled={busy}
              onClick={() =>
                changePage(page === "login" ? "register" : "login")
              }
            >
              {page === "login" ? "Inscription" : "Connexion"}
            </button>
          )}
        </div>
      </header>

      {menu && (
        <div className="overlay" onClick={() => setMenu(false)}>
          <aside
            className="theme-drawer"
            onClick={e => e.stopPropagation()}
          >
            <div className="section-heading">
              <h2>Personnalisation</h2>

              <button
                className="icon-button"
                onClick={() => setMenu(false)}
                aria-label="Fermer"
              >
                <Icon name="close" />
              </button>
            </div>

            <p className="muted">Choisissez votre thème préféré.</p>

            {themes.map(([id, label, color]) => (
              <button
                key={id}
                className={`theme-option ${
                  theme === id ? "selected" : ""
                }`}
                onClick={() => {
                  setTheme(id);
                  setMenu(false);
                }}
              >
                <span className="color-dot"
                  style={{ background: color }} />

                {label}

                {theme === id && <Icon name="check" />}
              </button>
            ))}
          </aside>
        </div>
      )}

      {user && profile && (
        <div className="profile-menu">
          <div className="profile-info">
            <Avatar user={user} />

            <div>
              <strong>{user.name}</strong>
              <p>{user.email}</p>
            </div>
          </div>

          <button onClick={openSettings}>
            <Icon name="settings" /> Paramètres
          </button>

          <button className="danger" onClick={logout}>
            <Icon name="logout" /> Déconnexion
          </button>
        </div>
      )}

      {!user ? (
        <main className="auth-section">
          <div className="auth-container">
            <section className="auth-visual">
              <span className="visual-label">
                YOUR PRODUCTIVITY SPACE
              </span>

              <Illustration />

              <h1>Organisez votre réussite.</h1>

              <p>
                Un espace simple pour gérer vos tâches
                et atteindre vos objectifs.
              </p>

              <div className="visual-feature">
                <Icon name="check" />
                Simple, rapide et efficace.
              </div>
            </section>

            <section className="auth-form">
              <div className="form-logo">
                <Icon name="list" size={27} />
              </div>

              <span className="eyebrow">VOTRE ESPACE PERSONNEL</span>

              <h2>
                {page === "login" ? "Bon retour !" : "Bienvenue !"}
              </h2>

              <p className="muted">
                {page === "login"
                  ? "Connectez-vous à votre compte."
                  : "Créez votre nouvel espace de travail."}
              </p>

              <form onSubmit={authenticate}>
                {page === "register" && (
                  <label>
                    Nom complet
                    <input
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="Votre nom complet"
                      autoComplete="name"
                      required
                    />
                  </label>
                )}

                <label>
                  Adresse email
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="exemple@gmail.com"
                    autoComplete="email"
                    required
                  />
                </label>

                <label>
                  Mot de passe

                  <span className="password-box">
                    <input
                      type={visible ? "text" : "password"}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="Votre mot de passe"
                      minLength={6}
                      autoComplete={
                        page === "login"
                          ? "current-password"
                          : "new-password"
                      }
                      required
                    />

                    <button
                      type="button"
                      className="icon-button"
                      onClick={() => setVisible(!visible)}
                      aria-label="Afficher ou masquer le mot de passe"
                    >
                      <Icon name={visible ? "eyeoff" : "eye"} />
                    </button>
                  </span>
                </label>

                {page === "register" && (
                  <label className="upload-box">
                    {photo ? (
                      <img src={photo}
                        className="photo-preview"
                        alt="Aperçu du profil" />
                    ) : (
                      <Icon name="image" size={30} />
                    )}

                    <strong>Photo de profil</strong>
                    <small>Facultative · 500 Ko maximum</small>

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={selectPhoto}
                    />
                  </label>
                )}

                {message && (
                  <p className="message" role="status">
                    {message}
                  </p>
                )}

                <button
                  className="primary-button full"
                  type="submit"
                  disabled={busy}
                >
                  {busy
                    ? "Chargement..."
                    : page === "login"
                      ? "Se connecter"
                      : "Créer un compte"}

                  <Icon name="arrow" size={18} />
                </button>
              </form>

              <div className="switch-page">
                {page === "login"
                  ? "Pas encore de compte ?"
                  : "Déjà inscrit ?"}

                <button
                  disabled={busy}
                  onClick={() =>
                    changePage(page === "login" ? "register" : "login")
                  }
                >
                  {page === "login"
                    ? "Inscrivez-vous"
                    : "Connectez-vous"}
                </button>
              </div>
            </section>
          </div>
        </main>
      ) : (
        <div className="workspace">
          {sidebar && (
            <aside className="sidebar">
              <div className="sidebar-user">
                <Avatar user={user} />

                <div>
                  <strong>{user.name}</strong>
                  <p>Mon espace personnel</p>
                </div>
              </div>

              <span className="sidebar-label">NAVIGATION</span>

              {[
                ["all", "Tableau de bord", "grid"],
                ["pending", "En cours", "clock"],
                ["completed", "Terminées", "check"],
              ].map(([id, label, icon]) => (
                <button
                  key={id}
                  className={filter === id ? "active" : ""}
                  onClick={() => setFilter(id)}
                >
                  <Icon name={icon} size={19} />
                  {label}
                </button>
              ))}

              <span className="sidebar-label">PRÉFÉRENCES</span>

              <button onClick={() => setMenu(true)}>
                <Icon name="settings" /> Thèmes
              </button>

              <button onClick={openSettings}>
                <Icon name="image" /> Mon profil
              </button>

              <button className="sidebar-logout" onClick={logout}>
                <Icon name="logout" /> Déconnexion
              </button>
            </aside>
          )}

          <main className="dashboard">
            <div className="breadcrumb">
              Mon espace / Tableau de bord
            </div>

            <section className="hero">
              <div>
                <span>VOTRE PRODUCTIVITÉ</span>
                <h1>Bonjour, {user.name} !</h1>
                <p>Une journée, de nouveaux objectifs.</p>
              </div>

              <svg className="hero-art" viewBox="0 0 160 140">
                <circle cx="76" cy="72" r="63" fill="#ffffff10" />
                <circle cx="76" cy="72" r="45" fill="#ffffff12"
                  stroke="#8db8ff" strokeWidth="2" />
                <circle cx="76" cy="72" r="27" fill="#3978f6" />
                <circle cx="76" cy="72" r="12" fill="#8db8ff" />
                <path d="M76 72L132 16m-24 0h24v24"
                  fill="none" stroke="white" strokeWidth="5"
                  strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </section>

            <div className="stats-grid">
              {[
                ["Total des tâches", myTasks.length, "layers", "blue"],
                ["En cours", pending, "clock", "orange"],
                ["Terminées", completed, "check", "green"],
              ].map(([label, value, icon, color]) => (
                <div className="stat-card" key={label}>
                  <div className={`stat-icon ${color}`}>
                    <Icon name={icon} size={24} />
                  </div>

                  <p>{label}</p>
                  <h2>{value}</h2>
                </div>
              ))}
            </div>

            <section className="progress-card">
              <div className="section-heading">
                <div>
                  <h3>Votre progression</h3>
                  <p className="muted">Suivi de vos objectifs</p>
                </div>

                <strong className="percentage">{progress}%</strong>
              </div>

              <div
                className="progress-track"
                role="progressbar"
                aria-label="Progression"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div style={{ width: `${progress}%` }} />
              </div>

              <p className="muted">
                {completed} tâche(s) terminée(s) sur {myTasks.length}
              </p>
            </section>

            <section className="tasks-section">
              <div className="section-heading">
                <div>
                  <h2>Ma To-Do List</h2>
                  <p className="muted">Gérez vos tâches quotidiennes.</p>
                </div>

                <span className="task-count">
                  {myTasks.length} tâches
                </span>
              </div>

              <form className="add-task" onSubmit={addTask}>
                <input
                  placeholder="Nouvelle tâche..."
                  value={task}
                  onChange={e => setTask(e.target.value)}
                  required
                />

                <button className="primary-button">
                  <Icon name="plus" /> Ajouter
                </button>
              </form>

              <div className="toolbar">
                <div className="filters">
                  {[
                    ["all", "Toutes"],
                    ["pending", "En cours"],
                    ["completed", "Terminées"],
                  ].map(([id, label]) => (
                    <button
                      key={id}
                      className={filter === id ? "active" : ""}
                      onClick={() => setFilter(id)}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="search">
                  <Icon name="search" size={17} />

                  <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Rechercher..."
                  />
                </div>
              </div>

              <div className="task-list">
                {filteredTasks.length === 0 && (
                  <div className="empty-state">
                    <div className="empty-icon">
                      <Icon name="list" size={32} />
                    </div>
                    <h3>Aucune tâche</h3>
                    <p>Ajoutez une tâche ou modifiez vos filtres.</p>
                  </div>
                )}

                {filteredTasks.map(item => (
                  <article
                    key={item.id}
                    className={`task-card ${item.done ? "done" : ""}`}
                  >
                    <input
                      type="checkbox"
                      checked={item.done}
                      onChange={() => toggleTask(item.id)}
                      aria-label={`Terminer ${item.title}`}
                    />

                    <div className="task-content">
                      {editId === item.id ? (
                        <input
                          value={editText}
                          onChange={e => setEditText(e.target.value)}
                          onKeyDown={e => {
                            if (e.key === "Enter") saveEdit(item.id);
                            if (e.key === "Escape") setEditId(null);
                          }}
                          autoFocus
                        />
                      ) : (
                        <h3>{item.title}</h3>
                      )}

                      <p>Ajoutée le {item.date}</p>
                    </div>

                    <span className={`status ${
                      item.done ? "success" : "waiting"
                    }`}>
                      {item.done ? "Terminée" : "En cours"}
                    </span>

                    <div className="task-actions">
                      {editId === item.id ? (
                        <>
                          <button
                            className="action edit"
                            onClick={() => saveEdit(item.id)}
                            title="Enregistrer"
                          >
                            <Icon name="check" size={18} />
                          </button>

                          <button
                            className="action edit"
                            onClick={() => setEditId(null)}
                            title="Annuler"
                          >
                            <Icon name="close" size={18} />
                          </button>
                        </>
                      ) : (
                        <button
                          className="action edit"
                          title="Modifier"
                          onClick={() => {
                            setEditId(item.id);
                            setEditText(item.title);
                          }}
                        >
                          <Icon name="edit" size={17} />
                        </button>
                      )}

                      <button
                        className="action delete"
                        title="Supprimer"
                        onClick={() => deleteTask(item.id)}
                      >
                        <Icon name="trash" size={17} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </main>
        </div>
      )}

      {settings && user && (
        <div className="overlay modal-overlay"
          onClick={() => setSettings(false)}>

          <form className="modal"
            onClick={e => e.stopPropagation()}
            onSubmit={saveProfile}>

            <div className="section-heading">
              <h2>Mon profil</h2>

              <button
                type="button"
                className="icon-button"
                onClick={() => setSettings(false)}
                aria-label="Fermer"
              >
                <Icon name="close" />
              </button>
            </div>

            <label>
              Nom complet
              <input
                value={profileName}
                onChange={e => setProfileName(e.target.value)}
                required
              />
            </label>

            <label>
              Adresse email
              <input value={user.email} readOnly />
            </label>

            <label className="upload-box">
              {photo ? (
                <img src={photo} className="photo-preview"
                  alt="Aperçu" />
              ) : (
                <Icon name="image" size={30} />
              )}

              <strong>Changer la photo</strong>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={selectPhoto}
              />
            </label>

            <button
              type="button"
              className="remove-photo"
              onClick={() => setPhoto("")}
            >
              Retirer la photo
            </button>

            {message && <p className="message">{message}</p>}

            <button className="primary-button full">
              Enregistrer
            </button>
          </form>
        </div>
      )}

      <footer className="footer">
        <div className="footer-grid">
          <div>
            <h3>TaskSpace.</h3>
            <p>Organisez votre quotidien efficacement.</p>
          </div>

          <div>
            <h4>Ressources</h4>
            <a href="https://react.dev" target="_blank"
              rel="noreferrer">Documentation React</a>
            <a href="https://vite.dev" target="_blank"
              rel="noreferrer">Documentation Vite</a>
          </div>

          <div>
            <h4>Développé par</h4>
            <p>Youssef Bennouna</p>
            <a href="https://github.com/Youssef-B06/tp-final"
              target="_blank" rel="noreferrer">GitHub</a>
          </div>
        </div>

        <div className="footer-bottom">
          © 2026 TaskSpace — TP Final React.js
        </div>
      </footer>
    </div>
  );
}

export default App;