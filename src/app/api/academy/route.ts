import { NextResponse } from "next/server";
import { connection } from "next/server";
import {
  isValidAcademyData,
  readServerAcademyData,
  writeServerAcademyData,
} from "@/lib/serverStore";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
};

export async function GET() {
  await connection();
  try {
    const data = await readServerAcademyData();
    return NextResponse.json(data, { headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error("Failed to read academy.json:", error);
    return NextResponse.json(
      { error: "서버 데이터 파일을 읽지 못했습니다." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body: unknown = await request.json();
    if (!isValidAcademyData(body)) {
      return NextResponse.json(
        { error: "올바르지 않은 데이터 형식입니다." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const saved = await writeServerAcademyData(body);
    return NextResponse.json(
      { ok: true, data: saved, savedAt: new Date().toISOString() },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("Failed to write academy.json:", error);
    return NextResponse.json(
      { error: "서버 데이터 파일에 저장하지 못했습니다." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
