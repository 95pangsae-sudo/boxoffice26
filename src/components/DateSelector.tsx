import React from "react";
import { ChevronLeft, ChevronRight, Calendar } from "lucide-react";

interface DateSelectorProps {
  selectedDate: string; // "YYYY-MM-DD"
  onDateChange: (date: string) => void;
  yesterdayString: string; // "YYYY-MM-DD"
}

export const DateSelector: React.FC<DateSelectorProps> = ({
  selectedDate,
  onDateChange,
  yesterdayString,
}) => {
  // Convert date string of format "YYYY-MM-DD" to human readable Korean format
  const formatKoreanDate = (dateStr: string) => {
    if (!dateStr) return "";
    const [year, month, day] = dateStr.split("-");
    const dateObj = new Date(Number(year), Number(month) - 1, Number(day));
    const dayOfWeek = ["일", "월", "화", "수", "목", "금", "토"][dateObj.getDay()];
    return `${year}년 ${Number(month)}월 ${Number(day)}일 (${dayOfWeek}요일)`;
  };

  const handlePrevDay = () => {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() - 1);
    const year = current.getFullYear();
    const month = String(current.getMonth() + 1).padStart(2, "0");
    const day = String(current.getDate()).padStart(2, "0");
    onDateChange(`${year}-${month}-${day}`);
  };

  const handleNextDay = () => {
    if (selectedDate === yesterdayString) return;
    const current = new Date(selectedDate);
    current.setDate(current.getDate() + 1);
    const year = current.getFullYear();
    const month = String(current.getMonth() + 1).padStart(2, "0");
    const day = String(current.getDate()).padStart(2, "0");
    onDateChange(`${year}-${month}-${day}`);
  };

  const handleSetYesterday = () => {
    onDateChange(yesterdayString);
  };

  const isNextDisabled = selectedDate >= yesterdayString;

  return (
    <div className="bg-[#161a22] border border-gray-800 rounded-xl p-4 md:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4 shadow-xl">
      <div className="flex flex-col gap-1">
        <span className="text-xs uppercase tracking-widest text-[#9ca3af] font-mono">박스오피스 상영일자</span>
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-amber-500" />
          <h2 className="text-lg md:text-xl font-bold font-display tracking-tight text-white">
            {formatKoreanDate(selectedDate)}
          </h2>
          {selectedDate === yesterdayString && (
            <span className="text-[10px] md:text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20">
              최신 박스오피스
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center flex-wrap gap-2.5">
        {/* Step Navigation */}
        <div className="flex items-center bg-[#1f2631] border border-gray-700/60 rounded-lg p-0.5">
          <button
            onClick={handlePrevDay}
            className="p-1 px-2.5 rounded-md hover:bg-gray-800 text-gray-300 hover:text-white transition-all text-xs flex items-center gap-1 font-medium select-none"
            title="이전날짜"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">이전일</span>
          </button>
          
          <div className="w-[1px] h-4 bg-gray-700 mx-1"></div>

          <button
            onClick={handleNextDay}
            disabled={isNextDisabled}
            className={`p-1 px-2.5 rounded-md text-xs flex items-center gap-1 font-medium transition-all select-none ${
              isNextDisabled
                ? "text-gray-600 cursor-not-allowed"
                : "hover:bg-gray-800 text-gray-300 hover:text-white"
            }`}
            title="다음날짜"
          >
            <span className="hidden sm:inline">다음일</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Date Input Calendar Pick */}
        <div className="relative">
          <input
            type="date"
            value={selectedDate}
            max={yesterdayString}
            onChange={(e) => {
              if (e.target.value) {
                onDateChange(e.target.value);
              }
            }}
            className="w-full sm:w-auto bg-[#1f2631] hover:bg-gray-800/80 text-white font-medium text-xs px-3.5 py-2 rounded-lg border border-gray-700/60 focus:outline-none focus:ring-1 focus:ring-amber-500 transition-all cursor-pointer select-none"
          />
        </div>

        {/* Quick jump to Yesterday */}
        {selectedDate !== yesterdayString && (
          <button
            onClick={handleSetYesterday}
            className="bg-amber-600/10 hover:bg-amber-500 hover:text-[#0f1115] text-amber-500 min-h-[34px] text-xs font-semibold px-4 rounded-lg border border-amber-500/20 transition-all cursor-pointer"
          >
            최신 일자(어제)로 가기
          </button>
        )}
      </div>
    </div>
  );
};
