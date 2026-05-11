import { usePhantom, useModal, useDisconnect, useAccounts, AddressType } from '@phantom/react-sdk';
import { Wallet } from 'lucide-react';
import { track } from '../../lib/analytics';

function Button() {
    const { isConnected } = usePhantom();
    const { open } = useModal();
    const { disconnect } = useDisconnect();
    const accounts = useAccounts();

    if (isConnected) {
        const solanaAddr = accounts?.find(a => a.addressType === AddressType.solana)?.address;
        const display = solanaAddr
            ? `${solanaAddr.slice(0, 4)}...${solanaAddr.slice(-4)}`
            : 'Connected';

        return (
            <button
                className="btn btn-primary btn-sm"
                onClick={() => { track('wallet_disconnected'); disconnect(); }}
            >
                <Wallet size={16} /> {display}
            </button>
        );
    }

    return (
        <button
            className="btn btn-primary btn-sm"
            onClick={() => { track('wallet_connect_initiated'); open(); }}
        >
            <Wallet size={16} /> Connect
        </button>
    );
}

export default function ConnectWalletButton() {
    return <Button />;
}
