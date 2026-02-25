"use client";

import TemplateModal from "./TemplateModal";

type Props = {
    id: string;
    title: string;
    image: string;
    tags: string[];
};

export default function TemplateCard({
    id,
    title,
    image,
    tags,
}: Props) {
    return (
        <TemplateModal title={title} image={image} tags={tags}>
            <div className="group cursor-pointer rounded-xl overflow-hidden bg-white shadow-sm hover:shadow-lg transition">

                <div className="aspect-square overflow-hidden">
                    <img
                        src={image}
                        alt={title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                </div>

                <div className="p-3">
                    <h3 className="text-sm font-medium">{title}</h3>
                </div>

            </div>
        </TemplateModal>
    );
}