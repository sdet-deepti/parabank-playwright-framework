import { ParabankRegistrationForm } from './parabank-registration.data';

// Messages read from the live register.htm page (see specs/registration/registration-requirements.md).
export const parabankRegisterMessages = {

    success: 'Your account was created successfully. You are now logged in.',
    firstNameRequired: 'First name is required.',
    lastNameRequired: 'Last name is required.',
    addressRequired: 'Address is required.',
    cityRequired: 'City is required.',
    stateRequired: 'State is required.',
    zipCodeRequired: 'Zip Code is required.',
    ssnRequired: 'Social Security Number is required.',
    usernameRequired: 'Username is required.',
    passwordRequired: 'Password is required.',
    confirmRequired: 'Password confirmation is required.',
    passwordsMismatch: 'Passwords did not match.',
    usernameExists: 'This username already exists.'

};

// Fresh customer per call so positive tests never collide with an existing username. Never returns "admin".
export function buildNewUser(): ParabankRegistrationForm {

    const username = `reg${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

    return {
        firstName: 'Spec',
        lastName: 'User',
        address: '1 Road',
        city: 'City',
        state: 'ST',
        zipCode: '11111',
        phone: '9999999999',
        ssn: '111223333',
        username,
        password: 'probe-pass',
        confirmPassword: 'probe-pass'
    };
}
