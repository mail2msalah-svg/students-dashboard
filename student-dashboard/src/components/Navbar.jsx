export default function Navbar() {
  return (
    <nav className="navbar">
      <a className="brand" href="#"><span className="brand-mark">E</span> EduTrack</a>
      <div className="nav-links">
        <a href="#">Dashboard</a>
        <a href="#students">Students</a>
        <a href="#footer">Contact</a>
      </div>
      <div className="nav-user"><span className="user-dot">A</span><span>Admin</span></div>
    </nav>
  );
}
