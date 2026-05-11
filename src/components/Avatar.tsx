import { useState } from 'react';
import { UserCircle } from 'lucide-react';

interface AvatarProps {
    src?: string | null;
    twitterUsername?: string | null;
    className?: string;
}

export const Avatar = ({ src, twitterUsername, className }: AvatarProps) => {
    const [failed, setFailed] = useState(false);

    if (src == '/logo2.png') {
        src = undefined;
    }

    const inner =
        src && !failed ? (
            <img
                src={src}
                alt=""
                onError={() => setFailed(true)}
                className={
                    twitterUsername
                        ? 'h-full w-full object-cover'
                        : `object-cover ${className ?? 'h-full w-full'}`
                }
            />
        ) : (
            <UserCircle
                className={
                    twitterUsername
                        ? 'h-full w-full text-slate-500'
                        : `text-slate-500 ${className ?? 'h-full w-full'}`
                }
                strokeWidth={1.5}
            />
        );

    if (!twitterUsername) return inner;

    return (
        <span
            className={`relative inline-block ${className ?? 'h-full w-full'}`}
        >
            {inner}
            <span
                className="absolute -right-0.5 -bottom-0.5 flex h-4 w-4 cursor-pointer items-center justify-center bg-black text-[9px] text-white hover:bg-slate-700"
                onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    window.open(
                        `https://x.com/${twitterUsername}`,
                        '_blank',
                        'noopener'
                    );
                }}
                title={`@${twitterUsername} on X`}
            >
                𝕏
            </span>
        </span>
    );
};
