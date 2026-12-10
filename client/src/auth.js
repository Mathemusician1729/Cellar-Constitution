const ROLES = ['admin', 'staff', 'volunteer']

export const logout = () => {
    ['loggedIn', 'role'].forEach((k) => {
        sessionStorage.removeItem(k)
        localStorage.removeItem(k)
    })
}

export const login = (role, keepSignedIn) => {
    logout() // clear any previous login
    const storage = keepSignedIn ? localStorage : sessionStorage
    storage.setItem('loggedIn', 'true')
    storage.setItem('role', String(role).toLowerCase())
}

export const isLoggedIn = () =>
    sessionStorage.getItem('loggedIn') === 'true' || localStorage.getItem('loggedIn') === 'true'

export const getRole = () => {
    const stored = sessionStorage.getItem('role') || localStorage.getItem('role')
    const role = stored ? stored.toLowerCase() : null
    return ROLES.includes(role) ? role : null
}

export const homeFor = (role) => (ROLES.includes(role) ? `/${role}` : '/')