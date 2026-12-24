# Registration requirements - ParaBank

Specification for **Customer registration** (`register.htm`). Status: **automated** in `tests/parabank/1-register.spec.ts` (**14** test runs: REG_001–REG_004 in one test, REG_005–REG_017 individual cases).

Module index: [specs/README.md](../README.md). Related: [login-requirements.md](../login/login-requirements.md) (saved customer used by REG_005 and `ensureParabankSession`).

## Implementation

| Piece | Location |
|-------|----------|
| Spec | `tests/parabank/1-register.spec.ts` |
| Validation messages, `buildNewUser()` | `test-data/parabank-register-new-user.data.ts` |
| Saved customer (duplicate username only; never overwritten by tests) | `test-data/parabank-registration.data.ts` |
| Register page | `src/pages/parabank/register.page.ts` |
| Session helper (REG_005 login) | `src/utils/parabank-session.ts` |
| Skip-login flag | `registration-state.json` (gitignored; not used inside register spec) |

Positive runs create **new** users via `buildNewUser()` (unique username each call). REG_005 uses the saved username from `parabankRegistrationData` and proves login still works afterward.

## Requirements

| ID | Requirement | Priority | Automated test |
|----|-------------|----------|----------------|
| REQ-REG-001 | A customer can submit a complete registration form with valid data | Must | REG_001 |
| REQ-REG-002 | A unique username is accepted | Must | REG_002 |
| REQ-REG-003 | Success shows the confirmation message | Must | REG_003 |
| REQ-REG-004 | After successful registration the customer is signed in (Log Out visible, not on login URL) | Must | REG_004 |
| REQ-REG-005 | Registering an existing username is rejected without changing the saved account | Must | REG_005 |
| REQ-REG-006 | Empty first name is rejected with a visible error | Must | REG_006 |
| REQ-REG-007 | Empty last name is rejected | Must | REG_007 |
| REQ-REG-008 | Empty username is rejected | Must | REG_008 |
| REQ-REG-009 | Empty password is rejected | Must | REG_009 |
| REQ-REG-010 | Empty password confirmation is rejected | Must | REG_010 |
| REQ-REG-011 | Password and confirmation must match | Must | REG_011 |
| REQ-REG-012 | Empty address is rejected | Must | REG_012 |
| REQ-REG-013 | Empty city is rejected | Must | REG_013 |
| REQ-REG-014 | Empty state is rejected | Must | REG_014 |
| REQ-REG-015 | Empty zip code is rejected | Must | REG_015 |
| REQ-REG-016 | Empty SSN is rejected | Must | REG_016 |
| REQ-REG-017 | Phone number may be left blank; registration still succeeds | Should | REG_017 |

## Observed behaviour (ParaBank register.htm)

| Item | Behaviour |
|------|-----------|
| Heading | `Signing up is easy!` |
| Submit | **Register** posts the form; on success the register button is hidden and the success sentence is shown. |
| Success text | `Your account was created successfully. You are now logged in.` |
| Field validation | One `.error` span per failed rule; messages are in the DOM and shown when invalid. Tests assert `.error` text via `errorMessages` (visible errors only for negative cases). |
| Duplicate username | Separate message `This username already exists.` (`usernameExistsError`); user stays on `register.htm`, not logged in. |
| Phone | Only optional field; empty phone still allows success. |

## Test cases

| ID | Steps (summary) | Expected result |
|----|-----------------|-----------------|
| REG_001–004 | Open `register.htm`, submit `buildNewUser()`, step through assertions | Register button hidden; no username-exists error; success message exact text; **Log Out** visible; URL not `index.htm` |
| REG_005 | `ensureParabankSession`, log out, register with saved username/password, then log in as saved user | `This username already exists.`; remain on register; saved login still opens overview |
| REG_006–016 | Submit `buildNewUser()` with one field cleared or password mismatch | Single expected `.error` message; success hidden; no Log Out; URL `/register\.htm/`; register form still shown |
| REG_017 | Submit `buildNewUser()` with `phone: ''` | Success message; no errors; logged in |

### Expected validation messages (automation)

| Case | Message |
|------|---------|
| REG_006 | `First name is required.` |
| REG_007 | `Last name is required.` |
| REG_008 | `Username is required.` |
| REG_009 | `Password is required.` |
| REG_010 | `Password confirmation is required.` |
| REG_011 | `Passwords did not match.` |
| REG_012 | `Address is required.` |
| REG_013 | `City is required.` |
| REG_014 | `State is required.` |
| REG_015 | `Zip Code is required.` |
| REG_016 | `Social Security Number is required.` |
| REG_005 | `This username already exists.` |

## Traceability

| Requirement | Test ID |
|-------------|---------|
| REQ-REG-001–004 | REG_001, REG_002, REG_003, REG_004 (one Playwright test, four steps) |
| REQ-REG-005 | REG_005 |
| REQ-REG-006–016 | REG_006–REG_016 |
| REQ-REG-017 | REG_017 |

**Verify:** `npx playwright test tests/parabank/1-register.spec.ts --project=chromium`

## Locator reference

| Field / control | Locator |
|-----------------|---------|
| First name | `#customer.firstName` |
| Last name | `#customer.lastName` |
| Address | `#customer.address.street` |
| City | `#customer.address.city` |
| State | `#customer.address.state` |
| Zip code | `#customer.address.zipCode` |
| Phone | `#customer.phoneNumber` |
| SSN | `#customer.ssn` |
| Username | `#customer.username` |
| Password | `#customer.password` |
| Confirm password | `#repeatedPassword` |
| Register | role `button` name `Register` |
| Errors | `.error` (assert visible text in tests) |
| Username exists | text `This username already exists.` |
| Success | text `Your account was created successfully. You are now logged in.` |

## Notes

- Do not register over `parabankRegistrationData` in other specs; the session helper may register that user only when the shared database lost it.
- REG_005 is the only register test that calls `ensureParabankSession`; all other cases start from the register page only.