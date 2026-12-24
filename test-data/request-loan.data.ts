// Request Loan messages and constants. Spec: specs/request-loan/request-loan-requirements.md.
export const requestLoanData = {

    formHeading: 'Apply for a Loan',

    resultHeading: 'Loan Request Processed',

    errorHeading: 'Error!',

    /** Approved on a customer with funds; ParaBank opens a new account and moves the down payment. */
    loanAmount: '500',
    downPayment: '10',

    status: {
        approved: 'Approved',
        denied: 'Denied'
    },

    messages: {
        approved: 'Congratulations, your loan has been approved.',
        insufficientDownPayment: 'You do not have sufficient funds for the given down payment.',
        loanTooLarge: 'We cannot grant a loan in that amount with your available funds.',
        internalError: 'An internal error has occurred and has been logged.'
    },

    negative: {
        hugeLoanAmount: '99999999',
        zero: '0',
        negativeLoanAmount: '-50',
        negativeDownPayment: '-10',
        nonNumeric: 'xyz',
        /** Added to the source account's available balance to build a down payment it cannot cover. */
        downPaymentMargin: 1000
    },

    /** ParaBank shows the loan date as MM-DD-YYYY. */
    datePattern: /^\d{2}-\d{2}-\d{4}$/

};
