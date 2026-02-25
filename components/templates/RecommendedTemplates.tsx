"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import TemplateCard from "./TemplateCard";

type Template = {
    id: string;
    title: string;
    displayImages: string[];
    tags: string[];
};

export default function RecommendedTemplates({
    currentTags,
}: {
    currentTags: string[];
}) {
    const [templates, setTemplates] = useState<Template[]>([]);

    useEffect(() => {
        if (!currentTags.length) return;

        const fetchRecommendations = async () => {
            const q = query(
                collection(db, "templates"),
                where("status", "==", "approved")
            );

            const snapshot = await getDocs(q);

            const allTemplates: Template[] = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...(doc.data() as Omit<Template, "id">),
            }));

            // Simple tag overlap scoring
            const scored = allTemplates.map((template) => {
                const overlap = template.tags.filter((tag) =>
                    currentTags.includes(tag)
                ).length;

                return { ...template, score: overlap };
            });

            const sorted = scored
                .filter((t) => t.score > 0)
                .sort((a, b) => b.score - a.score)
                .slice(0, 5);

            setTemplates(sorted);
        };

        fetchRecommendations();
    }, [currentTags]);

    if (!templates.length) return null;

    return (
        <div className="mt-10">
            <h3 className="text-lg font-semibold mb-4">
                Similar Templates
            </h3>

            <div className="grid grid-cols-2 gap-4">
                {templates.map((template) => (
                    <TemplateCard
                        key={template.id}
                        id={template.id}
                        title={template.title}
                        image={template.displayImages[0]}
                        tags={template.tags}
                    />
                ))}
            </div>
        </div>
    );
}