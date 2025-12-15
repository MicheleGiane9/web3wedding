module wedding::wedding {

    use sui::object;
    use sui::tx_context;
    use sui::transfer;
    use sui::balance::{Self, Balance};
    use sui::coin::{Self, Coin};
    use sui::sui::SUI;

    //struct nft casamento
    public struct MarriageNFT has key {
        id: object::UID,
        spouse1: address,
        spouse2: address,
        active: bool,
    }

    //struct guardar fundos do casal
    public struct MarriageVault has key {
        id: object::UID,
        spouse1: address,
        spouse2: address,
        joint_wallet: option::Option<address>,
        active: bool,
        balance: Balance<SUI>,
    }

    //função casamento + vault
    entry fun create_marriage(
        spouse2: address,
        ctx: &mut tx_context::TxContext
    ) {
        let spouse1 = tx_context::sender(ctx);
        assert!(spouse1 != spouse2, 0);

        // nft do casamento
        let marriage = MarriageNFT {
            id: object::new(ctx),
            spouse1,
            spouse2,
            active: true,
        };

        // vault começa vazio
        let vault = MarriageVault {
            id: object::new(ctx),
            spouse1,
            spouse2,
            joint_wallet: option::none<address>(),
            active: true,
            balance: balance::zero<SUI>(),
        };

        transfer::share_object(marriage);
        transfer::share_object(vault);
    }
    //função despositar sui
    entry fun deposit(
        vault: &mut MarriageVault,
        coin: Coin<SUI>
    ) {
        // qualquer pessoa pode depositar
        let value = coin::into_balance(coin);
        balance::join(&mut vault.balance, value);
    }
   
    //função sacar, só de destinos permitidos
   entry fun withdraw(
    vault: &mut MarriageVault,
    amount: u64,
    to: address,
    ctx: &mut tx_context::TxContext
) {
    let sender = tx_context::sender(ctx);

    assert!(vault.active, 1);
    assert!(amount > 0, 5);

    assert!(
        sender == vault.spouse1 || sender == vault.spouse2,
        2
    );

    let allowed =
        to == vault.spouse1 ||
        to == vault.spouse2 ||
        (option::is_some(&vault.joint_wallet) &&
         option::borrow(&vault.joint_wallet) == &to);

    assert!(allowed, 3);

    assert!(
        balance::value(&vault.balance) >= amount,
        4
    );

    let withdrawn = balance::split(&mut vault.balance, amount);
    let coin = coin::from_balance(withdrawn, ctx);

    transfer::public_transfer(coin, to);
}


    //definir carteira conjunta
    entry fun set_joint_wallet(
        vault: &mut MarriageVault,
        wallet: address,
        ctx: &tx_context::TxContext
    ) {
        let sender = tx_context::sender(ctx);

        assert!(
            sender == vault.spouse1 || sender == vault.spouse2,
            4
        );

        vault.joint_wallet = option::some(wallet);
    }

    //função divorcio, bloqueia vault
    entry fun divorce(
        marriage: &mut MarriageNFT,
        vault: &mut MarriageVault,
        ctx: &tx_context::TxContext
    ) {
        let sender = tx_context::sender(ctx);

        assert!(
            sender == marriage.spouse1 || sender == marriage.spouse2,
            5
        );

        marriage.active = false;
        vault.active = false;
    }
}
