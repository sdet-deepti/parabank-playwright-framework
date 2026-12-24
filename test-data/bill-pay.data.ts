// Bill Pay messages and constants. Spec: specs/bill-pay/bill-pay-requirements.md.

export type BillPayPayeeFields = {
    payeeName: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    phone: string;
    accountNumber: string;
    verifyAccount: string;
    amount: string;
};

export const billPayData = {

    formHeading: 'Bill Payment Service',

    formSubcopy: 'Enter payee information',

    successHeading: 'Bill Payment Complete',

    successActivityHint: 'See Account Activity for more details.',

    successMessagePattern: /Bill Payment to .+ in the amount of \$[\d,.-]+ from account \d+ was successful\./,

    /** Small amount: one balance-impacting payment per suite run. */
    validPaymentAmount: '1',

    boundary: {
        zero: '0',
        negative: '-50',
        /** Added to the lowest available balance to build an amount that exceeds it. */
        excessiveMargin: 1,
        nonNumeric: 'abc',
        mismatchVerifyAccount: '0000000000'
    },

    errors: {
        payeeNameRequired: 'Payee name is required.',
        addressRequired: 'Address is required.',
        cityRequired: 'City is required.',
        stateRequired: 'State is required.',
        zipRequired: 'Zip Code is required.',
        phoneRequired: 'Phone number is required.',
        accountRequired: 'Account number is required.',
        accountsMismatch: 'The account numbers do not match.',
        amountEmpty: 'The amount cannot be empty.',
        amountInvalid: 'Please enter a valid amount.'
    },

    /** Must fit a 32-bit int: ParaBank returns HTTP 400 for longer payee account numbers. */
    defaultPayeeAccountNumber: '12345678'

};

export function buildValidPayee(overrides: Partial<BillPayPayeeFields> = {}): BillPayPayeeFields {
    const stamp = Date.now();
    const base: BillPayPayeeFields = {
        payeeName: `ModulePayee${stamp}`,
        address: '123 Main Street',
        city: 'Anytown',
        state: 'CA',
        zipCode: '90210',
        phone: '5551234567',
        accountNumber: billPayData.defaultPayeeAccountNumber,
        verifyAccount: billPayData.defaultPayeeAccountNumber,
        amount: billPayData.validPaymentAmount
    };
    return { ...base, ...overrides };
}
