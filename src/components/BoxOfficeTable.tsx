import React from "react";
import { TrendingUp, Users, Presentation, Calendar } from "lucide-react";
import { BoxOfficeMovie } from "../types";

interface BoxOfficeTableProps {
  movies: BoxOfficeMovie[];
  selectedMovieCd: string | null;
  onSelectMovie: (movieCd: string) => void;
}

export const BoxOfficeTable: React.FC<BoxOfficeTableProps> = ({
  movies,
  selectedMovieCd,
  onSelectMovie,
}) => {
  // Format numbers to Korean localized string with thousands separators
  const formatNumber = (numStr: string) => {
    const num = Number(numStr);
    return isNaN(num) ? numStr : num.toLocaleString();
  };

  // Helper to render the Rank Change indicator
  const renderRankChange = (movie: BoxOfficeMovie) => {
    if (movie.rankOldAndNew === "NEW") {
      return (
        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/10">
          NEW
        </span>
      );
    }

    const inten = Number(movie.rankInten);
    if (isNaN(inten) || inten === 0) {
      return <span className="text-gray-500 font-mono text-xs">-</span>;
    }

    if (inten > 0) {
      return (
        <span className="inline-flex items-center text-rose-500 text-xs font-semibold gap-0.5 font-mono">
          ▲{inten}
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center text-blue-400 text-xs font-semibold gap-0.5 font-mono">
          ▼{Math.abs(inten)}
        </span>
      );
    }
  };

  // Helper to style Rank badges
  const getRankBadgeClass = (rank: string) => {
    switch (rank) {
      case "1":
        return "bg-gradient-to-br from-amber-400 to-yellow-600 text-[#0f1115] font-extrabold shadow-lg shadow-amber-500/15";
      case "2":
        return "bg-gradient-to-br from-slate-200 to-slate-400 text-[#0f1115] font-extrabold shadow-lg shadow-slate-300/10";
      case "3":
        return "bg-gradient-to-br from-amber-600 to-amber-800 text-white font-extrabold shadow-lg shadow-amber-900/10";
      default:
        return "bg-[#1f2631] text-gray-400 font-medium border border-gray-700/60";
    }
  };

  if (!movies || movies.length === 0) {
    return (
      <div className="bg-[#161a22] border border-gray-800 rounded-xl p-8 text-center flex flex-col items-center justify-center min-h-[300px]">
        <Presentation className="w-12 h-12 text-gray-600 mb-3" />
        <p className="text-gray-400 font-medium">박스오피스 데이터가 없습니다.</p>
        <p className="text-gray-500 text-xs mt-1">다른 날짜를 선택해보세요.</p>
      </div>
    );
  }

  return (
    <div className="bg-[#161a22] border border-gray-800 rounded-xl overflow-hidden shadow-xl">
      <div className="px-5 py-4 border-b border-gray-800 bg-[#12161e] flex items-center justify-between">
        <h3 className="font-bold text-white text-sm md:text-base flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-amber-500" />
          박스오피스 순위 (1~10위)
        </h3>
        <span className="text-[11px] text-gray-400 font-mono">마우스 클릭 시 우측에 상세 정보 제공</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-800/80 bg-[#12161e]/40 font-mono text-[11px] md:text-xs text-gray-400 select-none">
              <th className="px-5 py-3 text-center w-16">순위</th>
              <th className="px-3 py-3 w-12 text-center">변동</th>
              <th className="px-4 py-3">영화명</th>
              <th className="px-4 py-3 text-right hidden sm:table-cell">매출점유율</th>
              <th className="px-5 py-3 text-right">관객수 (당일/누적)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800/40">
            {movies.map((movie) => {
              const isSelected = movie.movieCd === selectedMovieCd;
              const salesPct = parseFloat(movie.salesShare);

              return (
                <tr
                  key={movie.movieCd}
                  onClick={() => onSelectMovie(movie.movieCd)}
                  className={`group cursor-pointer transition-all duration-150 relative ${
                    isSelected
                      ? "bg-amber-500/5 border-l-2 border-l-amber-500"
                      : "hover:bg-[#1c222e]/50 border-l-2 border-l-transparent"
                  }`}
                >
                  {/* Rank Column */}
                  <td className="px-5 py-4 text-center">
                    <div className="flex justify-center">
                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center font-display text-sm ${getRankBadgeClass(
                          movie.rank
                        )}`}
                      >
                        {movie.rank}
                      </span>
                    </div>
                  </td>

                  {/* Rank Change Column */}
                  <td className="px-3 py-4 text-center select-none">
                    {renderRankChange(movie)}
                  </td>

                  {/* Movie Info Column */}
                  <td className="px-4 py-4">
                    <div className="flex flex-col gap-0.5">
                      <span
                        className={`font-semibold text-sm line-clamp-1 transition-colors ${
                          isSelected
                            ? "text-amber-400"
                            : "text-gray-100 group-hover:text-amber-500"
                        }`}
                      >
                        {movie.movieNm}
                      </span>
                      <div className="flex items-center gap-2 text-[11px] text-gray-500">
                        <span className="flex items-center gap-0.5 font-mono">
                          <Calendar className="w-3 h-3 text-gray-600" />
                          {movie.openDt === " " ? "정보 없음" : `${movie.openDt} 개봉`}
                        </span>
                      </div>
                      
                      {/* Mini visual indicator of Sales Share */}
                      <div className="w-full max-w-[200px] mt-1.5 hidden lg:block">
                        <div className="flex justify-between items-center text-[10px] text-gray-500 mb-0.5 font-mono select-none">
                          <span>점유율</span>
                          <span>{movie.salesShare}%</span>
                        </div>
                        <div className="w-full bg-gray-800/80 rounded-full h-1 overflow-hidden">
                          <div
                            className="bg-amber-500/80 rounded-full h-full transition-all duration-500"
                            style={{ width: `${Math.min(salesPct * 1.5, 100)}%` }} // scaled slightly so small percentages are visible
                          />
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Sales Share Column (Table Only) */}
                  <td className="px-4 py-4 text-right font-mono text-xs text-gray-400 hidden sm:table-cell">
                    <span className="bg-gray-800/45 px-2 py-0.5 rounded border border-gray-700/30">
                      {movie.salesShare}%
                    </span>
                  </td>

                  {/* Audience Column */}
                  <td className="px-5 py-4 text-right">
                    <div className="flex flex-col justify-end items-end gap-0.5">
                      <span className="text-gray-100 font-semibold text-xs md:text-sm flex items-center justify-end gap-1 font-mono">
                        <Users className="w-3 h-3 text-gray-500 hidden xs:inline" />
                        {formatNumber(movie.audiCnt)}명
                      </span>
                      <span className="text-[10px] text-amber-500/70 font-medium font-mono">
                        누적 {formatNumber(movie.audiAcc)}명
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      
      <div className="bg-[#12161e] px-5 py-3 border-t border-gray-800/80 flex items-center justify-between text-xs text-gray-400">
        <span className="font-mono">총 10개 영화 조회 완료</span>
        <span className="flex items-center gap-1">
          <Users className="w-3.5 h-3.5 text-gray-500" />
          관객수순 정렬
        </span>
      </div>
    </div>
  );
};
