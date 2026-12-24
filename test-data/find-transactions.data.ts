// Find Transactions messages and constants. Spec: specs/find-transactions/find-transactions-requirements.md.

export const findTransactionsData = {

    formHeading: 'Find Transactions',

    resultsHeading: 'Transaction Results',

    detailHeading: 'Transaction Details',

    /** Small bill payment used only when no activity rows exist for seeding searches. */
    seedPaymentAmount: '1',

    negative: {
        unknownTransactionId: '99999999',
        nonNumericTransactionId: 'abc',
        dateWithNoTransactions: '01-01-1990',
        invalidRangeFrom: '12-31-2025',
        invalidRangeTo: '01-01-2025',
        amountNoMatch: '0.01',
        invalidAmount: 'xyz'
    },

    errors: {
        invalidTransactionId: 'Invalid transaction ID',
        invalidAmount: 'Invalid amount',
        invalidDateFormat: 'Invalid date format'
    }

};