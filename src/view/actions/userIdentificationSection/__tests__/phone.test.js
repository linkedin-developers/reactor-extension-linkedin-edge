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

import validate from '../validate';
import getSettings from '../getSettings';
import getInitValues from '../getInitValues';

const validatePhone = (phone) =>
  validate({
    user_identification: { sha256_phone: phone },
    userDataType: 'raw',
    userDataRaw: ''
  });

describe('phone identification settings', () => {
  test.each([
    '+16505551212',
    '+1 (650) 555-1212',
    'a'.repeat(64),
    'A'.repeat(64),
    '{{phoneDataElement}}'
  ])('accepts phone-only settings and preserves %s when reopened', (phone) => {
    expect(validatePhone(phone)).toEqual({});
    const settings = getSettings({
      user_identification: { sha256_phone: phone },
      userDataType: 'raw',
      userDataRaw: ''
    });
    expect(settings).toEqual({
      user_identification: { sha256_phone: phone }
    });
    const reopened = getInitValues({ settings });
    expect(reopened.user_identification.sha256_phone).toBe(phone);
    expect(getSettings(reopened)).toEqual(settings);
  });

  test.each([
    '6505551212',
    '+1',
    '+0123456789',
    '+1234567890123456',
    '+16505551212 ext 9',
    'g'.repeat(64),
    16505551212,
    null
  ])('rejects invalid literal phone %p', (phone) => {
    expect(validatePhone(phone)['user_identification.sha256_phone']).toBe(
      'Phone Number must be an international number beginning with + ' +
        '(at most 15 digits), or a SHA256 hash (64-character HEX string).'
    );
  });

  test('includes phone in required-identifier errors', () => {
    expect(validatePhone('')['user_identification.sha256_phone']).toContain(
      '"Phone Number"'
    );
  });

  test('keeps phone optional when another identifier is provided', () => {
    expect(
      validate({
        user_identification: { sha256_email: 'test@example.com' },
        userDataType: 'raw',
        userDataRaw: ''
      })
    ).toEqual({});
  });
});
