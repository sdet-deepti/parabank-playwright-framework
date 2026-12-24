export interface ParabankRegistrationForm {

    firstName: string;
    lastName: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    phone: string;
    ssn: string;
    username: string;
    password: string;
    confirmPassword: string;

}

// Login and (first-time) sign-up credentials. registration-state.json only skips register — it does not store the user.
export const parabankRegistrationData: ParabankRegistrationForm = {

    firstName: 'John',
    lastName: 'path',
    address: 'Ram vihar colony',
    city: 'bareilly',
    state: 'uttar pradesh',
    zipCode: '243001',
    phone: '9999999999',
    ssn: '7656787678',
    username: 'kaixang',
    password: 'xang',
    confirmPassword: 'xang'

};