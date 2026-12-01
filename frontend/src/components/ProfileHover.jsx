// import { useDispatch, useSelector } from 'react-redux';
// import { Link, useNavigate } from 'react-router-dom';
// import { openLogin } from '../app/uiSlice';
// import { logout } from '../features/auth/authThunks';
// import { PROFILE_LINKS } from '../utils/navConfig';

// function Avatar({ user }) {
//   if (user?.avatar_url) {
//     return <img className="avatar" src={user.avatar_url} alt={user.name} />;
//   }
//   return (
//     <div className="avatar avatar-default">
//       <svg viewBox="0 0 24 24" width="60%" height="60%" fill="currentColor" aria-hidden="true">
//         <path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2c-4.4 0-8 2.2-8 5v1h16v-1c0-2.8-3.6-5-8-5Z" />
//       </svg>
//     </div>
//   );
// }

// export default function ProfileHover() {
//   const dispatch = useDispatch();
//   const navigate = useNavigate();
//   const { user } = useSelector((s) => s.auth);

//   if (!user) {
//     return (
//       <button className="profile-guest" onClick={() => dispatch(openLogin())}>
//         <Avatar />
//         <span className="profile-name">Login/Register</span>
//       </button>
//     );
//   }

//   const handleLogout = async () => {
//     await dispatch(logout());
//     navigate('/');
//   };

//   return (
//     <div className="profile-wrap" tabIndex={0}>
//       <div className="profile-trigger">
//         <Avatar user={user} />
//         <span className="profile-name">{user.name}</span>
//       </div>
//       <div className="profile-menu">
//         {(PROFILE_LINKS[user.role] || []).map((item) => (
//           <Link key={item.label} to={item.to}>
//             {item.label}
//           </Link>
//         ))}
//         <button onClick={handleLogout}>Logout</button>
//       </div>
//     </div>
//   );
// }



import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { openLogin } from '../app/uiSlice';
import { logout } from '../features/auth/authThunks';
import { PROFILE_LINKS } from '../utils/navConfig';

function Avatar({ user }) {
  if (user?.avatar_url) {
    return <img className="avatar" src={user.avatar_url} alt={user.name} />;
  }
  return (
    <div className="avatar avatar-default">
      <svg
        viewBox="0 0 24 24"
        width="60%"
        height="60%"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2c-4.4 0-8 2.2-8 5v1h16v-1c0-2.8-3.6-5-8-5Z" />
      </svg>
    </div>
  );
}

export default function ProfileHover() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const cartCount = useSelector((s) => s.cart.items.length);

  if (!user) {
    return (
      <button className="profile-guest" onClick={() => dispatch(openLogin())}>
        <Avatar />
        <span className="profile-name">Login/Register</span>
      </button>
    );
  }

  const handleLogout = async () => {
    await dispatch(logout());
    navigate('/');
  };

  return (
    <div className="profile-wrap" tabIndex={0}>
      <div className="profile-trigger">
        <Avatar user={user} />
        <span className="profile-name">{user.name}</span>
      </div>
      <div className="profile-menu">
        {(PROFILE_LINKS[user.role] || []).map((item) => (
          <Link key={item.label} to={item.to}>
            {item.label}
            {item.to === '/my-cart' && cartCount > 0 ? ` (${cartCount})` : ''}
          </Link>
        ))}
        <button onClick={handleLogout}>Logout</button>
      </div>
    </div>
  );
}