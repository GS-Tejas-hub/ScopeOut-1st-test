import React, { useState, useEffect } from 'react';
import StickyNote from './StickyNote';

declare global {
    interface Window {
        __isMultiSelection?: boolean;
    }
}

interface StickyNoteWrapperProps {
    data: any;
    id: string;
    selected?: boolean;
}

const StickyNoteWrapper: React.FC<StickyNoteWrapperProps> = ({ data, id, selected }) => {
    const [isMultiSelection, setIsMultiSelection] = useState(window.__isMultiSelection || false);

    useEffect(() => {
        // Listen for custom events that indicate multi-selection state changes
        const handleMultiSelectionChange = (event: CustomEvent) => {
            setIsMultiSelection(event.detail.isMultiSelection);
        };

        // Listen for the custom event
        window.addEventListener('multiSelectionChanged', handleMultiSelectionChange as EventListener);

        return () => {
            window.removeEventListener('multiSelectionChanged', handleMultiSelectionChange as EventListener);
        };
    }, []);

    return <StickyNote data={data} id={id} selected={selected} isMultiSelection={isMultiSelection} />;
};

export default StickyNoteWrapper;
