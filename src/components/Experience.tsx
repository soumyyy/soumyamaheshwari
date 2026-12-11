import Link from "next/link";
import ExperienceItem from "./ExperienceItem";

export default function Experience() {
    return (
        <>
            <ExperienceItem
                date="ongoing"
                title="product & engineering"
                role="freelance"
                location="remote"
                summary="i take client projects from the first conversation through design, launch and handover."
                bullets={[
                    <>i built <Link href="/work/billinsight">billinsight</Link> to find receipts in a camera roll and turn them into expense records.</>,
                    <>i also built a photo archive and sites for <Link href="/work/vanshita">vanshita</Link> and <Link href="/work/bykritika">kritika</Link>.</>,
                    "i make sure clients can run the tools themselves after handover.",
                ]}
            />
            <ExperienceItem
                date="jul – aug 2026"
                title="financial modeling & valuation"
                role="freelance"
                location="remote"
                summary="i built financial models and valued startups preparing to raise money."
                bullets={[
                    "i used the valuations to help founders decide what to ask investors for.",
                    "i documented the assumptions behind each figure so founders could explain their numbers in the room.",
                ]}
            />
            <ExperienceItem
                date="jan 2024 – jan 2025"
                title="babykavach"
                role="founder’s office"
                location="gurugram"
                summary="i worked on the website and app parents used to track vaccinations and medical records."
                bullets={[
                    "i planned how to present health data to parents and worked on the react components that displayed it.",
                    "i worked on the path from a first visit to an enquiry and managed ad budgets and content for the launch.",
                ]}
            />
            <ExperienceItem
                date="nov 2022 – jan 2024"
                title="komma financial technologies"
                role="founder’s office"
                location="gurugram & pune"
                summary="i turned the founders’ requirements for investing tools into product flows for engineers."
                bullets={[
                    "i worked with engineers to ship updates to the website and internal tools.",
                    "i documented how the team handled day-to-day operations and led interns across analytics, marketing and fintech research.",
                ]}
            />
        </>
    );
}
