// "$1,234.50", "-$5.00" or "$-5.00" to a number. Anything unparseable becomes 0.
export function parseUsdAmount(text: string): number {
    return Number.parseFloat(text.replace(/[^0-9.-]/g, '')) || 0;
}

// Same rendering ParaBank uses in confirmations: 1 -> "$1.00".
export function formatUsd(amount: string | number): string {
    return `$${Number(amount).toFixed(2)}`;
}
