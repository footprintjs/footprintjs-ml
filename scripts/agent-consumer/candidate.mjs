import assert from 'node:assert/strict';
import {installedNativeVersions} from '../native-copies.mjs';

export const versions=Object.freeze({
 agentfootprint:'21.0.0-rc.0', footprintjs:'14.11.0', foottrace:'3.3.1'
});
const integrity={
 agentfootprint:'sha512-Yodwt66mRDBmi5DOQ4iJU+5bETHmocNPuDyUDa2fB3D3A6jUo20E26g1MKE37DnPk937I30UcO4WzE+ktPlc5A==',
 footprintjs:'sha512-3Hevi/cxaCJx0b4gsULJ7qbJM9+Fpu5YS/T5t477H50jYbJOT9bTtLJg71yVTMuBtYb0U0O+dNt+T8WYEiImGg==',
 foottrace:'sha512-EeGa+UoCLFe7Jx89YHE/vGSKvTNQgIl8BbCR7M4QY6zrb84I7Ue709lqPVqVemrADgQEejeQf5nFjeHt2lOPlA=='
};

// Permit only the three producer entries and their root development declarations to change.
export function verifyCandidateLock(base,candidate) {
 const expected=structuredClone(base);
 Object.assign(expected.packages[''].devDependencies,versions);
 for(const [name,version] of Object.entries(versions)) {
  const address='node_modules/'+name;
  const pkg=candidate.packages[address];
  assert.equal(pkg.version,version,name+' candidate version');
  assert.equal(pkg.resolved,`https://registry.npmjs.org/${name}/-/${name}-${version}.tgz`,name+' archive');
  assert.equal(pkg.integrity,integrity[name],name+' integrity');
  expected.packages[address]=pkg;
 }
 assert.deepEqual(candidate,expected,'Unexpected change outside candidate lock entries');
}

export async function verifyCandidateInstall(root) {
 assert.deepEqual(await installedNativeVersions(root),versions,'Expected the exact development candidate');
}
