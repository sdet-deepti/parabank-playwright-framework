export const parabankE2eData = {

    openNewAccount: {
        accountType: 'SAVINGS' as const
    },

    transferFunds: {
        amount: '100'
    },

    // Same shape as BillPayPayeeFields (test-data/bill-pay.data.ts); paid from the first account in the dropdown.
    billPay: {
        payeeName: 'abc',
        address: 'bareilly',
        city: 'bareily123',
        state: 'uttar pradesh',
        zipCode: '243001',
        phone: '8888888888',
        accountNumber: '1234567890',
        verifyAccount: '1234567890',
        amount: '200'
    },

    // Applied from the account opened in step 2 (only $100), so the down payment below is always more than it holds.
    requestLoan: {
        loanAmount: '500',
        downPaymentExceedsBalance: '10000',
        insufficientFundsMessage: 'You do not have sufficient funds for the given down payment.'
    }

};
