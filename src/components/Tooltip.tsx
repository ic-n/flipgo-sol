import {
    flip,
    offset,
    shift,
    useFloating,
    useHover,
    useInteractions,
} from '@floating-ui/react';
import { useRef, useState, type FC, type ReactNode } from 'react';

export const Tooltip: FC<{ children: ReactNode; label: string }> = ({
    children,
    label,
}) => {
    const [open, setOpen] = useState(false);
    const arrowRef = useRef(null);

    const { refs, floatingStyles, context } = useFloating({
        open,
        onOpenChange: setOpen,
        placement: 'top',
        middleware: [offset(6), flip(), shift({ padding: 4 })],
    });

    const hover = useHover(context);
    const { getReferenceProps, getFloatingProps } = useInteractions([hover]);

    return (
        <>
            <span ref={refs.setReference} {...getReferenceProps()}>
                {children}
            </span>
            {open && (
                <div
                    ref={refs.setFloating}
                    style={floatingStyles}
                    {...getFloatingProps()}
                    className="z-50 rounded bg-neutral-800 px-2 py-1 font-mono text-xs text-white shadow-md"
                >
                    {label}
                </div>
            )}
        </>
    );
};
