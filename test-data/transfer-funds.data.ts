// Transfer Funds messages and constants. Spec: specs/transfer-funds/transfer-funds-requirements.md.
export const transferFundsData = {

    heading: 'Transfer Funds',

    successHeading: 'Transfer Complete!',

    /** Small valid amount to limit balance impact when TF_006 runs once per suite. */
    validTransferAmount: '1',

    amountFieldProbeValue: '1.50',

    /** Fund opening a second account when the customer has only one. */
    minimumOpeningDepositForSecondAccount: 100,

    negative: {
        zero: '0',
        negative: '-10',
        /** Observed rendering of the negative amount in the confirmation (sign before the dollar sign). */
        negativeConfirmation: '-$10.00',
        alphabetic: 'xyz',
        /** Added to the lowest available balance to build an amount that exceeds it. */
        excessiveMargin: 1,
        sameAccountAmount: '5'
    },

    errors: {
        internal: 'An internal error has occurred and has been logged.'
    },

    transferMessagePattern: /has been transferred from account #\d+ to account #\d+/i

};