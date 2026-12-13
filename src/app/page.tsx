import { FormSection } from "@/components/form-section";
import { Hero } from "@/components/hero";
import { MatchesSection } from "@/components/matches-section";
import { StandingsSection } from "@/components/standings-section";
import { ScorersSection } from "@/components/scorers-section";

export default function HomePage() {
    return (
        <>
            <Hero />
            <MatchesSection />
            <StandingsSection />
            <FormSection />
            <ScorersSection />
        </>
    );
}
