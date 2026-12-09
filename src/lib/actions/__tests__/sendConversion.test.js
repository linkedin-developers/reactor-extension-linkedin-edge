/*
Copyright 2023 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0
Unless required by applicable law or agreed to in writing, software distributed under
the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/

/* eslint-disable camelcase */

const { createHash, webcrypto } = require('crypto');
const sendWebConversion = require('../sendConversion');
const arc = {};

describe('Send Conversion library module', () => {
  beforeAll(() => {
    if (!global.crypto) {
      global.crypto = webcrypto;
    }
  });

  test('makes a fetch call to the provided url', () => {
    const fetch = jest.fn(() => Promise.resolve({}));

    const extensionSettings = {
      authentication: {
        accessToken: 'tsecret'
      }
    };

    const settings = {
      user_identification: {
        sha256_email: 'email@email.com'
      },
      user_data: {
        firstName: 'name'
      },
      event: {
        conversion: 'urn:lla:llaParterConversion:12345',
        conversionHappenedAt: 123,
        conversionValue: {
          currencyCode: 'USD',
          amount: '10'
        }
      }
    };

    const utils = {
      fetch: fetch,
      getSettings: () => settings,
      getExtensionSettings: () => extensionSettings
    };

    return sendWebConversion({ arc, utils }).then(() => {
      expect(fetch).toHaveBeenCalledWith(
        'https://api.linkedin.com/rest/conversionEvents',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
            Authorization: 'Bearer tsecret'
          }),
          body:
            '{' +
            '"conversion":"urn:lla:llaParterConversion:12345",' +
            '"conversionHappenedAt":123,' +
            '"conversionValue":{' +
            '"currencyCode":"USD",' +
            '"amount":"10"' +
            '},' +
            '"user":{' +
            '"userIds":[{' +
            '"idType":"SHA256_EMAIL",' +
            '"idValue":"f3273dd18d95bc19d51d3e6356e4a679e6f13824497272a270e7bb540b0abb9d"' +
            '}],' +
            '"userInfo":{' +
            '"firstName":"name"' +
            '}' +
            '}' +
            '}'
        })
      );
    });
  });

  test('transforms a conversion ID to a URN', () => {
    const fetch = jest.fn(() => Promise.resolve({}));

    const extensionSettings = {
      authentication: {
        accessToken: 'tsecret'
      }
    };

    const settings = {
      user_identification: {
        sha256_email: 'email@email.com'
      },
      event: {
        conversion: '12345',
        conversionHappenedAt: 123
      }
    };

    const utils = {
      fetch: fetch,
      getSettings: () => settings,
      getExtensionSettings: () => extensionSettings
    };

    return sendWebConversion({ arc, utils }).then(() => {
      expect(fetch).toHaveBeenCalledWith(
        'https://api.linkedin.com/rest/conversionEvents',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json'
          }),
          body:
            '{' +
            '"conversion":"urn:lla:llaPartnerConversion:12345",' +
            '"conversionHappenedAt":123,' +
            '"user":{' +
            '"userIds":[{' +
            '"idType":"SHA256_EMAIL",' +
            '"idValue":"f3273dd18d95bc19d51d3e6356e4a679e6f13824497272a270e7bb540b0abb9d"' +
            '}]' +
            '}' +
            '}'
        })
      );
    });
  });

  test('throws an error when a hashable value is not string or a number', async () => {
    const fetch = jest.fn(() => Promise.resolve({}));

    const extensionSettings = {
      authentication: {
        accessToken: 'tsecret'
      }
    };

    const settings = {
      user_identification: {
        sha256_email: { a: 'email@email.com' }
      },
      user_data: {
        firstName: 'name'
      },
      event: {
        conversion: 'urn.lla.llaParterConversion:12345',
        conversionHappenedAt: 123,
        conversionValue: {
          currencyCode: 'USD',
          amount: '10'
        }
      }
    };

    const utils = {
      fetch: fetch,
      getSettings: () => settings,
      getExtensionSettings: () => extensionSettings
    };
    try {
      await sendWebConversion({ arc, utils });
    } catch (e) {
      expect(e.message).toBe(
        'The value of the "Email" field is not a string or a number. ' +
          'Cannot generate a SHA-256 string.'
      );
    }
  });

  test('makes a fetch call with the configuration settings overridden', () => {
    const fetch = jest.fn(() => Promise.resolve({}));

    const extensionSettings = {
      authentication: {
        accessToken: 'tsecret'
      }
    };

    const settings = {
      user_identification: {
        sha256_email: 'email@email.com'
      },
      user_data: {
        firstName: 'name'
      },
      event: {
        conversion: 'urn:lla:llaParterConversion:12345',
        conversionHappenedAt: 123,
        conversionValue: {
          currencyCode: 'USD',
          amount: '10'
        }
      },
      authentication: {
        accessToken: 'anotheraccesstoken'
      }
    };

    const utils = {
      fetch: fetch,
      getSettings: () => settings,
      getExtensionSettings: () => extensionSettings
    };

    return sendWebConversion({ arc, utils }).then(() => {
      expect(fetch).toHaveBeenCalledWith(
        'https://api.linkedin.com/rest/conversionEvents',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
            Authorization: 'Bearer anotheraccesstoken'
          }),
          body:
            '{' +
            '"conversion":"urn:lla:llaParterConversion:12345",' +
            '"conversionHappenedAt":123,' +
            '"conversionValue":{' +
            '"currencyCode":"USD",' +
            '"amount":"10"' +
            '},' +
            '"user":{' +
            '"userIds":[{' +
            '"idType":"SHA256_EMAIL",' +
            '"idValue":"f3273dd18d95bc19d51d3e6356e4a679e6f13824497272a270e7bb540b0abb9d"' +
            '}],' +
            '"userInfo":{' +
            '"firstName":"name"' +
            '}' +
            '}' +
            '}'
        })
      );
    });
  });

  test('throws a clear error when access token is missing', async () => {
    const fetch = jest.fn(() => Promise.resolve({}));

    const utils = {
      fetch,
      getSettings: () => ({
        user_identification: { sha256_email: 'email@email.com' },
        event: { conversion: '12345', conversionHappenedAt: 123 }
      }),
      getExtensionSettings: () => ({ authentication: {} })
    };

    await expect(sendWebConversion({ arc, utils })).rejects.toThrow(
      'LinkedIn access token is required. Create an access token by configuring a Secret ' +
        'in Event Forwarding with the LinkedIn OAuth 2 type, then reference it in the ' +
        'extension or action settings.'
    );
  });

  test('does not crash when getExtensionSettings returns undefined', async () => {
    const fetch = jest.fn(() => Promise.resolve({}));

    const utils = {
      fetch,
      getSettings: () => ({
        user_identification: { sha256_email: 'email@email.com' },
        event: { conversion: '12345', conversionHappenedAt: 123 },
        authentication: { accessToken: 'token-from-settings' }
      }),
      getExtensionSettings: () => undefined
    };

    await expect(sendWebConversion({ arc, utils })).resolves.toBeDefined();
    expect(fetch).toHaveBeenCalledWith(
      'https://api.linkedin.com/rest/conversionEvents',
      expect.objectContaining({
        headers: expect.objectContaining({
          'X-Restli-Protocol-Version': '2.0.0',
          Authorization: 'Bearer token-from-settings'
        })
      })
    );
  });

  test('throws a clear error when user_identification or event settings are missing', async () => {
    const fetch = jest.fn(() => Promise.resolve({}));

    const utils = {
      fetch,
      getSettings: () => ({
        authentication: { accessToken: 'tsecret' }
      }),
      getExtensionSettings: () => ({})
    };

    await expect(sendWebConversion({ arc, utils })).rejects.toThrow(
      'LinkedIn conversion settings are missing required fields. Configure at least one ' +
        'user identifier and the conversion event details in the action settings.'
    );
  });

  test('throws a clear error when user_identification is an empty object', async () => {
    const fetch = jest.fn(() => Promise.resolve({}));

    const utils = {
      fetch,
      getSettings: () => ({
        user_identification: {},
        event: { conversion: '12345', conversionHappenedAt: 123 },
        authentication: { accessToken: 'tsecret' }
      }),
      getExtensionSettings: () => ({})
    };

    await expect(sendWebConversion({ arc, utils })).rejects.toThrow(
      'LinkedIn conversion settings are missing required fields. Configure at least one ' +
        'user identifier and the conversion event details in the action settings.'
    );
  });

  test('migrates legacy user_data.country to countryCode for backward compatibility', () => {
    const fetch = jest.fn(() => Promise.resolve({}));

    const utils = {
      fetch,
      getSettings: () => ({
        user_identification: { sha256_email: 'email@email.com' },
        user_data: { firstName: 'name', country: 'US' },
        event: { conversion: '12345', conversionHappenedAt: 123 },
        authentication: { accessToken: 'tsecret' }
      }),
      getExtensionSettings: () => ({})
    };

    return sendWebConversion({ arc, utils }).then(() => {
      const fetchOptions = fetch.mock.calls[0][1];
      const parsedBody = JSON.parse(fetchOptions.body);
      expect(parsedBody.user.userInfo.countryCode).toBe('US');
      expect(parsedBody.user.userInfo.country).toBeUndefined();
      expect(parsedBody.user.userInfo.firstName).toBe('name');
    });
  });

  test('omits userInfo when user_data is not configured', () => {
    const fetch = jest.fn(() => Promise.resolve({}));

    const utils = {
      fetch,
      getSettings: () => ({
        user_identification: { sha256_email: 'email@email.com' },
        event: { conversion: '12345', conversionHappenedAt: 123 },
        authentication: { accessToken: 'tsecret' }
      }),
      getExtensionSettings: () => ({})
    };

    return sendWebConversion({ arc, utils }).then(() => {
      const fetchOptions = fetch.mock.calls[0][1];
      const parsedBody = JSON.parse(fetchOptions.body);
      expect(parsedBody.user.userInfo).toBeUndefined();
    });
  });

  test('maps gaid to GOOGLE_AID idType', () => {
    const fetch = jest.fn(() => Promise.resolve({}));

    const utils = {
      fetch,
      getSettings: () => ({
        user_identification: { gaid: 'abcd-1234' },
        event: { conversion: '12345', conversionHappenedAt: 123 },
        authentication: { accessToken: 'tsecret' }
      }),
      getExtensionSettings: () => ({})
    };

    return sendWebConversion({ arc, utils }).then(() => {
      const fetchOptions = fetch.mock.calls[0][1];
      const parsedBody = JSON.parse(fetchOptions.body);
      expect(parsedBody.user.userIds).toEqual([
        { idType: 'GOOGLE_AID', idValue: 'abcd-1234' }
      ]);
    });
  });

  test('maps ip_address to PLAINTEXT_IP_ADDRESS idType', () => {
    const fetch = jest.fn(() => Promise.resolve({}));

    const utils = {
      fetch,
      getSettings: () => ({
        user_identification: { ip_address: '192.168.0.1' },
        event: { conversion: '12345', conversionHappenedAt: 123 },
        authentication: { accessToken: 'tsecret' }
      }),
      getExtensionSettings: () => ({})
    };

    return sendWebConversion({ arc, utils }).then(() => {
      const fetchOptions = fetch.mock.calls[0][1];
      const parsedBody = JSON.parse(fetchOptions.body);
      expect(parsedBody.user.userIds).toEqual([
        { idType: 'PLAINTEXT_IP_ADDRESS', idValue: '192.168.0.1' }
      ]);
    });
  });

  describe('hashed identifiers (version 202611)', () => {
    const HASH_A = 'a'.repeat(64);
    const HASH_B = 'b'.repeat(64);
    const HASH_C = 'C'.repeat(64);

    const run = (settings) => {
      const fetch = jest.fn(() => Promise.resolve({}));
      const utils = {
        fetch,
        getSettings: () => ({
          ...settings,
          authentication: { accessToken: 'tsecret' }
        }),
        getExtensionSettings: () => ({})
      };
      return { fetch, promise: sendWebConversion({ arc, utils }) };
    };

    const baseEvent = { conversion: '12345', conversionHappenedAt: 123 };

    test('sends LinkedIn-Version 202611', async () => {
      const { fetch, promise } = run({
        user_identification: { sha256_ip_address: HASH_A },
        event: { ...baseEvent }
      });
      await promise;
      expect(fetch.mock.calls[0][1].headers['LinkedIn-Version']).toBe('202611');
    });

    test('maps sha256_ip_address to SHA256_IP_ADDRESS alongside plaintext ip', async () => {
      const { fetch, promise } = run({
        user_identification: {
          ip_address: '1.2.3.4',
          sha256_ip_address: HASH_A
        },
        event: { ...baseEvent }
      });
      await promise;
      const body = JSON.parse(fetch.mock.calls[0][1].body);
      expect(body.user.userIds).toEqual([
        { idType: 'PLAINTEXT_IP_ADDRESS', idValue: '1.2.3.4' },
        { idType: 'SHA256_IP_ADDRESS', idValue: HASH_A }
      ]);
    });

    test('passes hashed names through to userInfo with plain names', async () => {
      const { fetch, promise } = run({
        user_identification: { sha256_email: 'email@email.com' },
        user_data: {
          firstName: 'Mike',
          hashedFirstName: HASH_B,
          hashedLastName: HASH_C
        },
        event: { ...baseEvent }
      });
      await promise;
      const body = JSON.parse(fetch.mock.calls[0][1].body);
      expect(body.user.userInfo).toEqual({
        firstName: 'Mike',
        hashedFirstName: HASH_B,
        hashedLastName: HASH_C
      });
    });

    test.each([
      ['sha256_ip_address', 'user_identification', { sha256_ip_address: 'x' }],
      ['hashedFirstName', 'user_data', { hashedFirstName: 'x'.repeat(64) }],
      ['hashedLastName', 'user_data', { hashedLastName: HASH_A + 'a' }]
    ])('rejects invalid %s', async (field, section, value) => {
      const settings = {
        user_identification: { sha256_email: 'email@email.com' },
        event: { ...baseEvent }
      };
      settings[section] = { ...settings[section], ...value };
      const { fetch, promise } = run(settings);
      await expect(promise).rejects.toThrow(
        `${section}.${field} must be a SHA256 hash`
      );
      expect(fetch).not.toHaveBeenCalled();
    });

    test.each([
      ['+16505551212', '16505551212'],
      [' +1 (650) 555-1212 ', '16505551212'],
      ['+44.20.7946.0958', '442079460958'],
      ['+123456789012345', '123456789012345']
    ])('normalizes and hashes phone-only input %s', async (phone, digits) => {
      const settings = {
        user_identification: { sha256_phone: phone },
        event: { ...baseEvent }
      };
      const { fetch, promise } = run(settings);
      await promise;
      const body = JSON.parse(fetch.mock.calls[0][1].body);
      expect(body.user.userIds).toEqual([
        {
          idType: 'SHA256_PHONE',
          idValue: createHash('sha256').update(digits).digest('hex')
        }
      ]);
      expect(settings.user_identification.sha256_phone).toBe(phone);
    });

    test.each([HASH_A, HASH_C])(
      'preserves phone hash %s alongside existing IDs',
      async (phone) => {
        const { fetch, promise } = run({
          user_identification: {
            sha256_email: 'email@email.com',
            sha256_phone: phone,
            sha256_ip_address: HASH_B
          },
          event: { ...baseEvent }
        });
        await promise;
        const body = JSON.parse(fetch.mock.calls[0][1].body);
        expect(body.user.userIds).toEqual([
          {
            idType: 'SHA256_EMAIL',
            idValue: createHash('sha256')
              .update('email@email.com')
              .digest('hex')
          },
          { idType: 'SHA256_PHONE', idValue: phone },
          { idType: 'SHA256_IP_ADDRESS', idValue: HASH_B }
        ]);
      }
    );

    test.each([
      '',
      '   ',
      null,
      undefined,
      0,
      false,
      16505551212,
      ['+16505551212'],
      { phone: '+16505551212' },
      '16505551212',
      '(650) 555-1212',
      '+06505551212',
      '+1',
      '+1234567890123456',
      '+1 650 555 1212 ext 9',
      '++16505551212',
      '+1/650/555/1212',
      'g'.repeat(64),
      HASH_A + 'a',
      ` ${HASH_A}`
    ])('rejects invalid resolved phone %p before fetching', async (phone) => {
      const { fetch, promise } = run({
        user_identification: {
          sha256_email: 'email@email.com',
          sha256_phone: phone
        },
        event: { ...baseEvent }
      });
      await expect(promise).rejects.toThrow(
        'Phone Number must be an international number beginning with + ' +
          '(at most 15 digits), or a SHA256 hash (64-character HEX string).'
      );
      expect(fetch).not.toHaveBeenCalled();
    });
  });
});
