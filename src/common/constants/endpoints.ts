export const ENDPOINTS = {
    AUTH: {
        BASE: 'auth',
        REGISTER: 'register',
        LOGIN: 'login',
        VERIFY_EMAIL: 'verify-email',
        FORGOT_PASSWORD: 'forgot-password',
        RESET_PASSWORD: 'reset-password',
    },
    ORDER: {
        BASE: 'order',
        ID: ':id',
        STATUS: ':id/status',
    },
    PAYMENT: {
        BASE: 'payment',
        ID: ':id',
    },
    PRODUCT: {
        BASE: 'product',
        ID: ':id',
    },
    USER: {
        BASE: 'user',
    }
};
