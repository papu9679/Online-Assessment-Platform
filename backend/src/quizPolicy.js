export const quizLimitFor = (role, purchasedCredits = 0) => role === 'ADMIN' ? null : 10 + purchasedCredits;
