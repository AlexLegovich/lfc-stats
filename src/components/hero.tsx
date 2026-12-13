"use client";

import { Card, Col, Flex, Row, Statistic, Typography } from "antd";
import Image from "next/image";
import { usePalette } from "@/components/providers";
import { matches, summary } from "@/lib/lfc/stats";

export const Hero = () => {
    const p = usePalette();
    const s = summary();
    const first = matches[0]?.date.slice(0, 4);

    const stats = [
        { title: "Матчи", value: s.played },
        { title: "Победы", value: s.W, suffix: <span style={{ fontSize: 14, color: p.text2 }}>{Math.round(s.winPct)}%</span>, color: p.win },
        { title: "Ничьи", value: s.D, color: p.draw },
        { title: "Поражения", value: s.L, color: p.loss },
        { title: "Мячи", value: `${s.goalsFor}:${s.goalsAgainst}` },
        { title: "Очки за игру", value: s.pointsPerGame.toFixed(2) },
    ];

    return (
        <Flex vertical gap={16} id="top">
            <Card styles={{ body: { padding: 0 } }} style={{ overflow: "hidden" }}>
                <div style={{ position: "relative" }}>
                    <Flex align="center" justify="space-between" gap={24} style={{ position: "relative", padding: "24px" }}>
                        <Flex vertical gap={8} style={{ maxWidth: 560 }}>
                            <Typography.Title level={1} style={{ margin: 0, fontSize: 16, fontWeight: 600, lineHeight: 1.4 }}>
                                L.F.C. — все результаты
                            </Typography.Title>
                            <Typography.Paragraph type="secondary" style={{ margin: 0, fontSize: 14 }}>
                                Футзал и мини-футбол в Grandliiga с {first} года. Матчи по сезонам, форма команды и лучшие бомбардиры.
                            </Typography.Paragraph>
                        </Flex>
                        <Image
                            src="/lfc-crest.png"
                            alt="Герб L.F.C."
                            width={446}
                            height={500}
                            priority
                            className="lfc-hide-mobile"
                            style={{ position: "relative", height: 96, width: "auto", filter: "drop-shadow(0 8px 16px rgba(0,0,0,.18))" }}
                        />
                    </Flex>
                </div>
            </Card>

            <Row gutter={[16, 16]}>
                {stats.map((x) => (
                    <Col key={x.title} xs={12} sm={8} lg={4}>
                        <Card size="small" style={{ height: "100%" }}>
                            <Statistic
                                title={x.title}
                                value={x.value}
                                suffix={x.suffix}
                                styles={{ content: { fontWeight: 600, color: x.color ?? p.text } }}
                            />
                        </Card>
                    </Col>
                ))}
            </Row>
        </Flex>
    );
};
