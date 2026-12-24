import { parabankLoginData } from './parabank-login.data';

// Logout constants. Spec: specs/logout/logout-requirements.md. Credentials come from parabank-registration.data.ts.
export const logoutData = {

    // ParaBank may append ?ConnType=JDBC to the post-logout URL.
    loginUrlPattern: /\/index\.htm/,

    // While logged out ParaBank keeps the requested URL, shows Customer Login and an internal error in the panel.
    loggedOutPanelError: parabankLoginData.internalErrorMessage,

    protectedPages: {
        overview: { path: 'overview.htm', heading: 'Accounts Overview' },
        transfer: { path: 'transfer.htm', heading: 'Transfer Funds' },
        billPay: { path: 'billpay.htm', heading: 'Bill Payment Service' },
        openAccount: { path: 'openaccount.htm', heading: 'Open New Account' },
        findTransactions: { path: 'findtrans.htm', heading: 'Find Transactions' },
        requestLoan: { path: 'requestloan.htm', heading: 'Apply for a Loan' }
    }

};
