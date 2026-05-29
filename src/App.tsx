import { useState, useEffect } from "react";
import { Film, AlertCircle, Loader2, RefreshCw } from "lucide-react";
import { DateSelector } from "./components/DateSelector";
import { BoxOfficeTable } from "./components/BoxOfficeTable";
import { MovieDetailCard } from "./components/MovieDetailCard";
import { OverviewStats } from "./components/OverviewStats";
import { BoxOfficeMovie } from "./types";

export default function App() {
  // Safe calculation of yesterday's date
  const getYesterdayDateString = () => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const yesterdayStr = getYesterdayDateString();

  const [selectedDate, setSelectedDate] = useState<string>(yesterdayStr);
  const [movies, setMovies] = useState<BoxOfficeMovie[]>([]);
  const [selectedMovieCd, setSelectedMovieCd] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch box office data on date change
  const fetchBoxOffice = async (dateStr: string) => {
    setLoading(true);
    setError(null);
    try {
      const apiDate = dateStr.replace(/-/g, "");
      const res = await fetch(`/api/boxoffice?date=${apiDate}`);
      
      if (!res.ok) {
        throw new Error(`박스오피스 데이터를 가져오지 못했습니다. (서버 응답: ${res.status})`);
      }
      
      const data = await res.json();
      
      if (data.boxOfficeResult?.dailyBoxOfficeList) {
        const movieList: BoxOfficeMovie[] = data.boxOfficeResult.dailyBoxOfficeList;
        setMovies(movieList);
        
        // Auto-select the #1 rank movie on load to fill the details card
        if (movieList.length > 0) {
          setSelectedMovieCd(movieList[0].movieCd);
        } else {
          setSelectedMovieCd(null);
        }
      } else {
        throw new Error("KOBIS API 응답 형식이 일일 박스오피스 규격과 다릅니다.");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "데이터 로딩 도중 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBoxOffice(selectedDate);
  }, [selectedDate]);

  // Find selected movie name for detail card fallback
  const getSelectedMovieName = () => {
    if (!selectedMovieCd) return "";
    const found = movies.find(m => m.movieCd === selectedMovieCd);
    return found ? found.movieNm : "";
  };

  return (
    <div className="container mx-auto px-4 py-6 md:py-10 max-w-7xl min-h-screen flex flex-col justify-between">
      {/* Top Header Block */}
      <header className="mb-6 md:mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center text-[#0f1115] shadow-lg shadow-amber-500/20 select-none">
            <Film className="w-5.5 h-5.5" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold font-display tracking-tight text-white flex items-center gap-2">
              KOBIS 영화 박스오피스 <span className="text-xs text-amber-500 font-mono tracking-wide font-normal bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">PORTAL</span>
            </h1>
            <p className="text-xs text-gray-400 mt-0.5">
              영진위 통합전산망 OpenAPI 실시간 연동 한국 영화 박스오피스 정보 사이트
            </p>
          </div>
        </div>
        
        {/* Attribution Badge */}
        <div className="flex items-center gap-2 self-start sm:self-center font-mono text-[10px] text-gray-500">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>SYSTEM ONLINE</span>
        </div>
      </header>

      {/* Main Content Dashboard */}
      <main className="flex-grow space-y-6">
        {/* Date Selector bar */}
        <DateSelector
          selectedDate={selectedDate}
          onDateChange={setSelectedDate}
          yesterdayString={yesterdayStr}
        />

        {/* Dynamic Aggregated Indicators */}
        {!loading && !error && movies.length > 0 && (
          <OverviewStats movies={movies} />
        )}

        {/* Content Layout Grid (Split Screen Panel) */}
        {error ? (
          /* Error Fallback container */
          <div className="bg-[#161a22] border border-gray-800 rounded-xl p-8 max-w-lg mx-auto text-center flex flex-col items-center justify-center min-h-[300px] shadow-xl">
            <AlertCircle className="w-12 h-12 text-rose-500 mb-3" />
            <h3 className="text-white font-bold text-lg mb-1.5 font-display">데이터 로드 실패</h3>
            <p className="text-gray-400 text-xs leading-relaxed mb-6">
              {error}
            </p>
            <button
              onClick={() => fetchBoxOffice(selectedDate)}
              className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-[#0f1115] font-semibold text-xs px-5 py-2.5 rounded-lg transition-all cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              다시 시도
            </button>
          </div>
        ) : loading ? (
          /* Central Loading Skeleton */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[480px]">
            <div className="lg:col-span-7 bg-[#161a22] border border-gray-800 rounded-xl p-6 flex flex-col items-center justify-center text-center animate-pulse shadow-lg">
              <Loader2 className="w-8 h-8 text-amber-500 animate-spin mb-3" />
              <p className="text-gray-400 text-sm font-semibold">박스오피스 데이터를 분석 중입니다...</p>
              <p className="text-gray-500 text-xs mt-1">영화진흥위원회 정보에 연결하고 있습니다.</p>
            </div>
            <div className="lg:col-span-5 bg-[#161a22] border border-gray-800 rounded-xl p-6 flex flex-col items-center justify-center text-center animate-pulse shadow-lg">
              <div className="w-full h-8 bg-gray-800 rounded mb-4"></div>
              <div className="w-2/3 h-4 bg-gray-800 rounded mb-20"></div>
              <div className="w-full h-4 bg-gray-800 rounded mb-2"></div>
              <div className="w-full h-4 bg-gray-800 rounded mb-2"></div>
            </div>
          </div>
        ) : (
          /* Loaded Dashboard Grid */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Col: Master Ranks Table */}
            <div className="lg:col-span-7 xl:col-span-8">
              <BoxOfficeTable
                movies={movies}
                selectedMovieCd={selectedMovieCd}
                onSelectMovie={setSelectedMovieCd}
              />
            </div>

            {/* Right Col: Detail Cinematic Card */}
            <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-6">
              <MovieDetailCard
                movieCode={selectedMovieCd}
                fallbackTitle={getSelectedMovieName()}
              />
            </div>
          </div>
        )}
      </main>

      {/* Footer Block */}
      <footer className="mt-12 text-center border-t border-gray-800/60 pt-6 pb-2 text-xs text-gray-500 space-y-1 font-mono">
        <p>© 2026 Korean Daily Box Office Hub. Powered by KOBIS OpenAPI.</p>
        <p className="text-[10px] text-gray-600">
          본 서비스에서 제공하는 모든 순위 및 영화 기본 정보 데이터는 영화진흥위원회 통합전산망의 Open API 정보를 기준으로 실시간 정산됩니다.
        </p>
      </footer>
    </div>
  );
}
