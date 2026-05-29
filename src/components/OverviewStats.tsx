import React from "react";
import { Users, Award, ShieldAlert, MonitorPlay } from "lucide-react";
import { BoxOfficeMovie } from "../types";

interface OverviewStatsProps {
  movies: BoxOfficeMovie[];
}

export const OverviewStats: React.FC<OverviewStatsProps> = ({ movies }) => {
  if (!movies || movies.length === 0) return null;

  // Calculate stats
  const totalDailyAudi = movies.reduce((acc, m) => acc + (Number(m.audiCnt) || 0), 0);
  const leadingMovieName = movies[0]?.movieNm || "없음";
  const leadingMovieShare = movies[0]?.salesShare || "0";
  const totalScreens = movies.reduce((acc, m) => acc + (Number(m.scrnCnt) || 0), 0);
  
  const formatNumber = (num: number) => {
    return num.toLocaleString();
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {/* Stat 1: Total Daily Audience */}
      <div className="bg-[#161a22] border border-gray-800/80 rounded-xl p-4 flex items-center gap-4 shadow-lg">
        <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-500 shrink-0 select-none">
          <Users className="w-5 h-5" />
        </div>
        <div className="space-y-0.5 min-w-0">
          <span className="block text-[10px] text-gray-500 uppercase font-bold font-mono">10위권 합산 관객</span>
          <h4 className="text-base md:text-lg font-bold text-white font-mono leading-none">
            {formatNumber(totalDailyAudi)} <span className="text-xs font-normal text-gray-400">명</span>
          </h4>
        </div>
      </div>

      {/* Stat 2: Daily Dominator */}
      <div className="bg-[#161a22] border border-gray-800/80 rounded-xl p-4 flex items-center gap-4 shadow-lg">
        <div className="w-10 h-10 rounded-lg bg-rose-500/10 flex items-center justify-center text-rose-400 shrink-0 select-none">
          <Award className="w-5 h-5" />
        </div>
        <div className="space-y-0.5 min-w-0">
          <span className="block text-[10px] text-gray-500 uppercase font-bold font-mono">오늘의 흥행 1위 점유</span>
          <h4 className="text-sm font-semibold text-white leading-none truncate" title={leadingMovieName}>
            {leadingMovieName}
          </h4>
          <span className="text-[10px] text-rose-400 font-bold font-mono">시장의 {leadingMovieShare}% 차지</span>
        </div>
      </div>

      {/* Stat 3: Total Screen Count */}
      <div className="bg-[#161a22] border border-gray-800/80 rounded-xl p-4 flex items-center gap-4 shadow-lg">
        <div className="w-10 h-10 rounded-lg bg-sky-500/10 flex items-center justify-center text-sky-400 shrink-0 select-none">
          <MonitorPlay className="w-5 h-5" />
        </div>
        <div className="space-y-0.5 min-w-0">
          <span className="block text-[10px] text-gray-500 uppercase font-bold font-mono">상영 스크린 수</span>
          <h4 className="text-base md:text-lg font-bold text-white font-mono leading-none">
            {formatNumber(totalScreens)} <span className="text-xs font-normal text-gray-400">개</span>
          </h4>
        </div>
      </div>
    </div>
  );
};
