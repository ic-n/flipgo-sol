import { BellRing, Search } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Avatar } from './Avatar';
import ConnectWalletButton from './privy/ConnectWalletButton';
import { useCurrentUser } from '../hooks/useCurrentUser';

const FAKE_ADDRESS = '0xb83de012dba672c76a7dbbbf3e459cb59d7d6e36';

export const Header = () => {
    const currentUser = useCurrentUser();
    const [fakeMode, setFakeMode] = useState(
        typeof window !== 'undefined' &&
            localStorage.getItem('fakeaddress') === FAKE_ADDRESS
    );

    const toggleFake = () => {
        if (fakeMode) {
            localStorage.removeItem('fakeaddress');
        } else {
            localStorage.setItem('fakeaddress', FAKE_ADDRESS);
        }
        window.location.reload();
    };

    return (
        <header className="header">
            <a href="/" className="md:hidden">
                <img src="/logo2.png" alt="FLIPgo" className="h-7 w-auto" />
            </a>

            <div className="hidden w-1/3 md:block">
                <div className="search-wrapper group">
                    <Search className="search-icon z-50" size={18} />
                    <input
                        type="text"
                        placeholder="Search traders, vaults, or tokens..."
                        className="search-input"
                    />
                </div>
            </div>

            <div className="header-actions">
                {typeof window !== 'undefined' &&
                    window.location.hostname === 'localhost' && (
                        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-400 select-none">
                            <input
                                type="checkbox"
                                checked={fakeMode}
                                onChange={toggleFake}
                                className="accent-brand-400 h-3.5 w-3.5"
                            />
                            Debug address
                        </label>
                    )}
                <ConnectWalletButton />

                {/* todo: notifications panel */}
                <button
                    className="notification-btn"
                    onClick={() => toast.error('Not available in beta')}
                >
                    <BellRing size={20} />
                    <span className="notification-badge"></span>
                </button>

                <div
                    className="h-8 w-8 cursor-pointer overflow-hidden rounded-full border border-slate-600 bg-slate-700"
                    onClick={() =>
                        toast.warning('Your channel has no public URL', {
                            id: 'no-slug-warning',
                            description:
                                'Set a username slug so viewers (and you) can find your channel.',
                            duration: Infinity,
                            action: {
                                label: 'Set up profile',
                                onClick: () => {
                                    window.location.href = '/profile?edit=1';
                                },
                            },
                        })
                    }
                >
                    <Avatar src={currentUser.avatarUrl} twitterUsername={currentUser.twitterUsername} />
                </div>
            </div>
        </header>
    );
};
