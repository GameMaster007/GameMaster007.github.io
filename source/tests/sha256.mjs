import {sha256} from '../lib/sha256.ts';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const samples=['','abc','The quick brown fox jumps over the lazy dog','🙂 Evidence — മലയാളം',...[55,56,63,64,65,127,128,2000].map(n=>'a'.repeat(n))];
for(const sample of samples)assert.equal(sha256(sample),createHash('sha256').update(sample).digest('hex'));
console.log(`${samples.length} SHA-256 vectors passed.`);
