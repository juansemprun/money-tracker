// Demo-mode service: no HTTP, no backend. All auth operations resolve
// against the in-memory store, so a page refresh resets everything.
import { store } from '../data/store'

export default class AuthService {
    signup = () => store.signup()
    login = () => store.login()
    demoLogin = () => store.demoLogin()
    logout = () => store.logout()
    isLoggedIn = () => store.getLoggedInUser()
}
