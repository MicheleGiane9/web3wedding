import { SuiClient, getFullnodeUrl } from '@mysten/sui/client';
import { Transaction } from '@mysten/sui/transactions';

export const client = new SuiClient({
  url: getFullnodeUrl('devnet'),
});

// IDs do contrato
export const PACKAGE_ID =
  '0xdf146b1b5f83cf99ebd7d518b83336d7144f01e1b93dac3ed2b16df5f09a9972';

export const VAULT_ID =
  '0x59ec074cfa5c19dfed8f509ee071e10fb23410114350940a0b0295d39fa2e583';

//Ler saldo do cofre
export async function getVaultBalance() {
  const obj = await client.getObject({
    id: VAULT_ID,
    options: { showContent: true },
  });

  // @ts-ignore
  return obj.data?.content?.fields?.balance ?? 0;
}

//Ler informações do cofre (quem pode sacar)
export async function getVaultInfo() {
  const obj = await client.getObject({
    id: VAULT_ID,
    options: { showContent: true },
  });

  // @ts-ignore
  const fields = obj.data?.content?.fields;

  return {
    spouse1: fields.spouse1 as string,
    spouse2: fields.spouse2 as string,
    jointWallet: fields.joint_wallet?.vec?.[0] ?? null,
  };
}

//Criar transação de depósito
export function buildDepositTx(amount: number) {
  const tx = new Transaction();

  tx.moveCall({
    target: `${PACKAGE_ID}::wedding::deposit`,
    arguments: [
      tx.object(VAULT_ID),
      tx.splitCoins(tx.gas, [tx.pure.u64(amount)]),
    ],
  });

  return tx;
}

//Criar transação de saque
export function buildWithdrawTx(amount: number, recipient: string) {
  const tx = new Transaction();

  tx.moveCall({
    target: `${PACKAGE_ID}::wedding::withdraw`,
    arguments: [
      tx.object(VAULT_ID),
      tx.pure.u64(amount),
      tx.pure.address(recipient),
    ],
  });

  return tx;
}

//Histórico on-chain
export async function getVaultHistory() {
  const txs = await client.queryTransactionBlocks({
    filter: {
      MoveFunction: {
        package: PACKAGE_ID,
        module: 'wedding',
      },
    },
    options: {
      showInput: true,
      showEffects: true,
    },
    limit: 10,
  });

  return txs.data;
}
