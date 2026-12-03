// import { useState } from 'react';
// import { Link, NavLink } from 'react-router-dom';
// import { useDispatch, useSelector } from 'react-redux';
// import { openDemo } from '../app/uiSlice';
// import ProfileHover from './ProfileHover';
// import { MENU_LINKS } from '../utils/navConfig';

// export default function Navbar() {
//   const dispatch = useDispatch();
//   const { user } = useSelector((s) => s.auth);
//   const [open, setOpen] = useState(false);

//   const role = user?.role || 'GUEST';
//   const links = MENU_LINKS[role] || MENU_LINKS.GUEST;

//   const renderLink = (item, className, after) =>
//     item.action === 'demo' ? (
//       <button
//         key={item.label}
//         className={className}
//         onClick={() => {
//           dispatch(openDemo());
//           if (after) after();
//         }}
//       >
//         {item.label}
//       </button>
//     ) : (
//       <NavLink key={item.label} to={item.to} end className={className} onClick={after}>
//         {item.label}
//       </NavLink>
//     );

//   return (
//     <header className="navbar">
//       <div className="nav-left">
//         <div
//           className="hamburger-wrap"
//           onMouseEnter={() => setOpen(true)}
//           onMouseLeave={() => setOpen(false)}
//         >
//           <button className="hamburger" onClick={() => setOpen(!open)} aria-label="Menu">
//             <span />
//             <span />
//             <span />
//           </button>
//           {open && (
//             <div className="drawer">
//               {links.map((item) => renderLink(item, 'drawer-link', () => setOpen(false)))}
//             </div>
//           )}
//         </div>

//         <Link to="/" className="brand">
//           Voice of Bamboo Wood
//         </Link>
//         {user && <span className="role-badge">{user.role.toLowerCase()}</span>}
//       </div>

//       <nav className="nav-links">{links.map((item) => renderLink(item, 'nav-link'))}</nav>

//       <ProfileHover />
//     </header>
//   );
// }




import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { openDemo, openLogin } from '../app/uiSlice';
import ProfileHover from './ProfileHover';
import { MENU_LINKS } from '../utils/navConfig';

export default function Navbar() {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const [open, setOpen] = useState(false);

  const role = user?.role || 'GUEST';
  const links = MENU_LINKS[role] || MENU_LINKS.GUEST;

  const renderLink = (item, className, after) => {
    if (item.action) {
      const run = () => {
        if (item.action === 'demo') dispatch(openDemo());
        if (item.action === 'seller') dispatch(openLogin('SELLER'));
        if (after) after();
      };
      return (
        <button key={item.label} className={className} onClick={run}>
          {item.label}
        </button>
      );
    }
    return (
      <NavLink key={item.label} to={item.to} end className={className} onClick={after}>
        {item.label}
      </NavLink>
    );
  };

  return (
    <header className="navbar">
      <div className="nav-left">
        <div
          className="hamburger-wrap"
          onMouseEnter={() => setOpen(true)}
          onMouseLeave={() => setOpen(false)}
        >
          <button className="hamburger" onClick={() => setOpen(!open)} aria-label="Menu">
            <span />
            <span />
            <span />
          </button>
          {open && (
            <div className="drawer">
              {links.map((item) => renderLink(item, 'drawer-link', () => setOpen(false)))}
            </div>
          )}
        </div>
        <Link to={role === "ADMIN" ? "/admin/demos" : "/"} className="brand">
          Voice of Bamboo Wood
        </Link>
        {user && <span className="role-badge">{user.role.toLowerCase()}</span>}
      </div>
      <nav className="nav-links">
        {links.map((item) => renderLink(item, 'nav-link'))}
      </nav>
      <ProfileHover />
    </header>
  );
}