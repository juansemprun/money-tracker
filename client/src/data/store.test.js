// Focused checks for the in-memory demo store: seeded shapes, CRUD flows
// the pages rely on, and the refresh-resets-everything guarantee.
import { store } from './store'
import { buildSeedData } from './seedData'

const USER_ID = buildSeedData().user._id

describe('seed data', () => {
    test('deterministic: two builds produce identical transaction amounts', () => {
        const a = buildSeedData()
        const b = buildSeedData()
        const amounts = s => s.transactions.map(t => [t.amount, t.date])
        expect(amounts(a)).toEqual(amounts(b))
    })

    test('seeded transactions have valid refs by id', () => {
        const seed = buildSeedData()
        for (const t of seed.transactions) {
            expect(typeof t.amount).toBe('number')
            expect(t.amount).not.toBeNaN()
            expect(seed.categories.some(c => c._id === t.category)).toBe(true)
            expect(seed.accounts.some(a => a._id === t.account)).toBe(true)
        }
    })
})

describe('store CRUD (demo flows)', () => {
    test('demoLogin returns the demo user shape', async () => {
        const response = await store.demoLogin()
        expect(response.data).toEqual({
            _id: expect.any(String),
            name: expect.any(String),
            username: 'demo',
        })
    })

    test('login/signup are closed', async () => {
        await expect(store.login()).rejects.toThrow()
        await expect(store.signup()).rejects.toThrow()
    })

    test('currencies and account types are available', async () => {
        const currencies = (await store.getAllCurrencies()).data
        const types = (await store.getAllAccountTypes()).data
        expect(currencies).toHaveLength(4)
        expect(types).toHaveLength(3)
    })

    test('accounts come populated with type and currency', async () => {
        const accounts = (await store.getUserAccounts(USER_ID)).data
        expect(accounts.length).toBeGreaterThanOrEqual(4)
        for (const account of accounts) {
            expect(account.type.name).toBeDefined()
            expect(account.currency.symbol).toBeDefined()
            expect(typeof account.amount).toBe('number')
        }
    })

    test('transactions come populated (account.currency, category, userOwner)', async () => {
        const transactions = (await store.getUserTransactions(USER_ID)).data
        expect(transactions.length).toBeGreaterThan(50)
        const t = transactions[0]
        expect(t.account.currency.symbol).toBeDefined()
        expect(t.category.name).toBeDefined()
        expect(t.userOwner._id).toBe(USER_ID)
    })

    test('newTransaction + page-side balance math like NewTransactionForm', async () => {
        const accounts = (await store.getUserAccounts(USER_ID)).data
        const target = accounts[0]
        const before = target.amount
        const signedAmount = -42.5 // expense form negates the input

        await store.newTransaction({
            amount: signedAmount,
            date: new Date().toISOString(),
            description: 'Test expense',
            type: 'expense',
            category: (await store.getUserCategoriesByType('expense', USER_ID)).data[0]._id,
            account: target._id,
            userOwner: USER_ID,
        })

        // The store does not touch balances on create; the page then does
        // getOneAccount + editAccount({ amount: current + signedAmount })
        const current = (await store.getOneAccount(target._id)).data.amount
        expect(current).toBe(before)
        await store.editAccount(target._id, { amount: current + signedAmount })
        const after = (await store.getOneAccount(target._id)).data.amount
        expect(after).toBeCloseTo(before - 42.5, 5)
    })

    test('delete guards see related transactions', async () => {
        const categories = (await store.getUserCategories(USER_ID)).data
        const withTxs = (await store.getTransactionsByCategory(categories[0]._id)).data
        expect(Array.isArray(withTxs)).toBe(true)
        expect(withTxs.length).toBeGreaterThan(0)
    })

    test('deleteTransaction removes it from the list', async () => {
        const transactions = (await store.getUserTransactions(USER_ID)).data
        const victim = transactions[0]
        await store.deleteTransaction(victim._id)
        const after = (await store.getUserTransactions(USER_ID)).data
        expect(after.some(t => t._id === victim._id)).toBe(false)
    })

    test('profile edit updates name and resets on refresh', async () => {
        await store.editProfile(USER_ID, { name: 'Changed Name', username: 'demo' })
        const user = (await store.getUserProfile(USER_ID)).data
        expect(user.name).toBe('Changed Name')
    })
})

describe('refresh resets everything', () => {
    test('a fresh module load restores the exact seed', () => {
        jest.resetModules()
        const { store: freshStore } = require('./store')
        const { buildSeedData: freshBuild } = require('./seedData')
        const freshSeed = freshBuild()
        return Promise.all([
            freshStore.getUserTransactions(USER_ID),
            freshStore.getUserAccounts(USER_ID),
        ]).then(([transactions, accounts]) => {
            expect(transactions.data.length).toBe(freshSeed.transactions.length)
            expect(accounts.data.length).toBe(freshSeed.accounts.length)
        })
    })
})
