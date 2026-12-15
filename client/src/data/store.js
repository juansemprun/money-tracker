// In-memory data store for the showcase demo.
// Module state lives only for the current page load: a browser refresh
// re-imports the module and rebuilds the exact seed dataset.
// All operations return promises shaped like the old axios responses
// ({ data: ... }) so the service layer and pages keep working unchanged.

import { buildSeedData } from './seedData'

const seed = buildSeedData()

const state = {
    user: seed.user,
    currencies: seed.currencies,
    accountTypes: seed.accountTypes,
    categories: seed.categories,
    accounts: seed.accounts,
    transactions: seed.transactions,
}

const clone = value => JSON.parse(JSON.stringify(value))
const nowIso = () => new Date().toISOString()
const nextId = prefix => `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1e6)}`

const findById = (list, id) => list.find(item => item._id === id)

const findCurrency = id => findById(state.currencies, id)
const findAccountType = id => findById(state.accountTypes, id)
const findCategory = id => findById(state.categories, id)
const findAccount = id => findById(state.accounts, id)

const populateAccount = account => {
    if (!account) return account
    return {
        ...clone(account),
        type: clone(findAccountType(account.type)),
        currency: clone(findCurrency(account.currency)),
    }
}

const populateTransaction = transaction => {
    if (!transaction) return transaction
    const account = findAccount(transaction.account)
    return {
        ...clone(transaction),
        account: populateAccount(account),
        category: clone(findCategory(transaction.category)),
        userOwner: clone(state.user),
    }
}

const sanitizeUser = () => clone({
    _id: state.user._id,
    name: state.user.name,
    username: state.user.username,
})

// ----- auth -----

export const store = {
    getLoggedInUser() {
        // No persisted session in demo mode: a refresh always logs out,
        // which is consistent with data resetting on refresh.
        return Promise.resolve({ data: null })
    },

    demoLogin() {
        return Promise.resolve({ data: sanitizeUser() })
    },

    logout() {
        return Promise.resolve({ data: null })
    },

    // Registration is closed in demo mode.
    signup() {
        return Promise.reject(new Error('Registration is closed — this is a demo app'))
    },

    login() {
        return Promise.reject(new Error('Registration is closed — use the demo access button'))
    },

    editProfile(userId, changes) {
        // Password changes are meaningless in demo mode; name/username apply.
        if (changes.name !== undefined) state.user.name = changes.name
        if (changes.username !== undefined) state.user.username = changes.username
        return Promise.resolve({ data: sanitizeUser() })
    },

    getUserProfile() {
        return Promise.resolve({ data: sanitizeUser() })
    },

    // ----- lookups -----

    getAllCurrencies() {
        return Promise.resolve({ data: clone(state.currencies) })
    },

    getAllAccountTypes() {
        return Promise.resolve({ data: clone(state.accountTypes) })
    },

    // ----- categories -----

    getUserCategories(userId) {
        const list = state.categories.filter(c => c.userOwner === userId)
        return Promise.resolve({ data: clone(list) })
    },

    getUserCategoriesByType(categoryType, userId) {
        const list = state.categories.filter(
            c => c.type === categoryType && c.userOwner === userId
        )
        return Promise.resolve({ data: clone(list) })
    },

    newCategory(category) {
        const created = {
            _id: nextId('cat'),
            name: category.name,
            type: category.type,
            color: category.color || '#9e9e9e',
            userOwner: category.userOwner || state.user._id,
            createdAt: nowIso(),
        }
        state.categories.push(created)
        return Promise.resolve({ data: clone(created) })
    },

    editCategory(categoryId, changes) {
        const category = findCategory(categoryId)
        if (!category) {
            return Promise.reject(new Error('Category not found'))
        }
        if (changes.name !== undefined) category.name = changes.name
        return Promise.resolve({ data: clone(category) })
    },

    deleteCategory(categoryId) {
        const index = state.categories.findIndex(c => c._id === categoryId)
        if (index === -1) {
            return Promise.reject(new Error('Category not found'))
        }
        state.categories.splice(index, 1)
        return Promise.resolve({ data: { _id: categoryId } })
    },

    // ----- accounts -----

    getUserAccounts(userId) {
        const list = state.accounts
            .filter(a => a.userOwner === userId)
            .map(populateAccount)
        return Promise.resolve({ data: list })
    },

    getOneAccount(accountId) {
        const account = findAccount(accountId)
        if (!account) {
            return Promise.reject(new Error('Account not found'))
        }
        return Promise.resolve({ data: populateAccount(account) })
    },

    newAccount(account) {
        const created = {
            _id: nextId('acc'),
            name: account.name,
            type: account.type,
            initialAmount: Number(account.initialAmount) || 0,
            amount: account.amount !== undefined ? Number(account.amount) : Number(account.initialAmount) || 0,
            currency: account.currency,
            color: account.color || '#0099cc',
            image: account.image,
            userOwner: account.userOwner || state.user._id,
            createdAt: nowIso(),
        }
        state.accounts.push(created)
        return Promise.resolve({ data: populateAccount(created) })
    },

    editAccount(accountId, changes) {
        const account = findAccount(accountId)
        if (!account) {
            return Promise.reject(new Error('Account not found'))
        }
        if (changes.name !== undefined) account.name = changes.name
        if (changes.amount !== undefined) account.amount = Number(changes.amount)
        if (changes.initialAmount !== undefined) account.initialAmount = Number(changes.initialAmount)
        if (changes.color !== undefined) account.color = changes.color
        return Promise.resolve({ data: populateAccount(account) })
    },

    deleteAccount(accountId) {
        const index = state.accounts.findIndex(a => a._id === accountId)
        if (index === -1) {
            return Promise.reject(new Error('Account not found'))
        }
        state.accounts.splice(index, 1)
        return Promise.resolve({ data: { _id: accountId } })
    },

    // ----- transactions -----

    getUserTransactions(userId) {
        const list = state.transactions
            .filter(t => t.userOwner === userId)
            .map(populateTransaction)
            .sort((a, b) => new Date(b.date) - new Date(a.date))
        return Promise.resolve({ data: list })
    },

    getTransactionsByCategory(categoryId) {
        const list = state.transactions
            .filter(t => t.category === categoryId)
            .map(populateTransaction)
        return Promise.resolve({ data: list })
    },

    getTransactionsByAccount(accountId) {
        const list = state.transactions
            .filter(t => t.account === accountId)
            .map(populateTransaction)
        return Promise.resolve({ data: list })
    },

    newTransaction(transaction) {
        const account = findAccount(transaction.account)
        if (!account) {
            return Promise.reject(new Error('Account not found'))
        }
        const created = {
            _id: nextId('tx'),
            amount: Number(transaction.amount),
            date: transaction.date,
            description: transaction.description,
            type: transaction.type,
            category: transaction.category,
            account: transaction.account,
            userOwner: transaction.userOwner || state.user._id,
            createdAt: nowIso(),
        }

        return Promise.resolve({ data: populateTransaction(created) })
    },

    editTransaction(transactionId, changes) {
        const transaction = findById(state.transactions, transactionId)
        if (!transaction) {
            return Promise.reject(new Error('Transaction not found'))
        }
        if (changes.amount !== undefined) transaction.amount = Number(changes.amount)
        if (changes.date !== undefined) transaction.date = changes.date
        if (changes.description !== undefined) transaction.description = changes.description
        if (changes.type !== undefined) transaction.type = changes.type
        if (changes.category !== undefined) transaction.category = changes.category
        return Promise.resolve({ data: populateTransaction(transaction) })
    },

    deleteTransaction(transactionId) {
        const index = state.transactions.findIndex(t => t._id === transactionId)
        if (index === -1) {
            return Promise.reject(new Error('Transaction not found'))
        }
        state.transactions.splice(index, 1)
        return Promise.resolve({ data: { _id: transactionId } })
    },
}

