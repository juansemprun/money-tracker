// Demo-mode service: currencies are hardcoded in the seed.
import { store } from '../data/store'

export default class CurrencyService {
    getAllCurrencies = () => store.getAllCurrencies()
}
