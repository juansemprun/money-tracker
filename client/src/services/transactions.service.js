// Demo-mode service: transactions live in the in-memory store.
import { store } from '../data/store'

export default class TransactionService {
    newTransaction = transaction => store.newTransaction(transaction)
    getUserTransactions = userId => store.getUserTransactions(userId)
    getTransactionsByCategory = categoryId => store.getTransactionsByCategory(categoryId)
    getTransactionsByAccount = accountId => store.getTransactionsByAccount(accountId)
    editTransaction = (transactionId, transaction) =>
        store.editTransaction(transactionId, transaction)
    deleteTransaction = transactionId => store.deleteTransaction(transactionId)
}
