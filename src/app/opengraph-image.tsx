// Картинка-превью для ссылок (Telegram, WhatsApp, Facebook…). Собирается при сборке из текущих данных.
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { seasons, summary } from "@/lib/lfc/stats";

export const alt = "L.F.C. — статистика футзала и мини-футбола";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const BLUE = "#5a7afa";

const font = (file: string) => readFile(join(process.cwd(), "src/assets/og-fonts", file));

export default async function Image() {
    const [crest, latin400, cyr400, latin600, cyr600] = await Promise.all([
        readFile(join(process.cwd(), "public/lfc-crest.png")),
        font("inter-latin-400.ttf"),
        font("inter-cyrillic-400.ttf"),
        font("inter-latin-600.ttf"),
        font("inter-cyrillic-600.ttf"),
    ]);

    const s = summary();
    const stats = [
        { label: "Матчей", value: s.played },
        { label: "Побед", value: s.W },
        { label: "Голов", value: s.goalsFor },
        { label: "Сезонов", value: seasons().length },
    ];

    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    padding: "64px 72px",
                    background: "linear-gradient(135deg, #0c0f15 0%, #161a23 60%, #1d2540 100%)",
                    color: "#f3f4f6",
                    fontFamily: "Inter",
                }}
            >
                <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`data:image/png;base64,${crest.toString("base64")}`} width={178} height={200} alt="" />
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        <div style={{ display: "flex", fontSize: 88, fontWeight: 600, lineHeight: 1 }}>L.F.C.</div>
                        <div style={{ display: "flex", fontSize: 34, color: "#aab2bf" }}>{`Футзал и мини-футбол · с 2011 года`}</div>
                    </div>
                </div>

                <div style={{ display: "flex", gap: 20 }}>
                    {stats.map((x) => (
                        <div
                            key={x.label}
                            style={{
                                flex: 1,
                                display: "flex",
                                flexDirection: "column",
                                padding: "22px 28px",
                                borderRadius: 20,
                                background: "rgba(255,255,255,0.05)",
                                border: "1px solid #2a3140",
                                borderTop: `4px solid ${BLUE}`,
                            }}
                        >
                            <div style={{ display: "flex", fontSize: 64, fontWeight: 600, lineHeight: 1.1 }}>{x.value}</div>
                            <div style={{ display: "flex", fontSize: 28, color: "#aab2bf" }}>{x.label}</div>
                        </div>
                    ))}
                </div>
            </div>
        ),
        {
            ...size,
            fonts: [
                { name: "Inter", data: latin400, weight: 400, style: "normal" },
                { name: "Inter", data: cyr400, weight: 400, style: "normal" },
                { name: "Inter", data: latin600, weight: 600, style: "normal" },
                { name: "Inter", data: cyr600, weight: 600, style: "normal" },
            ],
        },
    );
}
