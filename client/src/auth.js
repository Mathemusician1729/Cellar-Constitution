const ROLES = ['admin', 'staff', 'volunteer']

export const logout = () => {
    ['loggedIn', 'role', 'userId'].forEach((k) => {
        sessionStorage.removeItem(k)
        localStorage.removeItem(k)
    })
}

export const login = (role, keepSignedIn, userId) => {
    logout() // clear any previous login
    const storage = keepSignedIn ? localStorage : sessionStorage
    storage.setItem('loggedIn', 'true')
    storage.setItem('role', String(role).toLowerCase())
    if (userId) storage.setItem('userId', String(userId))
}

export const isLoggedIn = () =>
    sessionStorage.getItem('loggedIn') === 'true' || localStorage.getItem('loggedIn') === 'true'

export const getRole = () => {
    const stored = sessionStorage.getItem('role') || localStorage.getItem('role')
    const role = stored ? stored.toLowerCase() : null
    return ROLES.includes(role) ? role : null
}

export const getUserId = () =>
    sessionStorage.getItem('userId') || localStorage.getItem('userId') || null

export const homeFor = (role) => (ROLES.includes(role) ? `/${role}` : '/')