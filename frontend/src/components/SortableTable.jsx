import React from 'react';

const SortableTable = ({
  columns,
  data,
  sortBy,
  sortOrder,
  onSort,
  emptyMessage = 'No records found'
}) => {
  const handleHeaderClick = (column) => {
    if (column.sortable && onSort) {
      onSort(column.key);
    }
  };

  return (
    <div className="table-responsive">
      <table className="custom-table">
        <thead>
          <tr>
            {columns.map((col) => {
              const isSorted = sortBy === col.key;
              const classes = col.sortable ? 'sortable' : '';
              return (
                <th
                  key={col.key}
                  className={classes}
                  onClick={() => handleHeaderClick(col)}
                  style={{ width: col.width }}
                >
                  {col.label}
                  {col.sortable && (
                    <span className="sort-icon">
                      {isSorted ? (sortOrder === 'ASC' ? ' ▲' : ' ▼') : ' ↕'}
                    </span>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, index) => (
              <tr key={row.id || index}>
                {columns.map((col) => (
                  <td key={col.key}>
                    {col.render ? col.render(row, index) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default SortableTable;
