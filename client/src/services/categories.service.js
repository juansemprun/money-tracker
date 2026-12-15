// Demo-mode service: categories live in the in-memory store.
import { store } from '../data/store'

export default class CategoryService {
    newCategory = category => store.newCategory(category)
    getUserCategories = userId => store.getUserCategories(userId)
    getUserCategoriesByType = (categoryType, userId) =>
        store.getUserCategoriesByType(categoryType, userId)
    editCategory = (categoryId, category) => store.editCategory(categoryId, category)
    deleteCategory = categoryId => store.deleteCategory(categoryId)
}
