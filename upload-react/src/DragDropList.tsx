import React, { useState, useEffect} from "react";
import type { DragEvent } from "react";

type Item = { id?: string | number; label?: string } | string;

export default function DragDropList({ initial = [] as Item[] }) {
    const [items, setItems] = useState<Item[]>(Array.isArray(initial) ? initial : []);

    useEffect(() => setItems(Array.isArray(initial) ? initial : []), [initial]);

    function handleDragStart(e: DragEvent<HTMLLIElement>, index: number) {
        e.dataTransfer.setData("text/plain", String(index));
    }
    function handleDragOver(e: DragEvent<HTMLLIElement>) { e.preventDefault(); }
    function handleDrop(e: DragEvent<HTMLLIElement>, dropIndex: number) {
        e.preventDefault();
        const dragIndex = Number(e.dataTransfer.getData("text/plain"));
        if (Number.isNaN(dragIndex) || dragIndex === dropIndex) return;
        const newItems = [...items];
        const [moved] = newItems.splice(dragIndex, 1);
        newItems.splice(dropIndex, 0, moved);
        setItems(newItems);
    }

    return (
        <ul style={{ listStyle: "none", padding: 0, width: 300 }}>
            {items.map((it, i) => (
                <li key={typeof it === "object" && it.id != null ? String(it.id) : i}
                    draggable
                    onDragStart={(e) => handleDragStart(e, i)}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, i)}
                    style={{ padding: 8, marginBottom: 8, border: "1px solid #ccc" }}>
                    {typeof it === "object" ? it.label ?? String(it) : String(it)}
                </li>
            ))}
        </ul>
    );
}