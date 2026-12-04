// Run with `npm test`. Fails if the article HTML cleaner ever lets script or event handlers through.
import assert from 'node:assert/strict'
import { sanitizeBodyHtml, stripSourceMarkers } from '../src/lib/article-body.ts'

const dirty =
  '<p onclick="steal()">Hi <script>alert(1)</script><a href="javascript:alert(2)">x</a>' +
  '<img src="x" onerror="alert(3)"><iframe src="https://evil.example"></iframe></p>'
const out = sanitizeBodyHtml(dirty)
assert.doesNotMatch(out, /<script/i)
assert.doesNotMatch(out, /onclick|onerror/i)
assert.doesNotMatch(out, /javascript:/i)
assert.doesNotMatch(out, /<iframe/i)
assert.match(out, /<p>Hi/)

assert.equal(stripSourceMarkers('Word [1.1] next'), 'Word next')
console.log('sanitize-body tests passed')
