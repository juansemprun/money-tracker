// Hardcoded in-memory seed for the showcase demo.
// Every page load rebuilds the exact same dataset, so nothing the visitor
// does can persist. Mirrors the shapes the Express API used to return
// (see server/services/demo.service.js); the store layer populates refs.

// Deterministic PRNG so every load produces identical transaction amounts.
const mulberry32 = seed => () => {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

const round2 = n => Math.round(n * 100) / 100

const daysAgoIso = n => {
    const d = new Date()
    d.setDate(d.getDate() - n)
    d.setHours(12, 0, 0, 0)
    return d.toISOString()
}

export function buildSeedData() {
    const rng = mulberry32(42)
    const rand = (min, max) => round2(min + rng() * (max - min))

    const user = {
        _id: 'user-demo',
        name: 'Demo User',
        username: 'demo',
    }

    const currencies = [
        { _id: 'cur-usd', country: 'United States', currency: 'US Dollar', code: 'USD', symbol: '$' },
        { _id: 'cur-ars', country: 'Argentina', currency: 'Argentine Peso', code: 'ARS', symbol: '$' },
        { _id: 'cur-eur', country: 'Eurozone', currency: 'Euro', code: 'EUR', symbol: '€' },
        { _id: 'cur-gbp', country: 'United Kingdom', currency: 'British Pound', code: 'GBP', symbol: '£' },
    ]

    const accountTypes = [
        { _id: 'at-regular', name: 'Regular', description: 'Day-to-day spending account' },
        { _id: 'at-debt', name: 'Debt', description: 'Credit card or loan' },
        { _id: 'at-savings', name: 'Savings', description: 'Long term savings' },
    ]

    const categories = [
        { _id: 'cat-salary', name: 'Salary', type: 'income', color: '#4caf50', userOwner: user._id },
        { _id: 'cat-freelance', name: 'Freelance', type: 'income', color: '#8bc34a', userOwner: user._id },
        { _id: 'cat-groceries', name: 'Groceries', type: 'expense', color: '#f44336', userOwner: user._id },
        { _id: 'cat-rent', name: 'Rent', type: 'expense', color: '#e91e63', userOwner: user._id },
        { _id: 'cat-transport', name: 'Transport', type: 'expense', color: '#ff9800', userOwner: user._id },
        { _id: 'cat-entertainment', name: 'Entertainment', type: 'expense', color: '#9c27b0', userOwner: user._id },
        { _id: 'cat-health', name: 'Health', type: 'expense', color: '#00bcd4', userOwner: user._id },
    ].map(c => ({ ...c, createdAt: daysAgoIso(200) }))

    const accounts = [
        {
            _id: 'acc-cash-eur',
            name: 'Cash (EUR)',
            type: 'at-regular',
            initialAmount: 500,
            amount: 500,
            currency: 'cur-eur',
            color: '#ff9800',
            userOwner: user._id,
        },
        {
            _id: 'acc-main-bank',
            name: 'Main bank account',
            type: 'at-regular',
            initialAmount: 3200,
            amount: 3200,
            currency: 'cur-eur',
            color: '#3f51b5',
            userOwner: user._id,
        },
        {
            _id: 'acc-emergency-fund',
            name: 'Emergency fund',
            type: 'at-savings',
            initialAmount: 8000,
            amount: 8000,
            currency: 'cur-eur',
            color: '#4caf50',
            userOwner: user._id,
        },
        {
            _id: 'acc-credit-card',
            name: 'Credit card',
            type: 'at-debt',
            initialAmount: -850,
            amount: -850,
            currency: 'cur-eur',
            color: '#f44336',
            userOwner: user._id,
        },
    ].map(a => ({ ...a, createdAt: daysAgoIso(190) }))

    const categoryByName = name => categories.find(c => c.name === name)._id
    const accountByName = name => accounts.find(a => a.name === name)._id

    const transactions = []
    let txSeq = 0
    const tx = (amount, daysAgo, description, type, categoryName, accountName) => {
        txSeq += 1
        transactions.push({
            _id: `tx-${txSeq}`,
            amount: type === 'expense' ? -Math.abs(amount) : Math.abs(amount),
            date: daysAgoIso(daysAgo),
            description,
            type,
            category: categoryByName(categoryName),
            account: accountByName(accountName),
            userOwner: user._id,
            createdAt: daysAgoIso(daysAgo),
        })
    }

    // Six months of history, day by day (same rules as demo.service.js)
    for (let d = 180; d >= 0; d--) {
        const date = new Date(daysAgoIso(d))
        const dom = date.getDate()
        const dow = date.getDay()

        if (dom === 1) {
            tx(2500, d, 'Monthly salary', 'income', 'Salary', 'Main bank account')
        }
        if (dom === 15 && rng() < 0.5) {
            tx(rand(250, 700), d, 'Freelance project', 'income', 'Freelance', 'Main bank account')
        }
        if (dom === 2) {
            tx(400, d, 'Rent payment', 'expense', 'Rent', 'Main bank account')
        }
        if (dow === 6) { // Saturdays: groceries
            tx(rand(70, 130), d, 'Weekly groceries', 'expense', 'Groceries', 'Cash (EUR)')
        }
        if (dow === 1) { // Mondays: transport
            tx(rand(15, 35), d, 'Bus pass', 'expense', 'Transport', 'Cash (EUR)')
        }
        if (dow === 5 && rng() < 0.6) { // Some Fridays out
            tx(rand(25, 80), d, 'Dinner and drinks', 'expense', 'Entertainment', 'Credit card')
        }
        if (dom === 20 && rng() < 0.4) {
            tx(rand(30, 120), d, 'Pharmacy', 'expense', 'Health', 'Credit card')
        }
        if (dom === 10) {
            tx(rand(8, 20), d, 'Streaming subscription', 'expense', 'Entertainment', 'Credit card')
        }
    }

    return { user, currencies, accountTypes, categories, accounts, transactions }
}
