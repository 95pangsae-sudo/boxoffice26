import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const PORT = 3000;
const KOBIS_API_KEY = process.env.KOBIS_API_KEY || "1f7bc6f3875ca2ca41def0599b7f3386";

// Lazy initialize GoogleGenAI as recommended to prevent crash on startup if key is missing but default to process.env.GEMINI_API_KEY
let aiClient: GoogleGenAI | null = null;
function getAiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY가 설정되지 않았습니다. Settings -> Secrets 패널에서 등록이 필요합니다.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();

  // Middleware to parse JSON
  app.use(express.json());

  // API routes
  // 1. Get Daily Box Office list
  app.get("/api/boxoffice", async (req, res) => {
    try {
      const date = req.query.date as string;
      if (!date || !/^\d{8}$/.test(date)) {
        return res.status(400).json({ error: "Invalid date format. Expected YYYYMMDD." });
      }

      const url = `http://kobis.or.kr/kobisopenapi/webservice/rest/boxoffice/searchDailyBoxOfficeList.json?key=${KOBIS_API_KEY}&targetDt=${date}`;
      console.log(`Fetching box office data for ${date}...`);
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`KOBIS API returned status ${response.status}`);
      }
      
      const data = await response.json();
      res.json(data);
    } catch (error: any) {
      console.error("Error fetching box office data: ", error);
      res.status(500).json({ error: error.message || "Failed to fetch box office data" });
    }
  });

  // 2. Get movie details by movieCd
  app.get("/api/movie/:code", async (req, res) => {
    try {
      const { code } = req.params;
      if (!code) {
        return res.status(400).json({ error: "Movie code is required" });
      }

      const url = `http://www.kobis.or.kr/kobisopenapi/webservice/rest/movie/searchMovieInfo.json?key=${KOBIS_API_KEY}&movieCd=${code}`;
      console.log(`Fetching movie details for code ${code}...`);

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`KOBIS API returned status ${response.status}`);
      }

      const data = await response.json();
      res.json(data);
    } catch (error: any) {
      console.error("Error fetching movie info: ", error);
      res.status(500).json({ error: error.message || "Failed to fetch movie details" });
    }
  });

  // 3. Generate structured movie review using Gemini API
  app.post("/api/review", async (req, res) => {
    try {
      const { movieNm, directors, genres, nations, userComment } = req.body;
      if (!movieNm) {
        return res.status(400).json({ error: "영화 제목(movieNm)은 필수 요소입니다." });
      }
      if (!userComment || userComment.trim() === "") {
        return res.status(400).json({ error: "간단한 감상평(userComment)을 입력해주세요." });
      }

      const ai = getAiClient();
      
      const prompt = `
        다음 영화 정보를 기반으로 제가 작성한 간단한 한 줄 평리뷰를 녹여내어, 전문 평론가가 쓴 듯한 깊이 있고 풍성하며 아름다운 상세 감상평(영화 에세이/칼럼 형식)을 작성해 주세요. 
        
        [영화 정보]
        - 제목: ${movieNm}
        - 장르: ${genres || "기타"}
        - 제작국가: ${nations || "한국/기타"}
        - 감독: ${directors || "정보 없음"}

        [사용자의 간단평]
        "${userComment}"

        [작성 방식 가이드라인]
        1. 사용자의 간단 감상평에 담겨 있는 뉘앙스(긍정/부정, 아쉬움, 특정 요소 칭찬 등)를 적극 반영하여 이를 세련된 문장 스타일로 증폭시켜 주세요. 만약 부정적인 비평이라면 논리적이면서 품위 있는 어조로 비판하고, 칭찬이라면 감성적이고 감동적인 여운을 살려 주세요.
        2. 글의 구성:
           - [리뷰 제목]: 감성적이고 가슴 와닿는 시적인 한글 한 줄 타이틀
           - [작품세계와 첫인상 (서론)]: 영화 장르적 배경 및 감독의 색깔 언급
           - [심층 해석과 시선 (본론)]: 사용자의 한 줄 평 포인트를 중심으로 왜 그렇게 느껴졌는지 구체적 영화 구조/내용을 통해 뒷받침
           - [최종 감상 및 총평 (결론)]: 최종 2~3줄 요약 평론 및 추천 여부
        3. 전체 분량은 주관적 해석을 정돈하여 다소 정성적인 문맥을 포함해 한글 약 500~700자 분량으로 풍부하게 도출해 주세요.
        4. 결과물은 마크다운(Markdown) 포맷으로 문단 단락을 구분하여 깔끔하고 우아하게 표현해 주세요.
      `;

      console.log(`Generating detailed review for movie: ${movieNm}...`);
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "당신은 매혹적인 필력을 지닌 대한민국 대표 영화 평론가이자 문화 예술 분야 칼럼니스트입니다. 지적이면서도 서정적인 어조로, 사용자의 소박한 한 줄 소감을 바탕으로 대작 평론에 준하는 기품 있는 마크다운 리뷰를 대필해 주어야 합니다. 반말 대신 정중하고 품위 있는 해요체(존댓말)를 구사해 주십시오.",
          temperature: 0.85,
        }
      });

      const generatedText = response.text;
      if (!generatedText) {
        throw new Error("상세 감상평이 정상적으로 생성되지 않았습니다.");
      }

      res.json({ review: generatedText });
    } catch (error: any) {
      console.error("Error generating detailed review: ", error);
      res.status(500).json({ error: error.message || "상세 감상평을 생성하는 과정에서 에러가 발생했습니다." });
    }
  });

  // Serve static assets in production, and run Vite dev server in development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server started on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Server start error: ", err);
  process.exit(1);
});
