import { useState, useEffect } from "react";
import "./App.css";

function readStorage(key, fallback) {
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
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function App() {
  const [users, setUsers] = useState(() =>
    readStorage("todo-users", [])
  );

  const [user, setUser] = useState(() => {
    const id = sessionStorage.getItem("todo-session");

    return readStorage("todo-users", []).find(
      (u) => u.id === id
    ) || null;
  });

  const [allTasks, setAllTasks] = useState(() =>
    readStorage("todo-tasks", [])
  );

  const [page, setPage] = useState("login");

  const [theme, setTheme] = useState(
    () => localStorage.getItem("todo-theme") || "light"
  );

  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [photo, setPhoto] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const [task, setTask] = useState("");
  const [filter, setFilter] = useState("all");

  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState("");

  useEffect(() => {
    localStorage.setItem("todo-tasks", JSON.stringify(allTasks));
  }, [allTasks]);

  useEffect(() => {
    localStorage.setItem("todo-theme", theme);
  }, [theme]);

  const themes = [
    { id: "light", name: "Light", color: "#6338e9" },
    { id: "dark", name: "Dark", color: "#818cf8" },
    { id: "ocean", name: "Ocean", color: "#0284c7" },
    { id: "forest", name: "Forest", color: "#16a34a" },
    { id: "rose", name: "Rose", color: "#db2777" },
  ];

  function changePage(nextPage) {
    setPage(nextPage);
    setMessage("");
    setPassword("");
    setPhoto("");
    setShowPassword(false);
    setProfileOpen(false);
  }

  function uploadPhoto(event) {
    const file = event.target.files[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setMessage("Choisissez une image JPG, PNG ou WEBP.");
      return;
    }

    if (file.size > 500 * 1024) {
      setMessage("La photo doit être inférieure à 500 Ko.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setPhoto(reader.result);
      setMessage("");
    };

    reader.readAsDataURL(file);
  }

  async function register(event) {
    event.preventDefault();

    const normalizedEmail = email.trim().toLowerCase();

    setMessage("");

    if (!name.trim()) {
      setMessage("Veuillez saisir votre nom.");
      return;
    }

    if (password.length < 6) {
      setMessage("Le mot de passe doit contenir 6 caractères minimum.");
      return;
    }

    if (users.some((u) => u.email === normalizedEmail)) {
      setMessage("Cette adresse email est déjà utilisée.");
      return;
    }

    setBusy(true);

    try {
      const salt = crypto.randomUUID();
      const passwordHash = await hashPassword(password, salt);

      const newUser = {
        id: crypto.randomUUID(),
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
        salt,
        photo,
      };

      const updatedUsers = [...users, newUser];

      localStorage.setItem(
        "todo-users",
        JSON.stringify(updatedUsers)
      );

      setUsers(updatedUsers);
      setPage("login");
      setPassword("");
      setMessage("Inscription réussie ! Vous pouvez vous connecter.");
    } catch {
      setMessage("Impossible d'enregistrer le compte.");
    } finally {
      setBusy(false);
    }
  }

  async function login(event) {
    event.preventDefault();

    setMessage("");
    setBusy(true);

    try {
      const foundUser = users.find(
        (u) => u.email === email.trim().toLowerCase()
      );

      if (!foundUser) {
        setMessage("Email ou mot de passe incorrect.");
        return;
      }

      const passwordHash = await hashPassword(
        password,
        foundUser.salt
      );

      if (passwordHash !== foundUser.passwordHash) {
        setMessage("Email ou mot de passe incorrect.");
        return;
      }

      sessionStorage.setItem("todo-session", foundUser.id);

      setUser(foundUser);
      setPassword("");
      setMessage("");
    } catch {
      setMessage("Erreur de connexion.");
    } finally {
      setBusy(false);
    }
  }

  function logout() {
    sessionStorage.removeItem("todo-session");

    setUser(null);
    setProfileOpen(false);
    setPage("login");
    setMessage("");
    setPassword("");
    setTask("");
    setFilter("all");
    setEditId(null);
  }

  const tasks = allTasks.filter(
    (item) => item.userId === user?.id
  );

  const completed = tasks.filter((item) => item.done).length;

  const pending = tasks.length - completed;

  const progress = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  const filteredTasks = tasks.filter((item) => {
    if (filter === "pending") return !item.done;
    if (filter === "completed") return item.done;
    return true;
  });

  function addTask(event) {
    event.preventDefault();

    if (!task.trim() || !user) return;

    const newTask = {
      id: crypto.randomUUID(),
      userId: user.id,
      title: task.trim(),
      done: false,
      date: new Date().toLocaleDateString("fr-FR"),
    };

    setAllTasks((old) => [newTask, ...old]);
    setTask("");
  }

  function toggleTask(id) {
    setAllTasks((old) =>
      old.map((item) =>
        item.id === id && item.userId === user.id
          ? { ...item, done: !item.done }
          : item
      )
    );
  }

  function deleteTask(id) {
    setAllTasks((old) =>
      old.filter(
        (item) => !(item.id === id && item.userId === user.id)
      )
    );
  }

  function startEdit(item) {
    setEditId(item.id);
    setEditText(item.title);
  }

  function saveEdit(id) {
    if (!editText.trim()) return;

    setAllTasks((old) =>
      old.map((item) =>
        item.id === id && item.userId === user.id
          ? { ...item, title: editText.trim() }
          : item
      )
    );

    setEditId(null);
    setEditText("");
  }

  function avatar(account) {
    return account?.photo ? (
      <img
        className="avatar"
        src={account.photo}
        alt="Photo de profil"
      />
    ) : (
      <span className="avatar avatar-letter">
        {account?.name?.charAt(0).toUpperCase() || "U"}
      </span>
    );
  }

  return (
    <div className={`app theme-${theme}`}>

      <header className="navbar">
        <div className="nav-left">

          <button
            className="icon-button"
            onClick={() => setMenuOpen(true)}
            aria-label="Ouvrir les thèmes"
          >
            ☰
          </button>

          <div className="brand">
            <span className="brand-icon">✓</span>
            To-Do App
          </div>

        </div>

        <div className="nav-right">

          <button
            className="icon-button"
            onClick={() =>
              setTheme(theme === "dark" ? "light" : "dark")
            }
            aria-label="Changer le thème"
          >
            {theme === "dark" ? "☀" : "☾"}
          </button>

          {user ? (
            <button
              className="profile-button"
              onClick={() => setProfileOpen(!profileOpen)}
              aria-label="Mon compte"
            >
              {avatar(user)}
            </button>
          ) : (
            <button
              className="outline-button"
              onClick={() =>
                changePage(page === "login" ? "register" : "login")
              }
            >
              {page === "login" ? "Inscription" : "Connexion"}
            </button>
          )}

        </div>
      </header>

      {menuOpen && (
        <div
          className="overlay"
          onClick={() => setMenuOpen(false)}
        >
          <aside
            className="sidebar"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="sidebar-title">
              <h2>Thèmes</h2>

              <button
                className="icon-button"
                onClick={() => setMenuOpen(false)}
              >
                ×
              </button>
            </div>

            <p>Personnalisez votre interface.</p>

            {themes.map((item) => (
              <button
                key={item.id}
                className={`theme-button ${
                  theme === item.id ? "selected" : ""
                }`}
                onClick={() => {
                  setTheme(item.id);
                  setMenuOpen(false);
                }}
              >
                <span
                  className="color-dot"
                  style={{ background: item.color }}
                />

                {item.name}

                {theme === item.id && <span>✓</span>}
              </button>
            ))}

          </aside>
        </div>
      )}

      {profileOpen && user && (
        <div className="profile-menu">

          <h4>MON COMPTE</h4>

          <div className="profile-info">
            {avatar(user)}

            <div>
              <strong>{user.name}</strong>
              <p>{user.email}</p>
            </div>
          </div>

          <hr />

          <button
            className="profile-action"
            onClick={() => {
              setProfileOpen(false);
              setMenuOpen(true);
            }}
          >
            ⚙ Paramètres
          </button>

          <button
            className="profile-action logout"
            onClick={logout}
          >
            ↪ Déconnexion
          </button>

        </div>
      )}

      {!user ? (

        <main className="auth-section">

          <div className="auth-card">

            <div className="auth-icon">
              {page === "login" ? "↪" : "+"}
            </div>

            <h1>
              {page === "login" ? "Connexion" : "Inscription"}
            </h1>

            <p className="subtitle">
              Organisez vos journées, simplement.
            </p>

            <form onSubmit={page === "login" ? login : register}>

              {page === "register" && (
                <div className="form-group">
                  <label>Nom complet</label>

                  <input
                    type="text"
                    placeholder="Votre nom complet"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    required
                  />
                </div>
              )}

              <div className="form-group">
                <label>Email</label>

                <input
                  type="email"
                  placeholder="exemple@gmail.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Mot de passe</label>

                <div className="password-field">

                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Votre mot de passe"
                    value={password}
                    onChange={(event) =>
                      setPassword(event.target.value)
                    }
                    required
                    minLength={6}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Afficher ou masquer le mot de passe"
                  >
                    {showPassword ? "Masquer" : "Afficher"}
                  </button>

                </div>
              </div>

              {page === "register" && (
                <div className="form-group">

                  <label>Photo de profil</label>

                  {photo && (
                    <img
                      className="photo-preview"
                      src={photo}
                      alt="Aperçu"
                    />
                  )}

                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={uploadPhoto}
                  />

                </div>
              )}

              {message && (
                <div className="message" role="status">
                  {message}
                </div>
              )}

              <button
                className="primary-button full-width"
                type="submit"
                disabled={busy}
              >
                {busy
                  ? "Chargement..."
                  : page === "login"
                    ? "Se connecter"
                    : "S'inscrire"}
              </button>

            </form>

            <div className="auth-bottom">

              {page === "login" ? (
                <>
                  Pas de compte ?{" "}
                  <button onClick={() => changePage("register")}>
                    Inscrivez-vous
                  </button>
                </>
              ) : (
                <>
                  Déjà un compte ?{" "}
                  <button onClick={() => changePage("login")}>
                    Connectez-vous
                  </button>
                </>
              )}

            </div>

          </div>

        </main>

      ) : (

        <main className="dashboard">

          <div className="dashboard-heading">

            <span className="eyebrow">TABLEAU DE BORD</span>

            <h1>Bonjour, {user.name} ! 👋</h1>

            <p>
              Organisez vos tâches et suivez votre progression.
            </p>

          </div>

          <div className="stats-grid">

            <div className="stat-card">
              <span className="stat-icon purple">☷</span>
              <p>Total des tâches</p>
              <h2>{tasks.length}</h2>
            </div>

            <div className="stat-card">
              <span className="stat-icon orange">◷</span>
              <p>En cours</p>
              <h2>{pending}</h2>
            </div>

            <div className="stat-card">
              <span className="stat-icon green">✓</span>
              <p>Terminées</p>
              <h2>{completed}</h2>
            </div>

          </div>

          <div className="progress-card">

            <div className="progress-heading">
              <strong>Votre progression</strong>
              <span>{progress}%</span>
            </div>

            <div className="progress-track">
              <div
                className="progress-value"
                style={{ width: `${progress}%` }}
              />
            </div>

            <p>
              {completed} tâche(s) terminée(s) sur {tasks.length}
            </p>

          </div>

          <section className="tasks-section">

            <div className="section-heading">
              <h2>Ma To-Do List</h2>
              <span>{tasks.length} tâches</span>
            </div>

            <form className="add-task" onSubmit={addTask}>

              <input
                type="text"
                value={task}
                placeholder="Nouvelle tâche..."
                onChange={(event) => setTask(event.target.value)}
                required
              />

              <button
                className="primary-button"
                type="submit"
              >
                + Ajouter
              </button>

            </form>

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

            <div className="task-list">

              {filteredTasks.length === 0 && (
                <div className="empty-state">

                  <span>☷</span>

                  <h3>Aucune tâche</h3>

                  <p>
                    {tasks.length === 0
                      ? "Ajoutez votre première tâche."
                      : "Aucune tâche dans cette catégorie."}
                  </p>

                </div>
              )}

              {filteredTasks.map((item) => (

                <article
                  className={`task-card ${item.done ? "completed" : ""}`}
                  key={item.id}
                >

                  <input
                    className="task-checkbox"
                    type="checkbox"
                    checked={item.done}
                    onChange={() => toggleTask(item.id)}
                    aria-label={`Terminer ${item.title}`}
                  />

                  <div className="task-content">

                    {editId === item.id ? (

                      <input
                        value={editText}
                        onChange={(event) =>
                          setEditText(event.target.value)
                        }
                        onKeyDown={(event) => {
                          if (event.key === "Enter") {
                            saveEdit(item.id);
                          }

                          if (event.key === "Escape") {
                            setEditId(null);
                          }
                        }}
                        autoFocus
                      />

                    ) : (

                      <h3>{item.title}</h3>

                    )}

                    <p>Ajoutée le {item.date}</p>

                  </div>

                  <div className="task-actions">

                    {editId === item.id ? (

                      <>

                        <button
                          className="edit-button"
                          onClick={() => saveEdit(item.id)}
                        >
                          Valider
                        </button>

                        <button
                          className="edit-button"
                          onClick={() => setEditId(null)}
                        >
                          Annuler
                        </button>

                      </>

                    ) : (

                      <button
                        className="edit-button"
                        onClick={() => startEdit(item)}
                      >
                        Modifier
                      </button>

                    )}

                    <button
                      className="delete-button"
                      onClick={() => deleteTask(item.id)}
                    >
                      Supprimer
                    </button>

                  </div>

                </article>

              ))}

            </div>

          </section>

        </main>

      )}

      <footer className="footer">

        <div className="footer-grid">

          <div>
            <h3>To-Do App</h3>
            <p>
              Gérez vos tâches efficacement et restez organisé
              chaque jour.
            </p>
          </div>

          <div>
            <h4>Liens utiles</h4>
            <p>Accueil</p>
            <p>À propos</p>
            <p>Contact</p>
          </div>

          <div>
            <h4>Ressources</h4>

            <a
              href="https://react.dev"
              target="_blank"
              rel="noreferrer"
            >
              Documentation React
            </a>

            <a
              href="https://vite.dev"
              target="_blank"
              rel="noreferrer"
            >
              Documentation Vite
            </a>
          </div>

          <div>
            <h4>Développé par</h4>
            <p>Youssef Bennouna</p>

            <a
              href="https://github.com/Youssef-B06"
              target="_blank"
              rel="noreferrer"
            >
              GitHub
            </a>
          </div>

        </div>

        <div className="footer-bottom">
          © 2026 To-Do App. Tous droits réservés.
          <br />
          TP Final React.js — Youssef Bennouna
        </div>

      </footer>

    </div>
  );
}

export default App;