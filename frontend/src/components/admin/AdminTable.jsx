import ListToolbar from './ListToolbar';
import Pager from './Pager';

// columns: [{ label, sort?: 'name' | 'date' ..., render: (row, serialNo) => node }]
export default function AdminTable({ columns, list, searchPlaceholder, emptyText = 'Nothing to show yet.' }) {
  const { rows, total, loading, error, params, update } = list;
  const base = (params.page - 1) * params.limit;

  const toggle = (key) =>
    update({ sort: key, dir: params.sort === key && params.dir === 'asc' ? 'desc' : 'asc', page: 1 });

  return (
    <div>
      <ListToolbar
        search={params.search}
        onSearch={(text) => update({ search: text, page: 1 })}
        placeholder={searchPlaceholder || 'Search...'}
      />
      {error && <p className="msg msg-error">{error}</p>}

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              {columns.map((c) => (
                <th key={c.label}>
                  {c.sort ? (
                    <button type="button" className="th-sort" onClick={() => toggle(c.sort)}>
                      {c.label}
                      <span className="sort-arrow">
                        {params.sort === c.sort ? (params.dir === 'asc' ? ' ▲' : ' ▼') : ' ↕'}
                      </span>
                    </button>
                  ) : (
                    c.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={row.id}>
                <td>{base + i + 1}</td>
                {columns.map((c) => (
                  <td key={c.label}>{c.render(row, base + i + 1)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {loading && rows.length === 0 && <p>Loading...</p>}
      {!loading && rows.length === 0 && <p>{emptyText}</p>}
      <Pager page={params.page} limit={params.limit} total={total} onPage={(page) => update({ page })} />
    </div>
  );
}