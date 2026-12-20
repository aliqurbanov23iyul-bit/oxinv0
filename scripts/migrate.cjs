const { database, migrate } = require('../api/_payments/db')
migrate()
  .then(() => console.log('Manual AZN migrations complete'))
  .catch((e) => {
    console.error(
      'Manual AZN migration failed. Check the connection, auth tables and schema permissions.',
      e.code || e.name,
    )
    process.exitCode = 1
  })
  .finally(() => database().end())
