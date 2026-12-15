// Demo-mode service: kept for compatibility; the demo user is built into
// the seed and there is no profile fetch flow that uses it.
import { store } from '../data/store'

export default class UserService {
    getUserProfile = userId => store.getUserProfile(userId)
}
