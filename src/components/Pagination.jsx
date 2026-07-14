import Button from './Button'

export default function Pagination({ meta, onPageChange }) {
  if (!meta || meta.total_pages <= 1) return null

  const { page, total_pages: totalPages, total_count: totalCount } = meta

  return (
    <div className="pagination">
      <span>
        Page {page} of {totalPages} · {totalCount} total
      </span>
      <div className="pagination-controls">
        <Button
          variant="secondary"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  )
}
