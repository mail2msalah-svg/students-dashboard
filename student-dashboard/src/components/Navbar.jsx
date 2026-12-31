
export default function Navbar() {
  return (
    <nav className="navbar premium-navbar">

      <a className="brand premium-brand" href="#">
        <span className="brand-mark">E</span>
        <span>
          Edu<span className="brand-highlight">Track</span>
          <small>STUDENT PORTAL</small>
        </span>
      </a>

      <div className="nav-links">
        <a href="#">Dashboard</a>
        <a href="#students">Students</a>
        <a href="#footer">Contact</a>
      </div>

      <div className="nav-user premium-nav-user">
        <span className="user-dot">A</span>
        <span>
          Administrator
          <small>Management Portal</small>
        </span>
      </div>

    </nav>
  );
}

