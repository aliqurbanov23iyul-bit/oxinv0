process.env.OX_RECEIVING_CARD='4242424242424242'; process.env.OX_RECEIVING_NAME='TEST ONLY'
import { lab } from './lab.mjs'
const test = await lab()
console.log('Temporary sandbox database. All external services are simulated. Ctrl+C to remove.')
console.log(test.base + '/az/terminal · ' + test.customer.email + ' · ' + test.customer.password)
console.log(test.base + '/admin#/methods · admin · ' + test.admin.password)
process.once('SIGINT', () => test.close())
process.once('SIGTERM', () => test.close())
