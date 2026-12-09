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

import parseJson from '../../utils/parseJson';
import normalizePhoneInput from '../../../lib/actions/helpers/normalizePhoneInput';
import {
  isObject,
  isDataElementToken,
  isSha256Hex
} from '../../utils/validators';

export default ({
  user_identification = {},
  userDataRaw,
  userDataType,
  userDataJsonPairs
}) => {
  const errors = {};
  const {
    sha256_email,
    linkedin_first_party_ads_tracking_uuid,
    gaid,
    ip_address,
    sha256_ip_address,
    sha256_phone
  } = user_identification;

  if (
    !sha256_email &&
    !linkedin_first_party_ads_tracking_uuid &&
    !gaid &&
    !ip_address &&
    !sha256_ip_address &&
    !sha256_phone
  ) {
    const msg =
      // eslint-disable-next-line max-len
      'Please provide an "Email", a "LinkedIn First Party Ads Tracking UUID", a "Google Advertising ID (GAID)", an "IP Address", a "SHA256 hashed IP Address", or a "Phone Number".';
    errors['user_identification.sha256_email'] = msg;
    errors['user_identification.linkedin_first_party_ads_tracking_uuid'] = msg;
    errors['user_identification.gaid'] = msg;
    errors['user_identification.ip_address'] = msg;
    errors['user_identification.sha256_ip_address'] = msg;
    errors['user_identification.sha256_phone'] = msg;
  }

  if (
    sha256_ip_address &&
    !isDataElementToken(sha256_ip_address) &&
    !isSha256Hex(sha256_ip_address)
  ) {
    errors['user_identification.sha256_ip_address'] =
      'Please provide a valid SHA256 hash (64-character HEX string).';
  }

  if (
    sha256_phone !== undefined &&
    sha256_phone !== '' &&
    !isDataElementToken(sha256_phone)
  ) {
    try {
      normalizePhoneInput(sha256_phone);
    } catch (error) {
      errors['user_identification.sha256_phone'] = error.message;
    }
  }

  if (userDataType === 'raw') {
    if (userDataRaw) {
      if (isDataElementToken(userDataRaw)) {
        return errors;
      }

      const { message = '', parsedJson } = parseJson(userDataRaw);
      if (message || !isObject(parsedJson)) {
        return {
          userDataRaw: `Please provide a valid JSON object or a data element.${
            message ? ` ${message}.` : ''
          }`
        };
      }
    }
  } else {
    userDataJsonPairs.forEach((q, index) => {
      if (!q.key && q.value) {
        errors[`userDataJsonPairs.${index}.key`] = 'Please provide a key name.';
      }

      if (q.key && !q.value) {
        errors[`userDataJsonPairs.${index}.value`] = 'Please provide a value.';
      }
    });
  }

  return errors;
};
