import { FormSection } from "@/components/form-section";
import { Hero } from "@/components/hero";
import { MatchesSection } from "@/components/matches-section";
import { ScorersSection } from "@/components/scorers-section";

export default function HomePage() {
    return (
        <>
            <Hero />
            <MatchesSection />
            <FormSection />
            <ScorersSection />
        </>
    );
}
