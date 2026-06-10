// Auth related actions
export const LOGIN_USER = 'LOGIN_USER';
export const LOGIN_SUCCESS = 'LOGIN_SUCCESS';
export const LOGIN_FAIL = 'LOGIN_FAIL';
export const LOGOUT_USER = 'LOGOUT_USER';
export const REGISTER_USER = 'REGISTER_USER';
export const REGISTER_USER_SUCCESSFUL = 'REGISTER_USER_SUCCESSFUL';
export const REGISTER_USER_FAILED = 'REGISTER_USER_FAILED';
export const FORGET_PASSWORD = 'FORGET_PASSWORD';
export const FORGET_PASSWORD_SUCCESS = 'FORGET_PASSWORD_SUCCESS';
export const FORGET_PASSWORD_FAIL = 'FORGET_PASSWORD_FAIL';

// API error
export const API_FAILED = 'API_FAILED';

export const registerUser = (user) => {
    return {
        type: REGISTER_USER,
        payload: { user }
    };
};

export const registerUserSuccessful = (user) => {
    return {
        type: REGISTER_USER_SUCCESSFUL,
        payload: user
    };
};

export const registerUserFailed = (error) => {
    return {
        type: REGISTER_USER_FAILED,
        payload: error
    };
};

export const loginUser = (user) => {
    return {
        type: LOGIN_USER,
        payload: { user }
    };
};

export const loginSuccess = (user) => {
    return {
        type: LOGIN_SUCCESS,
        payload: user
    };
};

export const loginFail = (error) => {
    return {
        type: LOGIN_FAIL,
        payload: error
    };
};

export const logoutUser = () => {
    return {
        type: LOGOUT_USER
    };
};

export const forgetPassword = (email) => {
    return {
        type: FORGET_PASSWORD,
        payload: { email }
    };
};

export const forgetPasswordSuccess = (message) => {
    return {
        type: FORGET_PASSWORD_SUCCESS,
        payload: message
    };
};

export const forgetPasswordFail = (error) => {
    return {
        type: FORGET_PASSWORD_FAIL,
        payload: error
    };
};

export const apiError = (error) => {
    return {
        type: API_FAILED,
        payload: error
    };
}; 