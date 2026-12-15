// Demo-mode service: catalog data is hardcoded in the seed.
import { store } from '../data/store'

export default class AccountTypeService {
    getAllAccountTypes = () => store.getAllAccountTypes()
}
