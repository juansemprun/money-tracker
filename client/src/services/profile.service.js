// Demo-mode service: profile lives in the in-memory store.
import { store } from '../data/store'

export default class ProfileService {
    editProfile = (userId, user) => store.editProfile(userId, user)
    getUserProfile = userId => store.getUserProfile(userId)
}
