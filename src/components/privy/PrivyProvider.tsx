import { PhantomProvider, AddressType } from '@phantom/react-sdk';
import { type ReactNode, type FC } from 'react';

export const Provider: FC<{ children: ReactNode }> = ({ children }) => (
    <PhantomProvider
        config={{
            providers: ['google', 'apple', 'phantom', 'injected', 'deeplink'],
            appId: import.meta.env.PUBLIC_PHANTOM_APP_ID,
            addressTypes: [AddressType.solana, AddressType.ethereum],
            authOptions: {
                redirectUrl: `${typeof window !== 'undefined' ? window.location.origin : ''}/auth/callback`,
            },
        }}
        theme={{
            background: '#0d1117',
            text: '#ffffff',
            secondary: '#98979C',
            brand: '#96ffae',
            error: '#ef476f',
            success: '#96ffae',
            borderRadius: '12px',
            overlay: 'rgba(0, 0, 0, 0.8)',
        }}
        appName="FLIPgo"
    >
        {children}
    </PhantomProvider>
);
