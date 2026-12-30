/** Distinguish the actual installed dependency from the declared public registry baseline. */
import sdkPackage from 'federal-register-ts/package.json' with { type: 'json' };
import showcasePackage from '../../package.json' with { type: 'json' };
export const INSTALLED_SDK_VERSION = sdkPackage.version;
export const PUBLIC_SDK_BASELINE = showcasePackage.dependencies['federal-register-ts'];
export const PUBLIC_SDK_INSTALL = `npm install federal-register-ts@${PUBLIC_SDK_BASELINE}`;
