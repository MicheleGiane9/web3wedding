import { useEffect, useState } from 'react';
import {
  ConnectButton,
  useCurrentAccount,
  useSignAndExecuteTransaction,
} from '@mysten/dapp-kit';

import {
  getVaultBalance,
  getVaultInfo,
  getVaultHistory,
  buildDepositTx,
  buildWithdrawTx,
} from './sui/client';

import './App.css';

export default function App() {
  const account = useCurrentAccount();
  const { mutate: signAndExecute } = useSignAndExecuteTransaction();

  const [balance, setBalance] = useState(0);
  const [vaultInfo, setVaultInfo] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [recipient, setRecipient] = useState('');

  async function loadAll() {
    const b = await getVaultBalance();
    const info = await getVaultInfo();
    const h = await getVaultHistory();

    setBalance(b);
    setVaultInfo(info);
    setHistory(h);
  }

  useEffect(() => {
    loadAll();
  }, []);

  //Depósito 0.5 SUI
  function handleDeposit() {
    const amountMist = 0.5 * 1_000_000_000;
    const tx = buildDepositTx(amountMist);

    signAndExecute(
      { transaction: tx },
      {
        onSuccess: loadAll,
        onError: (e) => alert(e.message),
      }
    );
  }

  //Saque
  function handleWithdraw() {
    const amountMist = 0.1 * 1_000_000_000;
    const tx = buildWithdrawTx(amountMist, recipient);

    signAndExecute(
      { transaction: tx },
      {
        onSuccess: loadAll,
        onError: (e) => alert(e.message),
      }
    );
  }

  return (
    <div className="container">
      <div className="card">
        <h1>💍 Wedding Vault</h1>

        <ConnectButton />

        <p className="balance">
          Saldo do Cofre: <strong>{balance / 1_000_000_000} SUI</strong>
        </p>

        {vaultInfo && (
          <div className="info">
            <p><strong>Spouse 1:</strong> {vaultInfo.spouse1}</p>
            <p><strong>Spouse 2:</strong> {vaultInfo.spouse2}</p>
            {vaultInfo.jointWallet && (
              <p><strong>Joint Wallet:</strong> {vaultInfo.jointWallet}</p>
            )}
          </div>
        )}

        {account && (
          <>
            <button onClick={handleDeposit}>
              Depositar 0.5 SUI
            </button>

            <input
              placeholder="Endereço para saque"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
            />

            <button onClick={handleWithdraw}>
              Sacar 0.1 SUI
            </button>
          </>
        )}

        <div className="history">
          <h3>📜 Histórico</h3>

          {history.map((tx) => (
            <div key={tx.digest} className="history-item">
              <a
                href={`https://suiexplorer.com/txblock/${tx.digest}?network=devnet`}
                target="_blank"
              >
                {tx.digest.slice(0, 12)}...
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
