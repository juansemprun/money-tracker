// Demo-mode service: accounts live in the in-memory store.
import { store } from '../data/store'

export default class AccountService {
    getUserAccounts = userId => store.getUserAccounts(userId)
    getOneAccount = accountId => store.getOneAccount(accountId)
    deleteAccount = accountId => store.deleteAccount(accountId)
    newAccount = account => store.newAccount(account)
    editAccount = (accountId, account) => store.editAccount(accountId, account)
}
