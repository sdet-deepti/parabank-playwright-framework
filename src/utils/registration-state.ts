import { existsSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

export interface RegistrationState {
    registered: boolean;
}

const stateFilePath = join(process.cwd(), 'registration-state.json');

export function loadRegistrationState(): RegistrationState | null {

    if (!existsSync(stateFilePath)) {
        return null;
    }

    return JSON.parse(readFileSync(stateFilePath, 'utf-8')) as RegistrationState;
}

// True when sign-up was already done (or you registered manually on ParaBank). Login always uses test-data.
export function isUserRegistered(): boolean {

    const state = loadRegistrationState();

    return state?.registered === true;
}

export function saveRegistrationState(): void {

    const state: RegistrationState = { registered: true };

    writeFileSync(stateFilePath, JSON.stringify(state, null, 4));
}