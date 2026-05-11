import { ConnectBox } from '@phantom/react-sdk';
import { Providers } from './Providers';

export const AuthCallbackAstro = () => (
    <Providers>
        <div className="flex items-center justify-center min-h-screen">
            <ConnectBox />
        </div>
    </Providers>
);
