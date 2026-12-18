"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";

export default function CataloguePagination({ cards, pageSize }: { cards: ReactNode[]; pageSize: number }) {
  const query = useSearchParams();
  const pageCount = Math.ceil(cards.length / pageSize);
  const requested = Math.trunc(Number(query?.get("page"))) || 1;
  const page = Math.min(pageCount, Math.max(1, requested));

  return <>
    <div className="course-grid">{cards.slice((page - 1) * pageSize, page * pageSize)}</div>
    <nav className="pagination" aria-label="Paginação do catálogo">
      {Array.from({ length: pageCount }, (_, index) =>
        <Link key={index} href={index ? `/estudos?page=${index + 1}` : "/estudos"} aria-current={page === index + 1 ? "page" : undefined}>
          {index + 1}
        </Link>
      )}
    </nav>
  </>;
}
