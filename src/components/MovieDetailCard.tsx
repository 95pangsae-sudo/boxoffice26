import React, { useState, useEffect } from "react";
import { 
  Film, Clock, Calendar, User, Users, Globe, Building, 
  ExternalLink, Loader2, Sparkles, AlertCircle, Info, Award,
  MessageSquare, PenTool, Check, Copy, RotateCcw
} from "lucide-react";
import { MovieInfo, MovieInfoAPIResponse } from "../types";

interface MovieDetailCardProps {
  movieCode: string | null;
  fallbackTitle: string;
}

export const MovieDetailCard: React.FC<MovieDetailCardProps> = ({
  movieCode,
  fallbackTitle,
}) => {
  const [movieDetail, setMovieDetail] = useState<MovieInfo | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // AI-powered review generating states
  const [userComment, setUserComment] = useState<string>("");
  const [aiReview, setAiReview] = useState<string | null>(null);
  const [generating, setGenerating] = useState<boolean>(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    // Reset AI state whenever movie code changes
    setUserComment("");
    setAiReview(null);
    setGenerating(false);
    setGenerationError(null);
    setCopied(false);

    if (!movieCode) {
      setMovieDetail(null);
      setError(null);
      return;
    }

    const fetchMovieDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`/api/movie/${movieCode}`);
        if (!response.ok) {
          throw new Error("영화 상세 정보 데이터를 가져오는 데 실패했습니다.");
        }
        const data: MovieInfoAPIResponse = await response.json();
        
        if (data.movieInfoResult?.movieInfo) {
          setMovieDetail(data.movieInfoResult.movieInfo);
        } else {
          throw new Error("결과데이터에 상세 정보가 포함되어 있지 않습니다.");
        }
      } catch (err: any) {
        console.error("Error fetching details: ", err);
        setError(err.message || "상세 정보를 조회하는 중 오류가 발생했습니다.");
      } finally {
        setLoading(false);
      }
    };

    fetchMovieDetails();
  }, [movieCode]);

  // Helper to get color classes for KOBIS watch Grades/Audit ratings
  const getWatchGradeBadge = (watchGradeNm: string) => {
    if (!watchGradeNm) return null;
    let colorClasses = "bg-gray-800 text-gray-300 border-gray-700";
    let text = watchGradeNm;

    if (watchGradeNm.includes("전체")) {
      colorClasses = "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    } else if (watchGradeNm.includes("12")) {
      colorClasses = "bg-amber-500/10 text-amber-400 border-amber-500/20";
    } else if (watchGradeNm.includes("15")) {
      colorClasses = "bg-orange-500/10 text-orange-400 border-orange-500/20";
    } else if (watchGradeNm.includes("불가") || watchGradeNm.includes("18") || watchGradeNm.includes("제한")) {
      colorClasses = "bg-rose-500/10 text-rose-400 border-rose-500/20";
    }

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${colorClasses}`}>
        {text}
      </span>
    );
  };

  // Safe comma-join lists
  const joinNations = (nations: any[]) => {
    return nations && nations.length > 0 ? nations.map(n => n.nationNm).join(", ") : "정보 없음";
  };

  const joinGenres = (genres: any[]) => {
    return genres && genres.length > 0 ? genres.map(g => g.genreNm).join(", ") : "일반";
  };

  // Search shortcuts
  const handlePortalSearch = (portal: "naver" | "daum" | "google") => {
    const queryTerm = movieDetail?.movieNm || fallbackTitle;
    let url = "";
    if (portal === "naver") {
      url = `https://search.naver.com/search.naver?query=영화+${encodeURIComponent(queryTerm)}`;
    } else if (portal === "daum") {
      url = `https://search.daum.net/search?q=영화+${encodeURIComponent(queryTerm)}`;
    } else {
      url = `https://www.google.com/search?q=영화+${encodeURIComponent(queryTerm)}`;
    }
    window.open(url, "_blank", "noopener,noreferrer");
  };

  // Generate structured review using backend proxy Gemini API
  const handleGenerateReview = async () => {
    if (!userComment || userComment.trim() === "") {
      setGenerationError("한 줄 감상평을 먼저 입력해 주세요.");
      return;
    }

    setGenerating(true);
    setGenerationError(null);
    setAiReview(null);

    try {
      const directors = movieDetail?.directors?.map(d => d.peopleNm).join(", ") || "정보 없음";
      const genres = movieDetail?.genres?.map(g => g.genreNm).join(", ") || "일반";
      const nations = movieDetail?.nations?.map(n => n.nationNm).join(", ") || "N/A";

      const res = await fetch("/api/review", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          movieNm: movieDetail?.movieNm || fallbackTitle,
          directors,
          genres,
          nations,
          userComment: userComment.trim()
        })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "상세 감상평 생성 과정에서 에러가 발생했습니다.");
      }

      const data = await res.json();
      setAiReview(data.review);
    } catch (err: any) {
      console.error(err);
      setGenerationError(err.message || "평론가 인공지능 감상평을 도출하지 못했습니다.");
    } finally {
      setGenerating(false);
    }
  };

  // Copy created review to user clipboard
  const handleCopyReview = () => {
    if (!aiReview) return;
    navigator.clipboard.writeText(aiReview).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // Safe inner bold parser inside paragraph/markdown lines
  const parseBoldText = (text: string) => {
    const parts = text.split(/\*\*(.*?)\*\*/g);
    return parts.map((part, i) => {
      if (i % 2 === 1) {
        return <strong key={i} className="text-amber-400 font-extrabold">{part}</strong>;
      }
      return part;
    });
  };

  // Compact inline markdown renderer without bringing bulky npm dependencies
  const renderMarkdown = (text: string) => {
    if (!text) return null;
    const lines = text.split("\n");
    return lines.map((line, index) => {
      let cleanLine = line.trim();
      if (!cleanLine) return <div key={index} className="h-2"></div>;

      // Filter titles or headings
      if (cleanLine.startsWith("###")) {
        const title = cleanLine.replace(/^###\s*/, "");
        return (
          <h5 key={index} className="text-xs md:text-sm font-bold text-amber-500 mt-4 mb-2 font-display select-none">
            {title}
          </h5>
        );
      }
      if (cleanLine.startsWith("##")) {
        const title = cleanLine.replace(/^##\s*/, "");
        return (
          <h4 key={index} className="text-sm md:text-base font-bold text-white mt-5 mb-2.5 font-display border-b border-gray-800 pb-1.5 select-none">
            {title}
          </h4>
        );
      }
      if (cleanLine.startsWith("#")) {
        const title = cleanLine.replace(/^#\s*/, "");
        return (
          <h3 key={index} className="text-base md:text-lg font-extrabold text-amber-400 mt-5 mb-3.5 font-display border-l-4 border-amber-500 pl-2 select-none">
            {title}
          </h3>
        );
      }

      // Check for markdown quotation markers
      if (cleanLine.startsWith(">")) {
        const quoteContent = cleanLine.replace(/^>\s*/, "");
        return (
          <blockquote key={index} className="border-l-2 border-amber-500/50 pl-3.5 py-1 bg-amber-500/5 rounded-r text-xs text-gray-300 italic leading-relaxed my-3 font-medium">
            {parseBoldText(quoteContent)}
          </blockquote>
        );
      }

      // Check for bulleted itemization
      if (cleanLine.startsWith("-") || cleanLine.startsWith("*")) {
        const listContent = cleanLine.replace(/^[-*]\s*/, "");
        return (
          <li key={index} className="text-xs text-gray-300 ml-4 list-disc mb-1.5 leading-relaxed">
            {parseBoldText(listContent)}
          </li>
        );
      }

      // Default plain paragraph
      return (
        <p key={index} className="text-xs text-gray-300 leading-relaxed mb-2.5">
          {parseBoldText(cleanLine)}
        </p>
      );
    });
  };

  if (!movieCode) {
    return (
      <div className="bg-[#161a22] border border-gray-800 rounded-xl p-8 flex flex-col items-center justify-center text-center min-h-[450px] shadow-xl">
        <div className="w-16 h-16 rounded-full bg-[#1b212c] flex items-center justify-center mb-4 border border-gray-800 select-none">
          <Film className="w-8 h-8 text-amber-500/60" />
        </div>
        <h4 className="text-white font-bold text-base mb-1.5 font-display">영화 상세 정보</h4>
        <p className="text-gray-400 text-xs max-w-xs leading-relaxed">
          좌측 박스오피스 순위 목록에서 영화를 클릭하시면 감독, 배우진, 배급사, 상영시간 등 영화 영진위 데이터베이스를 상세히 불러옵니다.
        </p>
        <div className="mt-6 flex gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-500/40 animate-ping"></span>
          <span className="text-[10px] text-gray-500 font-mono">KOBIS Open API 연동</span>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="bg-[#161a22] border border-gray-800 rounded-xl p-6 md:p-8 flex flex-col justify-between min-h-[450px] animate-pulse shadow-xl">
        <div className="space-y-5">
          {/* Header Skeleton */}
          <div className="flex justify-between items-start">
            <div className="space-y-2.5 w-2/3">
              <div className="h-6 bg-gray-800 rounded w-full"></div>
              <div className="h-4 bg-gray-800/80 rounded w-1/2"></div>
            </div>
            <div className="w-16 h-6 bg-gray-800 rounded-full"></div>
          </div>

          <div className="h-[1px] bg-gray-800"></div>

          {/* Mini info slots */}
          <div className="grid grid-cols-2 gap-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="w-4 h-4 bg-gray-800 rounded-full"></div>
                <div className="h-3.5 bg-gray-800 rounded w-4/5"></div>
              </div>
            ))}
          </div>

          <div className="h-[1px] bg-gray-800"></div>

          {/* Main content grid slots */}
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="h-4 bg-gray-800 rounded w-1/4"></div>
              <div className="h-3.5 bg-gray-800 rounded w-1/2"></div>
            </div>
            <div className="space-y-2">
              <div className="h-4 bg-gray-800 rounded w-1/4"></div>
              <div className="h-3.5 bg-gray-800 rounded w-3/4"></div>
            </div>
          </div>
        </div>

        {/* Loading Spinner overlap */}
        <div className="flex items-center justify-center gap-2 text-amber-500 py-4 font-mono text-xs select-none">
          <Loader2 className="w-4 h-4 animate-spin" />
          KOBIS 상세 정보 조회중...
        </div>
      </div>
    );
  }

  if (error || !movieDetail) {
    return (
      <div className="bg-[#161a22] border border-gray-800 rounded-xl p-8 flex flex-col items-center justify-center text-center min-h-[450px] shadow-xl">
        <AlertCircle className="w-12 h-12 text-rose-500 mb-3" />
        <h4 className="text-white font-bold text-base mb-2 font-display">상세정보 조회 에러</h4>
        <p className="text-gray-400 text-xs max-w-xs leading-relaxed mb-6">
          {error || "영화 상세정보 데이터 형식이 맞지 않습니다."}
        </p>
        <div className="flex gap-2">
          <button
            onClick={() => handlePortalSearch("google")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#242c38] text-gray-200 text-xs font-semibold hover:bg-gray-700 border border-gray-700/50 transition-all cursor-pointer"
          >
            Google에서 검색하기
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  // Loaded state details
  const auditGrade = movieDetail.audits?.[0]?.watchGradeNm || "정보 없음";
  const formattedOpenDt = movieDetail.openDt 
    ? `${movieDetail.openDt.substring(0, 4)}-${movieDetail.openDt.substring(4, 6)}-${movieDetail.openDt.substring(6, 8)}`
    : "정보 없음";

  return (
    <div className="bg-[#161a22] border border-gray-800 rounded-xl overflow-hidden shadow-2xl flex flex-col h-full">
      {/* Decorative Mock Poster Header */}
      <div className="bg-gradient-to-r from-gray-950 via-[#12161e] to-gray-950 px-6 py-6 border-b border-gray-800 relative select-none">
        <div className="absolute top-3 right-4 opacity-15">
          <Film className="w-20 h-20 text-white" />
        </div>
        
        <div className="relative z-10 space-y-2">
          <div className="flex flex-wrap items-start justify-between gap-2.5">
            <span className="text-[10px] tracking-wider text-amber-500/80 font-mono font-bold uppercase flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              KOBIS MOVIE DATABASE
            </span>
            {getWatchGradeBadge(auditGrade)}
          </div>
          
          <div className="space-y-1">
            <h3 className="text-xl md:text-2xl font-bold text-white tracking-tight leading-tight font-display">
              {movieDetail.movieNm}
            </h3>
            {movieDetail.movieNmEn && (
              <p className="text-xs text-gray-400 font-medium font-mono">
                {movieDetail.movieNmEn} {movieDetail.typeNm ? `(${movieDetail.typeNm})` : ""}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Main Details Body */}
      <div className="p-5 md:p-6 space-y-6 flex-grow overflow-y-auto max-h-[500px] lg:max-h-[620px]">
        {/* Core Quick Attributes Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-xl bg-[#1d2431]/50 border border-gray-800/40 divide-y md:divide-y-0 md:divide-x divide-gray-800">
          <div className="text-center md:pb-0">
            <span className="text-[10px] text-gray-500 font-medium flex items-center justify-center gap-1 mb-1">
              <Clock className="w-3.5 h-3.5 text-gray-600" />
              상영시간
            </span>
            <span className="text-sm font-semibold text-gray-200 font-mono">{movieDetail.showTm ? `${movieDetail.showTm}분` : "정보 없음"}</span>
          </div>

          <div className="text-center pt-3 md:pt-0">
            <span className="text-[10px] text-gray-500 font-medium flex items-center justify-center gap-1 mb-1">
              <Film className="w-3.5 h-3.5 text-gray-600" />
              장르
            </span>
            <span className="text-xs font-semibold text-gray-200 line-clamp-1">{joinGenres(movieDetail.genres)}</span>
          </div>

          <div className="text-center pt-3 md:pt-0">
            <span className="text-[10px] text-gray-500 font-medium flex items-center justify-center gap-1 mb-1">
              <Globe className="w-3.5 h-3.5 text-gray-600" />
              제작국가
            </span>
            <span className="text-xs font-semibold text-gray-200 line-clamp-1">{joinNations(movieDetail.nations)}</span>
          </div>

          <div className="text-center pt-3 md:pt-0">
            <span className="text-[10px] text-gray-500 font-medium flex items-center justify-center gap-1 mb-1">
              <Calendar className="w-3.5 h-3.5 text-gray-600" />
              개봉일
            </span>
            <span className="text-xs font-semibold text-gray-200 font-mono">{formattedOpenDt}</span>
          </div>
        </div>

        {/* Section: Director & Staff */}
        <div className="space-y-4">
          <h5 className="text-amber-500 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 font-mono select-none">
            <User className="w-4 h-4" />
            인물 및 제작팀
          </h5>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Directors */}
            <div className="bg-[#12161e]/55 p-3 rounded-lg border border-gray-800/40">
              <span className="block text-[10px] text-gray-500 font-bold mb-1.5">감독 (Directors)</span>
              {movieDetail.directors && movieDetail.directors.length > 0 ? (
                <div className="flex flex-col gap-1">
                  {movieDetail.directors.map((director, i) => (
                    <div key={i} className="flex flex-col">
                      <span className="text-xs font-semibold text-gray-200">{director.peopleNm}</span>
                      {director.peopleNmEn && (
                        <span className="text-[10px] text-gray-500 font-mono">{director.peopleNmEn}</span>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <span className="text-xs text-gray-500">지정된 감독 정보 없음</span>
              )}
            </div>

            {/* Organizations/Audit */}
            <div className="bg-[#12161e]/55 p-3 rounded-lg border border-gray-800/40 space-y-2">
              <div>
                <span className="block text-[10px] text-gray-500 font-bold mb-0.5">심의 번호</span>
                <span className="text-xs font-mono text-gray-300">
                  {movieDetail.audits?.[0]?.auditNo || "심의 정보 없음"}
                </span>
              </div>
              <div className="h-[1px] bg-gray-800/60"></div>
              <div>
                <span className="block text-[10px] text-gray-500 font-bold mb-0.5">상영 구분</span>
                <span className="text-xs text-gray-300">
                  {movieDetail.typeNm || "장편"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Section: Actors */}
        <div className="space-y-3">
          <h5 className="text-amber-500 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 font-mono select-none">
            <Users className="w-4 h-4" />
            출연 배우진 (Cast)
          </h5>
          {movieDetail.actors && movieDetail.actors.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[160px] overflow-y-auto pr-1">
              {movieDetail.actors.map((actor, i) => (
                <div 
                  key={i} 
                  className="bg-[#1f2631]/40 px-3 py-2 rounded-lg border border-gray-800/40 flex flex-col justify-center translate-y-0 hover:-translate-y-0.5 transition-all"
                >
                  <span className="text-xs font-semibold text-gray-100">{actor.peopleNm}</span>
                  {actor.cast ? (
                    <span className="text-[10px] text-amber-500/90 font-medium mt-0.5">
                      {actor.cast} 역
                    </span>
                  ) : (
                    actor.peopleNmEn && <span className="text-[9px] text-gray-500 font-mono mt-0.5">{actor.peopleNmEn}</span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="p-3 bg-[#12161e]/55 rounded-lg text-center border border-gray-800/40">
              <span className="text-xs text-gray-500">등록된 상세 배우 정보가 동봉되어 있지 않습니다.</span>
            </div>
          )}
        </div>

        {/* Section: Companies */}
        {movieDetail.companys && movieDetail.companys.length > 0 && (
          <div className="space-y-2.5">
            <h5 className="text-amber-500 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 font-mono select-none">
              <Building className="w-4 h-4" />
              참여 영화사 (Companies)
            </h5>
            <div className="bg-[#12161e]/55 p-3.5 rounded-lg border border-gray-800/40 space-y-2">
              {movieDetail.companys.slice(0, 3).map((company, i) => (
                <div key={i} className="flex items-start justify-between text-xs gap-3">
                  <div className="flex flex-col">
                    <span className="font-semibold text-gray-200 leading-tight">{company.companyNm}</span>
                    <span className="text-[9px] text-gray-500 font-mono">{company.companyNmEn || "N/A"}</span>
                  </div>
                  <span className="bg-[#1c222f] text-[10px] text-gray-400 border border-gray-700/30 px-1.5 py-0.5 rounded text-right whitespace-nowrap">
                    {company.companyPartNm}
                  </span>
                </div>
              ))}
              {movieDetail.companys.length > 3 && (
                <span className="block text-[10px] text-gray-500 text-center font-mono mt-1">외 {movieDetail.companys.length - 3}개 참여 영화사 정보 존재</span>
              )}
            </div>
          </div>
        )}

        {/* Section: AI Detailed Review Generation */}
        <div className="space-y-4 pt-5 border-t border-gray-800">
          <h5 className="text-amber-500 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 font-mono select-none">
            <Sparkles className="w-4 h-4" />
            AI 시네마 에세이 대필
          </h5>

          {aiReview ? (
            /* Generated Review Output Board */
            <div className="bg-[#12161e]/85 border border-amber-500/20 rounded-xl p-4 md:p-5 space-y-4 shadow-inner relative max-h-[380px] overflow-y-auto">
              <div className="flex items-center justify-between select-none border-b border-gray-800/60 pb-2">
                <span className="text-[10px] md:text-xs font-semibold text-amber-500/80 flex items-center gap-1">
                  <Award className="w-3.5 h-3.5" />
                  완성된 평론가의 영화 칼럼
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={handleCopyReview}
                    className="p-1 px-2 rounded hover:bg-gray-800 text-gray-400 hover:text-white transition-all text-[10px] flex items-center gap-1 font-medium font-mono cursor-pointer"
                  >
                    {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    {copied ? "복사완료" : "복사"}
                  </button>
                  <button
                    onClick={() => {
                      setAiReview(null);
                    }}
                    className="p-1 px-2 rounded hover:bg-gray-800 text-gray-400 hover:text-rose-400 transition-all text-[10px] flex items-center gap-1 font-medium font-mono cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    다시 쓰기
                  </button>
                </div>
              </div>

              {/* Parsed Custom Markdown Container */}
              <div className="space-y-2">
                {renderMarkdown(aiReview)}
              </div>
            </div>
          ) : (
            /* Simple Comment Input Submission Area */
            <div className="bg-[#12161e]/45 p-4 rounded-xl border border-gray-800/40 space-y-3.5">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-gray-400 select-none">
                  나만의 간단한 영화평/감상평 작성
                </label>
                <textarea
                  value={userComment}
                  onChange={(e) => setUserComment(e.target.value)}
                  placeholder="예: 기대 안하고 봤는데 전개도 빠르고 배우들 열연이 돋보였습니다. 신선하네요!"
                  disabled={generating}
                  rows={2}
                  className="w-full bg-[#1b212c] text-xs text-gray-200 placeholder-gray-600 rounded-lg border border-gray-800 p-3 focus:outline-none focus:ring-1 focus:ring-amber-500 disabled:opacity-50 resize-none leading-relaxed transition-all"
                />
              </div>

              {generationError && (
                <div className="flex items-start gap-1.5 text-[11px] text-rose-400 bg-rose-500/5 p-2.5 rounded border border-rose-500/10">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{generationError}</span>
                </div>
              )}

              <button
                onClick={handleGenerateReview}
                disabled={generating || !userComment.trim()}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 disabled:from-[#1b212c] disabled:to-[#1b212c] text-[#0f1115] disabled:text-gray-500 font-bold py-2.5 rounded-lg text-xs tracking-wide transition-all shadow-lg shadow-amber-500/5 select-none disabled:cursor-not-allowed cursor-pointer"
              >
                {generating ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    칼럼 에세이 작성 중...
                  </>
                ) : (
                  <>
                    <PenTool className="w-3.5 h-3.5" />
                    상세 평론 에세이 작성하기
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* External Search Buttons Drawer bar */}
      <div className="bg-[#12161e] border-t border-gray-800 p-4 shrink-0">
        <span className="block text-[10px] uppercase tracking-widest text-gray-500 font-mono font-medium mb-3 text-center">
          리뷰, 예고편, 포스터 등 추가 검색
        </span>
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => handlePortalSearch("naver")}
            className="flex items-center justify-center gap-1.5 border border-emerald-500/10 hover:border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/10 text-emerald-400 font-semibold px-2 py-2 rounded-lg text-xs transition-all cursor-pointer"
          >
            N 네이버
            <ExternalLink className="w-3 h-3" />
          </button>
          
          <button
            onClick={() => handlePortalSearch("daum")}
            className="flex items-center justify-center gap-1.5 border border-sky-500/10 hover:border-sky-500/20 bg-sky-500/5 hover:bg-sky-500/10 text-sky-400 font-semibold px-2 py-2 rounded-lg text-xs transition-all cursor-pointer"
          >
            D 다음
            <ExternalLink className="w-3 h-3" />
          </button>

          <button
            onClick={() => handlePortalSearch("google")}
            className="flex items-center justify-center gap-1.5 border border-amber-500/10 hover:border-amber-500/20 bg-amber-500/5 hover:bg-amber-500/10 text-amber-500/80 hover:text-amber-500 font-semibold px-2 py-2 rounded-lg text-xs transition-all cursor-pointer"
          >
            G 구글
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};
