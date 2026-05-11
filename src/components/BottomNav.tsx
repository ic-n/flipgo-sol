import clsx from 'clsx';
import { Activity, LayoutGrid, Lock, MoreHorizontal, Users } from 'lucide-react';
import { useState } from 'react';
import { MobileDrawer } from './MobileDrawer';

interface Props {
    activeTab: string;
}

const tabs = [
    { id: 'discover', label: 'Discover', Icon: LayoutGrid, href: '/' },
    { id: 'live', label: 'Live', Icon: Activity, href: '/channel#m4rco' },
    { id: 'vaults', label: 'Vaults', Icon: Lock, href: '/vaults' },
    { id: 'profile', label: 'Profile', Icon: Users, href: '/profile' },
];

const moreActiveTabs = ['leaderboard', 'dashboard'];

export const BottomNav = ({ activeTab }: Props) => {
    const [drawerOpen, setDrawerOpen] = useState(false);
    const isMoreActive = moreActiveTabs.includes(activeTab);

    return (
        <>
            <nav className="bottom-nav">
                {tabs.map(({ id, label, Icon, href }) => (
                    <a
                        key={id}
                        href={href}
                        className={clsx(
                            'bottom-nav-item',
                            activeTab === id && 'bottom-nav-item-active'
                        )}
                    >
                        <Icon size={22} />
                        <span className="bottom-nav-label">{label}</span>
                    </a>
                ))}
                <button
                    className={clsx(
                        'bottom-nav-item',
                        isMoreActive && 'bottom-nav-item-active'
                    )}
                    onClick={() => setDrawerOpen(true)}
                >
                    <MoreHorizontal size={22} />
                    <span className="bottom-nav-label">More</span>
                </button>
            </nav>
            <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
        </>
    );
};
