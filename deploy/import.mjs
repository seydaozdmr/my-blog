// Run inside site-cms. Validate every record before touching the shared database.
import { openStore } from './store.mjs'
import { readFileSync } from 'node:fs'
const { schema, entries } = JSON.parse(readFileSync(0, 'utf8'))
const slug = 'crownpro', name = 'CrownPro'
const check = openStore(':memory:')
const site = check.createSite(slug, name, schema)
for (const row of entries) {
  row.fields = check.saveEntry(site, row.collection, row.slug, {
    fields: row.fields, revision: 0, action: 'publish',
  }).fields
}
if (entries.length !== 34) throw Error('Unexpected initial record count')
const store = openStore(process.env.CMS_DB)
try {
  store.siteInfo(slug)
  console.log('CrownPro exists, keeping all edits')
} catch (error) {
  if (error.status !== 404) throw error
  store.db.exec('BEGIN IMMEDIATE')
  try {
    store.createSite(slug, name, schema)
    const insert = store.db.prepare('INSERT INTO entries (site,collection,slug,draft,published,revision,published_revision) VALUES (?,?,?,?,?,1,1)')
    for (const { collection, slug: key, fields } of entries) {
      const json = JSON.stringify(fields)
      insert.run(slug, collection, key, json, json)
    }
    store.db.exec('COMMIT')
    console.log('Imported', entries.length, 'CrownPro records')
  } catch (error) {
    store.db.exec('ROLLBACK')
    throw error
  }
}
