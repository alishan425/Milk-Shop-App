// Legacy Firebase operator tool. No stored credentials or command-line passwords.
const { createInterface } = require('node:readline/promises')
const { Writable } = require('node:stream')

async function createUser() {
  if (!process.stdin.isTTY || !process.stdout.isTTY || process.argv.length !== 2) throw Error()
  const terminal = createInterface({
    input: process.stdin, terminal: true, historySize: 0,
    output: new Writable({ write(_data, _encoding, done) { done() } })
  })
  const ask = async message => {
    process.stdout.write(message + ' (hidden) ')
    const value = await terminal.question('')
    process.stdout.write('\n')
    return value
  }
  try {
    const email = (await ask('Verified user email')).trim()
    const name = (await ask('Display name')).trim()
    const role = await ask('Role ADMIN or USER')
    if (!email || !name || !['ADMIN','USER'].includes(role)) throw Error()
    const password = await ask('New unique password, at least 12 characters')
    if (!password.trim() || password.length < 12 || password !== await ask('Repeat password')) throw Error()
    if (await ask('Type CREATE FIREBASE USER to confirm') !== 'CREATE FIREBASE USER') throw Error()
    const admin = require('firebase-admin')
    const serviceAccount = require('./serviceAccountKey.json')
    admin.initializeApp({credential: admin.credential.cert(serviceAccount)})
    const {uid} = await admin.auth().createUser({email, password, displayName: name})
    await admin.firestore().collection('users').doc(uid).set({
      uid, email, name, role,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    })
    console.log('Legacy user created.')
  } finally {
    terminal.close()
  }
}

createUser().catch(() => {
  console.error('Setup refused or incomplete. Check Auth and Firestore separately before retrying.')
  process.exitCode = 1
})
