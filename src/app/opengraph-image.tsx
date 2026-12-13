// Картинка-превью для ссылок (Telegram, WhatsApp, Facebook…): герб по центру на тёмном фоне
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "L.F.C. — статистика футзала и мини-футбола";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
    const crest = await readFile(join(process.cwd(), "public/lfc-crest.png"));

    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "radial-gradient(circle at center, #1d2540 0%, #0c0f15 70%)",
                }}
            >
                {/* Герб 446×500 — по центру, чтобы не обрезался и в квадратных превью */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`data:image/png;base64,${crest.toString("base64")}`} width={401} height={450} alt="" />
            </div>
        ),
        size,
    );
}
