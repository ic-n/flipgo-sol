import md5 from 'md5';
import { type FC, type ReactNode, useState, useEffect } from 'react';

const HASH = '944fb45bab2de4a8713aa85b8cb142ef';
const STORAGE_KEY = 'fg_auth2';

export const PasswordGate: FC<{ children: ReactNode }> = ({ children }) => {
    const [authed, setAuthed] = useState(false);
    const [input, setInput] = useState('');
    const [error, setError] = useState(false);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        if (sessionStorage.getItem(STORAGE_KEY) === HASH) setAuthed(true);
        setReady(true);
    }, []);

    if (!ready) return null;
    if (authed) return <>{children}</>;

    const submit = () => {
        if (md5(input) === HASH) {
            sessionStorage.setItem(STORAGE_KEY, HASH);
            setAuthed(true);
        } else {
            setError(true);
            setInput('');
        }
    };

    return (
        <div className="bg-ink-950 fixed inset-0 z-50 flex items-center justify-center">
            <div className="flex w-full max-w-sm flex-col gap-4 p-8">
                <p className="text-ink-400 text-center text-sm font-semibold tracking-widest uppercase">
                    FLIPgo — Private Beta
                </p>
                <input
                    autoFocus
                    type="password"
                    placeholder="Password"
                    value={input}
                    onChange={(e) => {
                        setInput(e.target.value);
                        setError(false);
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && submit()}
                    className="border-ink-700 bg-ink-900 placeholder-ink-500 focus:border-brand-400 rounded-lg border px-4 py-3 text-sm text-white outline-none"
                />
                {error && (
                    <p className="text-center text-xs text-pink-400">
                        Incorrect password
                    </p>
                )}
                <button onClick={submit} className="btn btn-primary w-full">
                    Enter
                </button>
            </div>
        </div>
    );
};
