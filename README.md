# LinkedIn extension for Event Forwarding

[![Build Status](https://img.shields.io/github/actions/workflow/status/adobe/reactor-extension-linkedin-edge/node.js.yml?style=flat)](https://github.com/adobe/reactor-extension-linkedin-edge/actions)
[![Coverage Status](https://coveralls.io/repos/github/adobe/reactor-extension-linkedin-edge/badge.svg?branch=main)](https://coveralls.io/github/adobe/reactor-extension-linkedin-edge?branch=main)
[![npm (scoped with tag)](https://img.shields.io/npm/v/@adobe/reactor-extension-linkedin-edge.svg?style=flat)](https://www.npmjs.com/package/@adobe/reactor-extension-linkedin-edge)

Send data using LinkedIn's Conversion API. Conversion tracking lets you see what a user does on your websites, in your mobile apps, or in your physical stores.

## Get started

To get started:

1. Install [node.js](https://nodejs.org/).
2. Clone the repository.
3. After navigating into the project directory, install project dependencies by running `npm install`.

### Scripts

To run tests a single time, run the following command:

`npm run test`

To run tests continually while developing, run the following command:

`npm run test:watch`

To ensure your code meets our linting standards, run the following command:

`npm run lint`

To run the extension inside reactor-sandbox:

`npm run sandbox`

To create a build, run the following command:

`npm run build`

To create the extension package, run the following command:

`npm run package`

## Phone matching

The Send Conversion action supports phone matching using LinkedIn API version
`202611`. Configure **Phone Number (plaintext or SHA256)** with a literal value
or an Adobe data element. The saved setting is `user_identification.sha256_phone`;
the API identifier is `SHA256_PHONE`. Phone alone is sufficient and can coexist
with other identifiers.

A 64-character hexadecimal SHA256 string is sent unchanged, without hashing it
again. Its original normalization cannot be verified. Plaintext must be a string
beginning with `+` and its country calling code. Spaces, parentheses, hyphens, and
dots are removed; the resulting number must have 2-15 digits, starting with a
nonzero digit. The leading `+` is removed before SHA256 hashing and hex encoding.
For example, `+1 (650) 555-1212` becomes `16505551212` before hashing.

Country codes are never inferred; convert national numbers to E.164 before
supplying them. Validation checks syntax, not whether a number or calling code
is assigned. Data-element values are checked at runtime after resolution.
Invalid input fails the action before sending a request, with an error that
does not contain the value. Plaintext phone values are never sent to LinkedIn.

## Contributing

Contributions are welcomed! Read the [Contributing Guide](./.github/CONTRIBUTING.md) for more information.

## Licensing

This project is licensed under the Apache V2 License. See [LICENSE](LICENSE) for more information.
