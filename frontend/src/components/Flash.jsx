import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { clearFlash } from '../app/uiSlice';

export default function Flash() {
  const dispatch = useDispatch();
  const flash = useSelector((s) => s.ui.flash);

  useEffect(() => {
    if (!flash) return undefined;
    const t = setTimeout(() => dispatch(clearFlash()), 5000);
    return () => clearTimeout(t);
  }, [flash, dispatch]);

  if (!flash) return null;
  const cls = flash.type === 'success' ? 'msg-success' : flash.type === 'info' ? 'msg-info' : 'msg-error';
  return <div className={`toast msg ${cls}`}>{flash.text}</div>;
}