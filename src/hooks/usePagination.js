import { useMemo, useState } from "react";

export default function usePagination(data, itemsPerPage = 6) {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(
    1,
    Math.ceil(data.length / itemsPerPage)
  );

  // Derived State: bảo đảm trang luôn hợp lệ khi dữ liệu thay đổi.
  const safePage = Math.min(currentPage, totalPages);

  const currentData = useMemo(() => {
    const startIndex = (safePage - 1) * itemsPerPage;

    return data.slice(
      startIndex,
      startIndex + itemsPerPage
    );
  }, [data, safePage, itemsPerPage]);

  const changePage = (page) => {
    setCurrentPage(
      Math.max(1, Math.min(page, totalPages))
    );
  };

  return {
    currentData,
    currentPage: safePage,
    totalPages,
    changePage,
    setCurrentPage,
  };
}