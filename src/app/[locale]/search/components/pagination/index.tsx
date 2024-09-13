import { Icon } from "@/app/[locale]/components/icon";

interface P {
  setLimit: (val: number) => void;
  setPage: (val: number) => void;
  currentPage: number;
  totalItems: number;
  previous: number;
  next: number;
}

export const Pagination = ({
  setLimit,
  setPage,
  currentPage,
  totalItems,
}: P) => {
  const itemsPerPage = 10; // Sayfa başına öğe sayısı
  const totalPages = Math.ceil(totalItems / itemsPerPage); // Toplam sayfa sayısı

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  const pagesPerGroup = 10;
  const currentGroup = Math.ceil(currentPage / pagesPerGroup);
  const totalGroups = Math.ceil(totalPages / pagesPerGroup);
  const startPage = (currentGroup - 1) * pagesPerGroup + 1;
  const endPage = Math.min(currentGroup * pagesPerGroup, totalPages);

  const renderPageNumbers = () => {
    const pages = [];

    if (currentGroup > 1) {
      pages.push(
        <button
          key={1}
          onClick={() => handlePageChange(1)}
          className={`px-2 py-1 w-[32px] h-[32px] rounded-md flex items-center justify-center ${
            currentPage === 1 ? "bg-gray-300" : "bg-white"
          } border`}
        >
          1
        </button>
      );
      if (startPage > 2) {
        pages.push(<span key="dots-start">...</span>);
      }
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => handlePageChange(i)}
          className={`px-2 py-1 w-[32px] h-[32px] rounded-md flex items-center justify-center ${
            currentPage === i ? "bg-gray-300" : "bg-white"
          } border`}
        >
          {i}
        </button>
      );
    }

    if (currentGroup < totalGroups) {
      if (endPage < totalPages - 1) {
        pages.push(<span key="dots-end">...</span>);
      }
      pages.push(
        <button
          key={totalPages}
          onClick={() => handlePageChange(totalPages)}
          className={`px-2 py-1 w-[32px] h-[32px] rounded-md flex items-center justify-center ${
            currentPage === totalPages ? "bg-gray-300" : "bg-white"
          } border`}
        >
          {totalPages}
        </button>
      );
    }

    return pages;
  };

  return (
    <div className="w-full flex items-center justify-between mt-10">
      <div className="flex items-center gap-5">
        <Icon type="pag-arrows" color="#161616" />
        <button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
        >
          <Icon type="pag-arrow-back" color="#161616" />
        </button>
      </div>

      <div className="flex items-center gap-2">{renderPageNumbers()}</div>

      <div className="flex items-center gap-5">
        <button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          <Icon type="pag-arrow-back" className="rotate-180" color="#161616" />
        </button>
        <Icon type="pag-arrows" className="rotate-180" color="#161616" />
      </div>
    </div>
  );
};
