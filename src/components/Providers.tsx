import { Provider as PrivyProvider } from './privy/PrivyProvider';
import { APIWrapper } from './privy/APIwrapper';
import { PasswordGate } from './PasswordGate';
import { type ReactNode, type FC } from 'react';
import { Toaster } from 'sonner'

export const Providers: FC<{ children: ReactNode }> = ({ children }) => {
    return (
        <PasswordGate>
            <PrivyProvider>
                <Toaster theme="dark" position="bottom-right" />
                <APIWrapper>{children}</APIWrapper>
            </PrivyProvider>
        </PasswordGate>
    );
};
