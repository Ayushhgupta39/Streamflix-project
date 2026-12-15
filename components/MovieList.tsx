import React, { useState } from "react";
import { isEmpty } from "lodash";
import { BsChevronLeft, BsChevronRight } from "react-icons/bs";
import MovieCard from "./MovieCard";

interface MovieListProps {
  data: Record<string, any>[];
  title: string;
  scroll?: boolean;
}

const VISIBLE_CARDS = 4;

const MovieList: React.FC<MovieListProps> = ({ data, title, scroll = true }) => {
  const [startIndex, setStartIndex] = useState(0);

  if (isEmpty(data)) {
    return null;
  }

  const maxStartIndex = Math.max(0, data.length - VISIBLE_CARDS);
  const cardWidthPercent = 100 / VISIBLE_CARDS;
  const visibleData = data.slice(startIndex, startIndex + VISIBLE_CARDS);

  const goPrev = () => setStartIndex((i) => Math.max(0, i - VISIBLE_CARDS));
  const goNext = () => setStartIndex((i) => Math.min(maxStartIndex, i + VISIBLE_CARDS));

  return (
    <div className="px-4 md:px-12 mt-4 space-y-8">
      <div>
        <p className="text-white text-md md:text-xl lg:text-2xl font-semibold mb-4">
          {title}
        </p>
        {scroll ? (
          <div className="relative group/row">
            {startIndex > 0 && (
              <button
                onClick={goPrev}
                aria-label="Scroll left"
                className="hidden group-hover/row:flex absolute left-0 top-0 bottom-0 z-20 w-10 items-center justify-center bg-black/50 hover:bg-black/70 transition"
              >
                <BsChevronLeft className="text-white" size={24} />
              </button>
            )}
            <div key={startIndex} className="flex gap-2 animate-slide-in">
              {visibleData.map((movie) => (
                <div
                  key={movie.id}
                  className="flex-none"
                  style={{ width: `calc(${cardWidthPercent}% - 0.375rem)` }}
                >
                  <MovieCard data={movie} fixedHeight />
                </div>
              ))}
            </div>
            {startIndex < maxStartIndex && (
              <button
                onClick={goNext}
                aria-label="Scroll right"
                className="hidden group-hover/row:flex absolute right-0 top-0 bottom-0 z-20 w-10 items-center justify-center bg-black/50 hover:bg-black/70 transition"
              >
                <BsChevronRight className="text-white" size={24} />
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-2">
            {data.map((movie) => (
              <MovieCard key={movie.id} data={movie} fixedHeight />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MovieList;
