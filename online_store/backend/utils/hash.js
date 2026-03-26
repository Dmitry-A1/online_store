import argon2 from 'argon2';

// хэштрование пароля
export async function hashPassword(password) {
    return await argon2.hash(password);
}

//проверка пароля

export async function verifyPassword(hash, password) {
    return await argon2.verify(hash, password);
}