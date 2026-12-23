import Section from "@/components/ui/Section";

const subpages = [
    { href: "/blog", label: "blog" },
];

export default function AdminPage() {
    return (
        <main className="py-10">
            <Section title="admin">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {subpages.map((s) => (
                        <a
                            key={s.href}
                            href={s.href}
                            className="border border-white/10 rounded-2xl p-6 group block"
                        >
                            <h3 className="text-lg text-center font-semibold group-hover:text-(--accent) transition">{s.label}</h3>
                        </a>
                    ))}
                </div>
            </Section>
        </main>
    );
}
