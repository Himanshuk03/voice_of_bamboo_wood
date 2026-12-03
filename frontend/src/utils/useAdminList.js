import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

// Loads one admin list and remembers page, sort and search
export default function useAdminList(fetchThunk, key, defaults = {}) {
  const dispatch = useDispatch();
  const { rows, total, loading, error } = useSelector((s) => s.admin[key]);
  const [params, setParams] = useState({
    page: 1,
    limit: defaults.limit || 10,
    sort: defaults.sort || 'date',
    dir: defaults.dir || 'desc',
    search: '',
  });

  useEffect(() => {
    dispatch(fetchThunk(params));
  }, [dispatch, fetchThunk, params]);

  const update = (patch) => setParams((p) => ({ ...p, ...patch }));
  return { rows, total, loading, error, params, update };
}