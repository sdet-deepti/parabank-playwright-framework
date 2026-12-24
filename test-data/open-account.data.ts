// Open New Account messages and constants. Spec: specs/open-account/open-account-requirements.md.
export const openAccountData = {

    minimumOpeningDeposit: 100,

    accountTypes: {
        checking: 'CHECKING',
        savings: 'SAVINGS'
    } as const,

    accountTypeValues: {
        checking: '0',
        savings: '1'
    },

    successHeading: 'Account Opened!',
    successMessage: 'Congratulations, your account is now open.',
    newAccountNumberLabel: 'Your new account number:',

    minimumDepositCopy:
        'A minimum of $100.00 must be deposited into this account at time of opening. Please choose an existing account to transfer funds into the new account.',

    internalErrorMessage: 'An internal error has occurred and has been logged.'

};