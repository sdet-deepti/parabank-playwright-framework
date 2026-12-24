// Accounts Overview messages and constants. Spec: specs/accounts-overview/accounts-overview-requirements.md.
export const accountsOverviewData = {

    heading: 'Accounts Overview',

    columnHeaders: ['Account', 'Balance*', 'Available Amount'] as const,

    totalRowLabel: 'Total',

    balanceFootnote: '*Balance includes deposits that may be subject to holds',

    accountTypes: ['CHECKING', 'SAVINGS'] as const,

    accountDetailsHeading: 'Account Details',

    accountActivityHeading: 'Account Activity',

    noTransactionsMessage: 'No transactions found.',

    sampleAccountCount: 3,

    currencyPattern: /^-?\$\d{1,3}(?:,\d{3})*\.\d{2}$|^-?\$\d+\.\d{2}$/

};