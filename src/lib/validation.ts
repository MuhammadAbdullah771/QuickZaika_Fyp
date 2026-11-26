/** Pakistani mobile: 03XXXXXXXXX or +923XXXXXXXXX (spaces and dashes ignored). */
export const isPkMobile = (v: string) => /^(\+92|0)3\d{9}$/.test(v.replace(/[\s-]/g, ''))

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())

/** Same rule as the API: at least 8 characters with a letter and a number. */
export const isStrongPassword = (v: string) => v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v)
