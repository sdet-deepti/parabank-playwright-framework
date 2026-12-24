// Login negative-test inputs and expected messages. Valid credentials come from parabank-registration.data.ts.
export const parabankLoginData = {

    emptyCredentialsMessage: 'Please enter a username and password.',
    invalidCredentialsMessage: 'The username and password could not be verified.',

    wrongPassword: 'wrong-password-123',
    unknownUsername: 'no_such_user_9f3a',
    internalErrorMessage: 'An internal error has occurred and has been logged.'

};
