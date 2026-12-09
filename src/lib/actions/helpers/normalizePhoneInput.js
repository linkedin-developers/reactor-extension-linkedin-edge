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

const isSha256String = require('./isSha256String');

module.exports = (value) => {
  if (typeof value === 'string') {
    if (isSha256String(value)) {
      return value;
    }

    const normalized = value.trim().replace(/[ ().-]/g, '');
    if (/^\+[1-9][0-9]{1,14}$/.test(normalized)) {
      return normalized.slice(1);
    }
  }

  throw new Error(
    'Phone Number must be an international number beginning with + ' +
      '(at most 15 digits), or a SHA256 hash (64-character HEX string).'
  );
};
